import { IMarketDataProvider } from '../../contracts/IMarketDataProvider.js';
import {
  MarketInstrument,
  MarketQuote,
  MarketBar,
  Timeframe,
  Exchange,
  FeedHealthState,
} from '../../contracts/MarketDataTypes.js';
import { UpstoxClient } from './UpstoxClient.js';
import { UpstoxWebSocketClient } from './UpstoxWebSocketClient.js';

export class UpstoxProviderAdapter implements IMarketDataProvider {
  public readonly providerName = 'UPSTOX';
  private client: UpstoxClient;
  private wsClient: UpstoxWebSocketClient;

  constructor() {
    this.client = new UpstoxClient();
    this.wsClient = new UpstoxWebSocketClient();
  }

  public async fetchInstruments(exchange?: Exchange): Promise<MarketInstrument[]> {
    const exParam = exchange === 'BSE' ? 'BSE' : exchange === 'NSE' ? 'NSE' : 'complete';
    return this.client.downloadInstrumentMaster(exParam);
  }

  public async fetchQuote(providerInstrumentKey: string): Promise<MarketQuote> {
    return this.client.fetchQuote(providerInstrumentKey);
  }

  public async fetchQuotes(providerInstrumentKeys: string[]): Promise<Record<string, MarketQuote>> {
    const results: Record<string, MarketQuote> = {};
    for (const key of providerInstrumentKeys) {
      try {
        results[key] = await this.client.fetchQuote(key);
      } catch (err: any) {
        console.warn(`[UpstoxProvider] Quote fetch failed for ${key}:`, err.message);
      }
    }
    return results;
  }

  public async fetchHistoricalCandles(
    providerInstrumentKey: string,
    timeframe: Timeframe,
    fromDate: string,
    toDate: string
  ): Promise<MarketBar[]> {
    return this.client.fetchHistoricalCandles(providerInstrumentKey, timeframe, fromDate, toDate);
  }

  public async connectLiveFeed(
    onQuote: (quote: MarketQuote) => void,
    onStatusChange: (status: FeedHealthState) => void
  ): Promise<void> {
    return this.wsClient.connect(onQuote, onStatusChange);
  }

  public async disconnectLiveFeed(): Promise<void> {
    return this.wsClient.disconnect();
  }

  public async subscribe(providerInstrumentKeys: string[]): Promise<void> {
    return this.wsClient.subscribe(providerInstrumentKeys);
  }

  public async unsubscribe(providerInstrumentKeys: string[]): Promise<void> {
    return this.wsClient.unsubscribe(providerInstrumentKeys);
  }

  public getHealth(): FeedHealthState {
    return this.wsClient.getHealth();
  }

  public registerInstrumentMeta(
    instrumentKey: string,
    meta: { instrumentId: number; symbol: string; tradingSymbol: string; exchange: Exchange }
  ): void {
    this.wsClient.registerInstrumentMeta(instrumentKey, meta);
  }
}
