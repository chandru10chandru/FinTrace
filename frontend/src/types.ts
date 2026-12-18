export type ScreenId = 'home' | 'overview' | 'search' | 'company' | 'disclosures';

export interface Company {
  id: number;
  cin?: string;
  symbol: string;
  name: string;
  sector: string;
  industry: string;
  isin?: string | null;
  listing_date?: string | null;
  filingCount?: number;
  price?: number;
  change?: number;
  changePercent?: number;
  marketCap?: string;
  peRatio?: number;
  dividendYield?: number;
  high52?: number;
  low52?: number;
}

export interface SearchResultItem {
  docId: number | string;
  companySymbol: string;
  companyName: string;
  filingTitle: string;
  fiscalYear: string;
  publicationDate: string;
  sectionNumber: number;
  sectionTitle: string;
  snippet: string;
  score: number;
  sha256Hash: string;
  operatorUsed?: 'BOOLEAN_AND' | 'BOOLEAN_OR' | 'OKAPI_BM25';
  bm25Metrics?: {
    docLength: number;
    avgDocLength: number;
    k1: number;
    b: number;
    matchingTerms: string[];
    termBreakdown?: Array<{ term: string; tf: number; df: number; idf: number; contribution: number }>;
  };
}

export interface DsaSearchTrace {
  tokenization: {
    rawWords: string[];
    stopwordsRemoved: string[];
    stemmedTokens: string[];
  };
  operatorUsed: 'BOOLEAN_AND' | 'BOOLEAN_OR' | 'OKAPI_BM25';
  termPostings: Array<{
    term: string;
    df: number;
    idf: number;
    docIds: number[];
  }>;
  twoPointerTrace: {
    operation: 'INTERSECTION (AND)' | 'UNION (OR)' | 'DISJUNCTIVE_UNION (BM25)';
    comparisons: number;
    andIntersectionDocIds: number[];
    orUnionDocIds: number[];
    matchedDocIds: number[];
    steps: string[];
  };
  bm25Params: {
    k1: number;
    b: number;
    totalDocuments: number;
    avgDocLength: number;
  };
  topKHeapTrace: {
    k: number;
    candidatesEvaluated: number;
    retainedCount: number;
    evictions: number;
    rootMinScore: number;
    complexity: string;
  };
}

export interface OsTelemetryData {
  runtime: string;
  runtimeVersion: string;
  platform: string;
  cpuCores: number;
  parentPid: number;
  workerProcess: {
    pid: number | null;
    status: string;
    ipcChannel: string;
  };
  threadingAndSync: {
    threadModel: string;
    sharedMemory: string;
    primitives: string[];
  };
  resources: {
    rssMb: number;
    heapUsedMb: number;
    cpuUserMs: number;
    cpuSystemMs: number;
    uptimeSec: number;
  };
}

export interface OsSyncDemoResult {
  status?: 'SYNCHRONIZED_OK' | 'RACE_CONDITION_LOST_UPDATES';
  useMutex?: boolean;
  runtime: string;
  parentPid: number;
  threadCount: number;
  threadIds: number[];
  syncMechanism: string;
  sharedMemoryTest: {
    iterationsPerThread: number;
    expectedTotal: number;
    actualTotal: number;
    raceErrors: number;
    durationMs: number;
  };
  semaphoreState: {
    maxPermits: number;
    availablePermits: number;
  };
  mutexState: {
    totalAcquisitions: number;
  };
  timeline: Array<{
    seq: number;
    threadId: number;
    role: string;
    action: string;
    counterValue: number;
    elapsedMs: number;
  }>;
}

export interface WatchlistItem {
  symbol: string;
  name: string;
  sector: string;
  addedAt: string;
  latestPeriod: string;
}

export interface SavedResearchItem {
  id: string;
  query: string;
  title: string;
  companySymbol: string;
  savedAt: string;
  snippet: string;
  sha256Hash: string;
}

export interface UserSession {
  name: string;
  email: string;
  role: string;
  institution?: string;
  clerkUserId?: string;
  avatar?: string;
}

export interface IndexMetric {
  name: string;
  symbol: string;
  value: string;
  change: string;
  isPositive: boolean;
  history: number[];
}

export interface StockQuote {
  name: string;
  symbol: string;
  price: string;
  change: string;
  isPositive: boolean;
}

export interface FilingDocument {
  id: string;
  title: string;
  subtitle?: string;
  date: string;
  fileSize: string;
  category: 'Results' | 'Announcements' | 'Annual Report' | 'Others';
  format: 'PDF';
  snippet?: string;
  hash?: string;
}
