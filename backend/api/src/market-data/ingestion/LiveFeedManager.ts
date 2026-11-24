import { UpstoxWebSocketClient } from '../providers/upstox/UpstoxWebSocketClient.js';
import { QuoteService } from '../services/QuoteService.js';
import { MarketInstrumentRepository } from '../repositories/MarketInstrumentRepository.js';
import { MarketQuote, FeedHealthState } from '../contracts/MarketDataTypes.js';

export type LiveQuoteListener = (quote: MarketQuote) => void;

export class LiveFeedManager {
  private static instance: LiveFeedManager;
  private wsClient: UpstoxWebSocketClient;
  private listeners: Set<LiveQuoteListener> = new Set();
  private isStarted = false;

  private constructor() {
    this.wsClient = new UpstoxWebSocketClient();
  }

  public static getInstance(): LiveFeedManager {
    if (!this.instance) {
      this.instance = new LiveFeedManager();
    }
    return this.instance;
  }

  public addListener(listener: LiveQuoteListener): void {
    this.listeners.add(listener);
  }

  public removeListener(listener: LiveQuoteListener): void {
    this.listeners.delete(listener);
  }

  public getHealth(): FeedHealthState {
    return this.wsClient.getHealth();
  }

  /**
   * Boot live feed for benchmark indices and core equities
   */
  public async start(): Promise<void> {
    if (this.isStarted) return;
    this.isStarted = true;

    // Load instruments and register metadata
    const instruments = await MarketInstrumentRepository.findAll();
    const subscriptionKeys: string[] = [];

    for (const inst of instruments) {
      const key = inst.isin
        ? `${inst.exchange}_EQ|${inst.isin}`
        : `${inst.exchange}_INDEX|${inst.symbol}`;

      this.wsClient.registerInstrumentMeta(key, {
        instrumentId: inst.id,
        symbol: inst.symbol,
        tradingSymbol: inst.tradingSymbol,
        exchange: inst.exchange,
      });

      subscriptionKeys.push(key);
    }

    console.log(`[LiveFeedManager] Initializing upstream feed for ${subscriptionKeys.length} instruments...`);

    await this.wsClient.connect(
      (quote: MarketQuote) => {
        // 1. Update in-memory Quote cache
        QuoteService.updateQuote(quote);

        // 2. Broadcast to all active downstream listeners (e.g. WebSocket clients)
        for (const listener of this.listeners) {
          try {
            listener(quote);
          } catch (err: any) {
            console.error('[LiveFeedManager] Listener callback error:', err.message);
          }
        }
      },
      (health: FeedHealthState) => {
        console.log(`[LiveFeedManager] Health state transition: status=${health.status}, reconnectAttempts=${health.reconnectAttempts}`);
      }
    );

    // Initial subscription
    if (subscriptionKeys.length > 0) {
      await this.wsClient.subscribe(subscriptionKeys);
    }
  }

  public async stop(): Promise<void> {
    if (!this.isStarted) return;
    this.isStarted = false;
    await this.wsClient.disconnect();
    this.listeners.clear();
    console.log('[LiveFeedManager] Upstream feed stopped.');
  }

  /**
   * Inject a tick/quote directly (used in tests or simulation)
   */
  public dispatchSimulatedQuote(quote: MarketQuote): void {
    QuoteService.updateQuote(quote);
    for (const listener of this.listeners) {
      listener(quote);
    }
  }
}
