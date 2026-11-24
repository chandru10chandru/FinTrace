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
