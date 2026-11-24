import {
  MarketInstrument,
  MarketQuote,
  MarketBar,
  Timeframe,
  Exchange,
  FeedHealthState,
} from '../../contracts/MarketDataTypes.js';
import { IMarketDataProvider } from '../../contracts/IMarketDataProvider.js';

export interface AlphaVantageGlobalQuote {
  '01. symbol': string;
  '02. open': string;
  '03. high': string;
  '04. low': string;
  '05. price': string;
  '06. volume': string;
  '07. latest trading day': string;
  '08. previous close': string;
  '09. change': string;
  '10. change percent': string;
}

/**
 * Provider for Alpha Vantage Financial API
 * Documentation: https://www.alphavantage.co/documentation/
 * API Key: Z2ADWZS9HTPVWC44
 *
 * Provides real-time BSE equity quote verification and cross-market price feeds.
 */
export class AlphaVantageProvider implements IMarketDataProvider {
  public readonly providerName = 'ALPHA_VANTAGE';
  private readonly baseUrl = 'https://www.alphavantage.co/query';
  private readonly apiKey: string;
  private healthState: FeedHealthState = {
    provider: 'ALPHA_VANTAGE',
    status: 'CONNECTED',
    lastConnectedAt: new Date().toISOString(),
    lastHeartbeatAt: new Date().toISOString(),
    reconnectAttempts: 0,
    subscribedInstrumentsCount: 0,
    messagesReceivedCount: 0,
    lastError: null,
  };

  constructor() {
    this.apiKey = process.env.ALPHAVANTAGE_API_KEY || 'Z2ADWZS9HTPVWC44';
  }

  public get hasValidKey(): boolean {
    return Boolean(this.apiKey && this.apiKey.length >= 8);
  }

  /**
   * Fetch Global Quote for Indian BSE Stock
   * Endpoint: GET /query?function=GLOBAL_QUOTE&symbol={symbol}.BSE&apikey={key}
   */
  public async fetchQuote(stockSymbol: string): Promise<MarketQuote> {
    const cleanSym = stockSymbol.replace(/\.(NS|BO|BSE)$/i, '').trim().toUpperCase();
    const bseSymbol = `${cleanSym}.BSE`;

    const url = `${this.baseUrl}?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(bseSymbol)}&apikey=${this.apiKey}`;

    const res = await fetch(url, {
      headers: { 'Accept': 'application/json', 'User-Agent': 'FinTrace/1.0' },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      throw new Error(`Alpha Vantage request failed with status ${res.status}`);
    }

    const data = await res.json();
    const rawQuote: AlphaVantageGlobalQuote | undefined = data['Global Quote'];

    if (!rawQuote || !rawQuote['05. price']) {
      throw new Error(`Alpha Vantage quote unavailable for ${bseSymbol}: ${JSON.stringify(data).slice(0, 100)}`);
    }

    this.healthState.messagesReceivedCount++;
    this.healthState.lastHeartbeatAt = new Date().toISOString();

    const price = parseFloat(rawQuote['05. price']);
    const open = parseFloat(rawQuote['02. open'] || '0');
    const high = parseFloat(rawQuote['03. high'] || '0');
    const low = parseFloat(rawQuote['04. low'] || '0');
    const prevClose = parseFloat(rawQuote['08. previous close'] || String(price));
    const change = parseFloat(rawQuote['09. change'] || '0');
    const changePercent = parseFloat(rawQuote['10. change percent']?.replace('%', '') || '0');
    const volume = parseInt(rawQuote['06. volume'] || '0', 10);

    return {
      instrumentId: Math.abs(this.hashString(cleanSym)),
      symbol: cleanSym,
      tradingSymbol: cleanSym,
      exchange: 'BSE',
      provider: 'ALPHA_VANTAGE',
      status: 'LIVE',
      ltp: price,
      open,
      high,
      low,
      previousClose: prevClose,
      change,
      changePercent,
      volume,
      quoteTimestamp: new Date().toISOString(),
      sourceTimestamp: rawQuote['07. latest trading day'] || new Date().toISOString(),
      receivedAt: new Date().toISOString(),
      staleAfterSeconds: 60,
    };
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }

  public async fetchInstruments(exchange?: Exchange): Promise<MarketInstrument[]> {
    return [];
  }

  public async fetchHistoricalCandles(
    providerInstrumentKey: string,
    timeframe: Timeframe,
    fromDate: string,
    toDate: string
  ): Promise<MarketBar[]> {
    return [];
  }

  public async connectLiveFeed(
    onQuote: (quote: MarketQuote) => void,
    onStatusChange: (status: FeedHealthState) => void
  ): Promise<void> {
    onStatusChange(this.healthState);
  }

  public async disconnectLiveFeed(): Promise<void> {
    this.healthState.status = 'DISCONNECTED';
  }

  public async subscribe(providerInstrumentKeys: string[]): Promise<void> {}
  public async unsubscribe(providerInstrumentKeys: string[]): Promise<void> {}
  public getHealth(): FeedHealthState {
    return this.healthState;
  }
}
