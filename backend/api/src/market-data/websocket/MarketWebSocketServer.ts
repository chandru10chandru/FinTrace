import { WebSocketServer, WebSocket } from 'ws';
import http from 'http';
import { LiveFeedManager } from '../ingestion/LiveFeedManager.js';
import { MarketQuote } from '../contracts/MarketDataTypes.js';

export class MarketWebSocketServer {
  private static instance: MarketWebSocketServer;
  private wss: WebSocketServer | null = null;
  private clientSubscriptions = new Map<WebSocket, Set<string>>();

  public static getInstance(): MarketWebSocketServer {
    if (!this.instance) {
      this.instance = new MarketWebSocketServer();
    }
    return this.instance;
  }

  /**
   * Attach WebSocket server to an existing Node HTTP server instance
   */
  public attach(server: http.Server, path = '/api/market/stream'): void {
    this.wss = new WebSocketServer({ server, path });

    this.wss.on('connection', (ws: WebSocket, req) => {
      const clientIp = req.socket.remoteAddress;
      console.log(`[MarketWSS] Internal client connected from ${clientIp}`);

      this.clientSubscriptions.set(ws, new Set());

      // Send initial welcome & feed status
      ws.send(JSON.stringify({
        type: 'CONNECTION_ACK',
        feedHealth: LiveFeedManager.getInstance().getHealth(),
        timestamp: new Date().toISOString(),
      }));

      ws.on('message', (message: string) => {
        try {
          const parsed = JSON.parse(message.toString());
          this.handleClientMessage(ws, parsed);
        } catch (err: any) {
          ws.send(JSON.stringify({ type: 'ERROR', message: 'Malformed JSON payload' }));
        }
      });

      ws.on('close', () => {
        this.clientSubscriptions.delete(ws);
      });

      ws.on('error', (err) => {
        console.warn('[MarketWSS] Client connection error:', err.message);
        this.clientSubscriptions.delete(ws);
      });
    });

    // Listen to incoming quotes from LiveFeedManager and broadcast to matching subscribers
    LiveFeedManager.getInstance().addListener((quote: MarketQuote) => {
      this.broadcastQuote(quote);
    });

    console.log(`[MarketWSS] WebSocket streaming endpoint initialized on ${path}`);
  }

  private handleClientMessage(ws: WebSocket, payload: any): void {
    const subSet = this.clientSubscriptions.get(ws) || new Set();

    switch (payload.action) {
      case 'subscribe':
        if (Array.isArray(payload.symbols)) {
          for (const sym of payload.symbols) {
            subSet.add(sym.toUpperCase());
          }
          this.clientSubscriptions.set(ws, subSet);
          ws.send(JSON.stringify({
            type: 'SUBSCRIBED',
            activeSubscriptions: [...subSet],
          }));
        }
        break;

      case 'unsubscribe':
        if (Array.isArray(payload.symbols)) {
          for (const sym of payload.symbols) {
            subSet.delete(sym.toUpperCase());
          }
          ws.send(JSON.stringify({
            type: 'UNSUBSCRIBED',
            activeSubscriptions: [...subSet],
          }));
        }
        break;

      case 'ping':
        ws.send(JSON.stringify({ type: 'PONG', timestamp: new Date().toISOString() }));
        break;

      default:
        ws.send(JSON.stringify({ type: 'UNKNOWN_ACTION', action: payload.action }));
    }
  }

  private broadcastQuote(quote: MarketQuote): void {
    if (!this.wss) return;

    const message = JSON.stringify({
      type: 'MARKET_QUOTE',
      data: quote,
    });

    for (const [ws, symbols] of this.clientSubscriptions.entries()) {
      if (ws.readyState === WebSocket.OPEN) {
        // If client subscribed to specific symbols or subscribed to all
        if (symbols.size === 0 || symbols.has(quote.symbol.toUpperCase()) || symbols.has(quote.tradingSymbol.toUpperCase())) {
          ws.send(message);
        }
      }
    }
  }

  public close(): void {
    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }
  }
}
