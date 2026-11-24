/**
 * FinTrace Unified Market Data Types
 * Strongly typed definitions for Indian Financial Market Data Subsystem
 */

export type Exchange = 'NSE' | 'BSE' | 'MCX';
export type MarketSegment = 'EQ' | 'INDEX' | 'FO' | 'COMMODITY';
export type InstrumentType = 'EQUITY' | 'INDEX' | 'ETF' | 'DEBENTURE' | 'FUTURES' | 'OPTIONS';
export type ProviderStatus = 'ACTIVE' | 'SUSPENDED' | 'DELISTED' | 'UNMAPPED';
export type Timeframe = '1m' | '5m' | '15m' | '30m' | '60m' | '1d' | '1w' | '1M';

export interface MarketInstrument {
  id: number;
  companyId?: number | null;
  exchange: Exchange;
  segment: MarketSegment;
  symbol: string;
  tradingSymbol: string;
  instrumentName: string;
  instrumentType: InstrumentType;
  isin?: string | null;
  lotSize: number;
  tickSize: number;
  providerStatus: ProviderStatus;
  active: boolean;
  validFrom?: string | null;
  validTo?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProviderInstrumentMapping {
  id?: number;
  instrumentId: number;
  provider: string; // 'UPSTOX' | 'NSE' | 'BSE' | 'TEJHQ' | 'SEBI_ACADEMIC'
  providerInstrumentKey: string; // e.g. 'NSE_EQ|INE155A01022', 'NSE_INDEX|Nifty 50'
  exchangeToken?: string | null;
  lastSyncedAt?: string;
}

export interface MarketBar {
  id?: number | string;
  instrumentId: number;
  symbol?: string;
  exchange?: Exchange;
  provider: string;
  timeframe: Timeframe;
  barTimestamp: string; // ISO 8601 string
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volume: number;
  turnover?: number | null;
  isAdjusted?: boolean;
  sourceTimestamp?: string | null;
  ingestedAt?: string;
}

export type QuoteStatus = 'LIVE' | 'DELAYED' | 'EOD' | 'HISTORICAL' | 'STALE' | 'UNAVAILABLE';

export interface MarketQuote {
  instrumentId: number;
  symbol: string;
  tradingSymbol: string;
  exchange: Exchange;
  provider: string;
  status: QuoteStatus;
  ltp: number;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  change: number;
  changePercent: number;
  volume: number;
  turnover?: number;
  bidPrice?: number;
  bidQuantity?: number;
  askPrice?: number;
  askQuantity?: number;
  quoteTimestamp: string;
  sourceTimestamp: string;
  receivedAt: string;
  staleAfterSeconds: number;
}

export interface MarketIndexInfo {
  symbol: string;
  name: string;
  exchange: Exchange;
  currentValue: number;
  previousClose: number;
  change: number;
  changePercent: number;
  high52w?: number;
  low52w?: number;
  status: QuoteStatus;
  timestamp: string;
}

export interface CorporateAction {
  id?: number;
  companyId: number;
  companySymbol?: string;
  actionType: 'DIVIDEND' | 'SPLIT' | 'BONUS' | 'RIGHTS' | 'BUYBACK' | 'BOARD_MEETING';
  announcementDate?: string | null;
  exDate?: string | null;
  recordDate?: string | null;
  value?: number | null;
  ratio?: string | null;
  sourceReference: string;
}

export interface CorporateFilingRecord {
  id?: number;
  companyId: number;
  companySymbol?: string;
  exchange: Exchange;
  documentTitle: string;
  filingType: 'FINANCIAL_RESULTS' | 'ANNUAL_REPORT' | 'DISCLOSURE_REG30' | 'SHAREHOLDING_PATTERN';
  financialYear: string;
  quarter?: string | null;
  filingDate: string;
  sourceUrl?: string | null;
  documentSha256: string;
  storageReference?: string | null;
  existingDocumentId?: number | null;
}

export interface FinancialFact {
  id?: number;
  companyId: number;
  filingId?: number | null;
  metricCode: string;
  periodStart?: string | null;
  periodEnd: string;
  value: number;
  currency: string;
  unit: string;
  dataType: 'REPORTED' | 'CALCULATED' | 'AUDITED';
  sourceReference?: string | null;
}

export type FeedHealthStatus =
  | 'CONNECTED'
  | 'DISCONNECTED'
  | 'RECONNECTING'
  | 'AUTH_ERROR'
  | 'RATE_LIMITED'
  | 'STALE_DATA'
  | 'DISABLED_BY_ENTITLEMENT';

export interface FeedHealthState {
  provider: string;
  status: FeedHealthStatus;
  lastConnectedAt: string | null;
  lastHeartbeatAt: string | null;
  reconnectAttempts: number;
  subscribedInstrumentsCount: number;
  messagesReceivedCount: number;
  lastError: string | null;
}

export interface IngestionJobRecord {
  id?: number;
  jobType: 'INSTRUMENT_SYNC' | 'HISTORICAL_BACKFILL' | 'BHAVCOPY_IMPORT' | 'LIVE_FEED';
  provider: string;
  dataset: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'PARTIAL';
  startedAt?: string;
  completedAt?: string;
  fetchedRecords: number;
  insertedRecords: number;
  rejectedRecords: number;
  errorMessage?: string | null;
  checksum?: string | null;
  metadata?: Record<string, any>;
}

export interface DataEntitlement {
  id?: number;
  provider: string;
  dataset: string;
  permittedPurpose: 'ACADEMIC_RESEARCH' | 'PRIVATE_DEV' | 'EDUCATIONAL_DEMO' | 'COMMERCIAL';
  internalStorageAllowed: boolean;
  privateDisplayAllowed: boolean;
  educationalDisplayAllowed: boolean;
  publicDisplayAllowed: boolean;
  redistributionAllowed: boolean;
  requiredDelaySeconds: number;
  agreementReference: string;
  validFrom?: string | null;
  validUntil?: string | null;
  reviewedAt?: string;
}
