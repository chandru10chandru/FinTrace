import {
  MarketInstrument,
  MarketQuote,
  MarketBar,
  Timeframe,
  Exchange,
  FeedHealthState,
} from './MarketDataTypes.js';

export interface IMarketDataProvider {
  readonly providerName: string;

  /**
   * Fetch all or filtered instrument master records from provider
   */
  fetchInstruments(exchange?: Exchange): Promise<MarketInstrument[]>;

  /**
   * Fetch a single latest quote for an instrument key
   */
  fetchQuote(providerInstrumentKey: string): Promise<MarketQuote>;

  /**
   * Fetch batch quotes for multiple instrument keys
   */
  fetchQuotes?(providerInstrumentKeys: string[]): Promise<Record<string, MarketQuote>>;

  /**
   * Fetch historical OHLCV candle series
   */
  fetchHistoricalCandles(
    providerInstrumentKey: string,
    timeframe: Timeframe,
    fromDate: string, // YYYY-MM-DD
    toDate: string    // YYYY-MM-DD
  ): Promise<MarketBar[]>;

  /**
   * Start live streaming WebSocket connection
   */
  connectLiveFeed(
    onQuote: (quote: MarketQuote) => void,
    onStatusChange: (status: FeedHealthState) => void
  ): Promise<void>;

  /**
   * Disconnect live streaming
   */
  disconnectLiveFeed(): Promise<void>;

  /**
   * Subscribe to specific provider instrument keys
   */
  subscribe(providerInstrumentKeys: string[]): Promise<void>;

  /**
   * Unsubscribe from provider instrument keys
   */
  unsubscribe(providerInstrumentKeys: string[]): Promise<void>;

  /**
   * Return current feed health state
   */
  getHealth(): FeedHealthState;
}

export interface IReportImporter {
  readonly sourceName: string;
  importDailyBhavcopy(dateStr: string, filePath?: string): Promise<{
    processed: number;
    inserted: number;
    skipped: number;
  }>;
  importSecurityMaster?(filePath?: string): Promise<{
    processed: number;
    inserted: number;
  }>;
}
