import { Company, DsaSearchTrace, SearchResultItem, WatchlistItem, SavedResearchItem } from '../types';
import { INDIAN_LISTED_COMPANIES } from '../data/IndianCompaniesUniverse';

export const ALL_REPORTING_PERIODS = [
  'ALL',
  'Q2 FY25',
  'Q1 FY25',
  'Q4 FY24',
  'Q3 FY24',
  'Q2 FY24',
  'Q1 FY24',
  'Q4 FY23',
  'Q3 FY23',
  'Q2 FY23',
  'Q1 FY23',
  'Q4 FY22',
  'Q3 FY22',
  'Q2 FY22',
  'Q1 FY22',
  'Q4 FY21',
  'FY2024-25',
  'FY2023-24',
  'FY2022-23',
  'FY2021-22',
  'FY2020-21',
];

export const FALLBACK_COMPANIES: Company[] = INDIAN_LISTED_COMPANIES as unknown as Company[];

export const FALLBACK_RESULTS: SearchResultItem[] = [
  {
    docId: 101,
    companySymbol: 'TATAMOTORS',
    companyName: 'Tata Motors Limited',
    filingTitle: 'Tata Motors Limited Q3 FY24 Performance Review & Financial Statements',
    fiscalYear: 'Q3 FY24',
    publicationDate: '2024-02-02',
    sectionNumber: 2,
    sectionTitle: 'Automotive Net Debt Deleveraging & Free Cash Flow Generation',
    snippet: 'Consolidated automotive net debt reduced by ₹9,500 Cr during the reporting quarter, driven by strong operational free cash flow of £623M in Jaguar Land Rover and commercial vehicle EBIT margin expansion to 8.6%. Total liquidity stood at ₹44,300 Cr.',
    score: 1.94,
    sha256Hash: '9a84f32b1c094e43818e54738520281b9538dc90726194726590284716385910',
  },
  {
    docId: 102,
    companySymbol: 'TCS',
    companyName: 'Tata Consultancy Services Limited',
    filingTitle: 'TCS Q3 FY24 Earnings Announcement & Board Disclosures',
    fiscalYear: 'Q3 FY24',
    publicationDate: '2024-01-11',
    sectionNumber: 4,
    sectionTitle: 'Operating Margin Expansion & Discretionary Cost Optimization',
    snippet: 'Operating margin expanded by 50 bps YoY to 25.0%, reflecting disciplined execution, sub-contractor rationalization, and realization improvements despite macroeconomic softness in discretionary tech programs.',
    score: 1.88,
    sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  },
  {
    docId: 103,
    companySymbol: 'INFY',
    companyName: 'Infosys Limited',
    filingTitle: 'Infosys Q3 FY24 Form 6-K & SEBI Regulatory Disclosures',
    fiscalYear: 'Q3 FY24',
    publicationDate: '2024-01-11',
    sectionNumber: 3,
    sectionTitle: 'Project Maximus Cost Discipline & Generative AI Topaz Deployment',
    snippet: 'Project Maximus efficiency framework delivered operating margin resilience at 20.5%. Over 100,000 employees trained in Generative AI architectures, embedding Topaz solutions across strategic client engagements.',
    score: 1.76,
    sha256Hash: '7c42b819f03d41a7820194857201948572910394857201948572019485720194',
  },
  {
    docId: 104,
    companySymbol: 'RELIANCE',
    companyName: 'Reliance Industries Limited',
    filingTitle: 'Reliance Industries Integrated Annual Report FY2023-24',
    fiscalYear: 'FY2023-24',
    publicationDate: '2024-04-22',
    sectionNumber: 8,
    sectionTitle: 'Capital Expenditure Discipline & Net Debt to EBITDA Trajectory',
    snippet: 'Consolidated Net Debt to EBITDA sustained at a conservative 0.65x. Operating cash flow across Oil-to-Chemicals and Retail funded accelerated 5G infrastructure rollout without stressing balance sheet liquidity.',
    score: 1.62,
    sha256Hash: 'bb56d22091837461928475620194857201948572019485720194857201948572',
  },
  {
    docId: 105,
    companySymbol: 'TATAMOTORS',
    companyName: 'Tata Motors Limited',
    filingTitle: 'Tata Motors Annual Report FY2023-24 · Form 20-F',
    fiscalYear: 'FY2023-24',
    publicationDate: '2024-06-28',
    sectionNumber: 6,
    sectionTitle: 'Electric Vehicle Penetration & Modular Architecture Investments',
    snippet: 'Passenger vehicle business achieved EV retail penetration of 9.3%, delivering 73,800 electric vehicles. Capital investments centered on pure EV architectures with Gen-3 skateboard platform commercialization scheduled.',
    score: 1.54,
    sha256Hash: '4f21d990b72183a9920194857201948572910394857201948572019485720194',
  },
  {
    docId: 106,
    companySymbol: 'TCS',
    companyName: 'Tata Consultancy Services Limited',
    filingTitle: 'TCS FY2023-24 Integrated Annual Report',
    fiscalYear: 'FY2023-24',
    publicationDate: '2024-04-12',
    sectionNumber: 1,
    sectionTitle: 'Total Contract Value & Multi-Year Strategic Transformation Deal Wins',
    snippet: 'Total Contract Value for the fiscal year stood at an all-time high of $42.7 billion, supported by record quarterly TCV of $13.2 billion in Q4. Free cash flow conversion to net income reached 100.4%.',
    score: 1.48,
    sha256Hash: '11a0c82937401928374620194857201948572019485720194857201948572019',
  },
];

export async function fetchCompanies(): Promise<Company[]> {
  try {
    const res = await fetch('/api/companies');
    if (res.ok) {
      const json = await res.json();
      if (json.data && Array.isArray(json.data) && json.data.length >= 10) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('API /api/companies unreachable, using fallback dataset:', err);
  }
  return FALLBACK_COMPANIES;
}

export async function executeSearchWithTrace(
  query: string,
  companySymbol?: string,
  fiscalYear?: string,
  k = 10,
  booleanMode?: 'AUTO' | 'AND' | 'OR' | 'BM25'
): Promise<{
  results: SearchResultItem[];
  dsaTrace: DsaSearchTrace | null;
  scopeNotice?: string | null;
  expandedQuery?: string | null;
}> {
  try {
    const res = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        companySymbol: companySymbol && companySymbol !== 'ALL' ? companySymbol : undefined,
        fiscalYear: fiscalYear && fiscalYear !== 'ALL' ? fiscalYear : undefined,
        k,
        booleanMode,
      }),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.data && Array.isArray(json.data)) {
        return {
          results: json.data,
          dsaTrace: json.dsaTrace || null,
          scopeNotice: json.scopeNotice || null,
          expandedQuery: json.expandedQuery || null,
        };
      }
    }
  } catch (err) {
    console.warn('API /api/search unreachable, using fallback search engine:', err);
  }

  const tokens = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
  const results = FALLBACK_RESULTS.filter((item) => {
    const matchCompany = !companySymbol || companySymbol === 'ALL' || item.companySymbol === companySymbol;
    const matchPeriod = !fiscalYear || fiscalYear === 'ALL' || item.fiscalYear.includes(fiscalYear);
    return matchCompany && matchPeriod;
  }).map((item) => {
    let matchCount = 0;
    const text = `${item.sectionTitle} ${item.snippet}`.toLowerCase();
    tokens.forEach((t) => {
      if (text.includes(t)) matchCount++;
    });
    return {
      ...item,
      score: matchCount > 0 ? Number((1.2 + matchCount * 0.4).toFixed(2)) : item.score,
    };
  });

  return {
    results: results.sort((a, b) => b.score - a.score),
    dsaTrace: null,
  };
}

export async function executeSearch(
  query: string,
  companySymbol?: string,
  fiscalYear?: string,
  k = 10,
  booleanMode?: 'AUTO' | 'AND' | 'OR' | 'BM25'
): Promise<SearchResultItem[]> {
  const { results } = await executeSearchWithTrace(query, companySymbol, fiscalYear, k, booleanMode);
  return results;
}

export async function searchFilings(params: { query: string; limit?: number }): Promise<{ results: SearchResultItem[] }> {
  const items = await executeSearch(params.query, undefined, undefined, params.limit || 10);
  return { results: items };
}

// Local Storage helpers for Watchlist and Saved Research
const WATCHLIST_KEY = 'fintrace_watchlist_v1';
const SAVED_RESEARCH_KEY = 'fintrace_saved_research_v1';
const RECENT_SEARCHES_KEY = 'fintrace_recent_searches_v1';

export function getWatchlist(): WatchlistItem[] {
  try {
    const data = localStorage.getItem(WATCHLIST_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return [
    { symbol: 'TATAMOTORS', name: 'Tata Motors Limited', sector: 'Auto Manufacturers', addedAt: '2026-11-20', latestPeriod: 'Q3 FY24' },
    { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT Services', addedAt: '2026-11-21', latestPeriod: 'Q3 FY24' },
  ];
}

export function saveWatchlist(items: WatchlistItem[]): void {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(items));
  } catch {}
}

export function getSavedResearch(): SavedResearchItem[] {
  try {
    const data = localStorage.getItem(SAVED_RESEARCH_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return [
    {
      id: 'saved-1',
      query: 'Automotive net debt deleveraging and free cash flow',
      title: 'Tata Motors · Q3 FY24 Automotive Deleveraging',
      companySymbol: 'TATAMOTORS',
      savedAt: '2026-11-22',
      snippet: 'Consolidated automotive net debt reduced by ₹9,500 Cr during the reporting quarter.',
      sha256Hash: '9a84f32b1c094e43818e54738520281b9538dc90726194726590284716385910',
    },
  ];
}

export function saveSavedResearch(items: SavedResearchItem[]): void {
  try {
    localStorage.setItem(SAVED_RESEARCH_KEY, JSON.stringify(items));
  } catch {}
}

export function getRecentSearches(): string[] {
  try {
    const data = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (data) return JSON.parse(data);
  } catch {}
  return [
    'operating margins across reporting periods',
    'changes in outstanding debt',
    'generative AI Topaz deployment',
    '5G network capital expenditure',
  ];
}

export function addRecentSearch(query: string): string[] {
  try {
    const list = getRecentSearches().filter((q) => q.toLowerCase() !== query.toLowerCase());
    const updated = [query, ...list].slice(0, 10);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [query];
  }
}
