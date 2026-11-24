import { WebSocket } from 'ws';
import { MarketDataConfig } from '../../config/MarketDataConfig.js';
import {
  MarketQuote,
  FeedHealthState,
  FeedHealthStatus,
  Exchange,
} from '../../contracts/MarketDataTypes.js';
import { UpstoxProtobufDecoder } from './UpstoxProtobufDecoder.js';
import { UpstoxNormalizer } from './UpstoxNormalizer.js';

export type QuoteCallback = (quote: MarketQuote) => void;
export type HealthCallback = (health: FeedHealthState) => void;

export class UpstoxWebSocketClient {
  private ws: WebSocket | null = null;
  private isExplicitlyClosed = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatCheckTimer: NodeJS.Timeout | null = null;
  private subscribedKeys = new Set<string>();
  private instrumentMetaMap = new Map<string, { instrumentId: number; symbol: string; tradingSymbol: string; exchange: Exchange }>();

  private status: FeedHealthStatus = 'DISCONNECTED';
  private lastConnectedAt: string | null = null;
  private lastHeartbeatAt: string | null = null;
  private messagesReceivedCount = 0;
  private lastError: string | null = null;

  private onQuoteCallback: QuoteCallback | null = null;
  private onHealthCallback: HealthCallback | null = null;

  constructor() {
    this.status = 'DISCONNECTED';
  }

  public getHealth(): FeedHealthState {
    // Check if data is stale
    if (this.status === 'CONNECTED' && this.lastHeartbeatAt) {
      const elapsedMs = Date.now() - new Date(this.lastHeartbeatAt).getTime();
      if (elapsedMs > 45000) {
        this.status = 'STALE_DATA';
      }
    }

    return {
      provider: 'UPSTOX',
      status: this.status,
      lastConnectedAt: this.lastConnectedAt,
      lastHeartbeatAt: this.lastHeartbeatAt,
      reconnectAttempts: this.reconnectAttempts,
      subscribedInstrumentsCount: this.subscribedKeys.size,
      messagesReceivedCount: this.messagesReceivedCount,
      lastError: this.lastError,
    };
  }

  public registerInstrumentMeta(
    instrumentKey: string,
    meta: { instrumentId: number; symbol: string; tradingSymbol: string; exchange: Exchange }
  ) {
    this.instrumentMetaMap.set(instrumentKey, meta);
  }

  /**
   * Connect to Upstox Market Data Feed WebSocket
   */
  public async connect(onQuote: QuoteCallback, onHealth: HealthCallback): Promise<void> {
    this.onQuoteCallback = onQuote;
    this.onHealthCallback = onHealth;
    this.isExplicitlyClosed = false;

    const config = MarketDataConfig.get();
    if (!config.upstox.hasValidToken) {
      this.status = 'AUTH_ERROR';
      this.lastError = 'Upstox Analytics Token is missing or invalid.';
      this.emitHealth();
      console.warn('[UpstoxWS] Analytics Token not configured. Live WebSocket feed is in mock/standby mode.');
      return;
    }

    try {
      this.status = this.reconnectAttempts > 0 ? 'RECONNECTING' : 'DISCONNECTED';
      this.emitHealth();

      const wsUrl = config.upstox.wsUrl;
      const headers = {
        'Authorization': `Bearer ${config.upstox.analyticsToken}`,
      };

      this.ws = new WebSocket(wsUrl, { headers });

      this.ws.on('open', () => {
        this.status = 'CONNECTED';
        this.lastConnectedAt = new Date().toISOString();
        this.lastHeartbeatAt = new Date().toISOString();
        this.reconnectAttempts = 0;
        this.lastError = null;
        this.emitHealth();
        console.log('[UpstoxWS] Connected to Upstox market feed.');

        // Restore active subscriptions
        if (this.subscribedKeys.size > 0) {
          this.sendSubscription([...this.subscribedKeys]);
        }

        this.startHeartbeatMonitor();
      });

      this.ws.on('message', (data: Buffer) => {
        this.handleRawMessage(data);
      });

      this.ws.on('error', (err: Error) => {
        this.lastError = err.message;
        console.error('[UpstoxWS] Socket error:', err.message);
        this.status = 'DISCONNECTED';
        this.emitHealth();
      });

      this.ws.on('close', (code: number, reason: Buffer) => {
        this.status = 'DISCONNECTED';
        this.emitHealth();
        this.stopHeartbeatMonitor();

        if (!this.isExplicitlyClosed) {
          console.warn(`[UpstoxWS] Connection closed (${code}: ${reason.toString()}). Scheduling reconnect...`);
          this.scheduleReconnect();
        }
      });
    } catch (err: any) {
      this.lastError = err.message;
      this.status = 'DISCONNECTED';
      this.emitHealth();
      this.scheduleReconnect();
    }
  }

  public async subscribe(instrumentKeys: string[]): Promise<void> {
    for (const key of instrumentKeys) {
      this.subscribedKeys.add(key);
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.sendSubscription(instrumentKeys);
    }
  }

  public async unsubscribe(instrumentKeys: string[]): Promise<void> {
    for (const key of instrumentKeys) {
      this.subscribedKeys.delete(key);
    }

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const payload = {
        guid: 'fintrace-unsub',
        method: 'unsub',
        params: {
          mode: 'full',
          instrumentKeys,
        },
      };
      this.ws.send(Buffer.from(JSON.stringify(payload)));
    }
  }

  public async disconnect(): Promise<void> {
    this.isExplicitlyClosed = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.stopHeartbeatMonitor();

    if (this.ws) {
      this.ws.terminate();
      this.ws = null;
    }
    this.status = 'DISCONNECTED';
    this.emitHealth();
  }

  /**
   * Decode binary Protobuf buffer and dispatch normalized quotes
   */
  public handleRawMessage(buffer: Buffer): void {
    try {
      this.messagesReceivedCount++;
      this.lastHeartbeatAt = new Date().toISOString();

      const decoded = UpstoxProtobufDecoder.decode(buffer);
      if (!decoded.feeds) return;

      for (const [key, feed] of Object.entries(decoded.feeds)) {
        const meta = this.instrumentMetaMap.get(key) || {
          instrumentId: 0,
          symbol: key.split('|')[1] || key,
          tradingSymbol: key.split('|')[1] || key,
          exchange: (key.startsWith('BSE') ? 'BSE' : 'NSE') as Exchange,
        };

        const normalizedQuote = UpstoxNormalizer.normalizeProtobufFeed(key, feed, meta);
        if (this.onQuoteCallback) {
          this.onQuoteCallback(normalizedQuote);
        }
      }
    } catch (err: any) {
      console.warn('[UpstoxWS] Protobuf decoding error:', err.message);
    }
  }

  private sendSubscription(instrumentKeys: string[]): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || instrumentKeys.length === 0) return;

    const payload = {
      guid: 'fintrace-sub',
      method: 'sub',
      params: {
        mode: 'full',
        instrumentKeys,
      },
    };

    this.ws.send(Buffer.from(JSON.stringify(payload)));
  }

  private scheduleReconnect(): void {
    if (this.isExplicitlyClosed || this.reconnectTimer) return;
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.status = 'DISCONNECTED';
      this.lastError = 'Maximum reconnection attempts exceeded.';
      this.emitHealth();
      return;
    }

    this.reconnectAttempts++;
    this.status = 'RECONNECTING';
    this.emitHealth();

    // Exponential backoff with jitter: 2^n * 1000 + jitter
    const backoff = Math.min(30000, Math.pow(2, this.reconnectAttempts) * 1000 + Math.random() * 1000);
    console.log(`[UpstoxWS] Reconnecting attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${Math.round(backoff)}ms...`);

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.onQuoteCallback && this.onHealthCallback) {
        this.connect(this.onQuoteCallback, this.onHealthCallback);
      }
    }, backoff);
  }

  private startHeartbeatMonitor(): void {
    this.stopHeartbeatMonitor();
    this.heartbeatCheckTimer = setInterval(() => {
      this.getHealth(); // evaluates staleness and updates status
      this.emitHealth();
    }, 15000);
  }

  private stopHeartbeatMonitor(): void {
    if (this.heartbeatCheckTimer) {
      clearInterval(this.heartbeatCheckTimer);
      this.heartbeatCheckTimer = null;
    }
  }

  private emitHealth(): void {
    if (this.onHealthCallback) {
      this.onHealthCallback(this.getHealth());
    }
  }
}
