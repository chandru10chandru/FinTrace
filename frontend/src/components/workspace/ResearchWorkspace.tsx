import React, { useState, useEffect, useMemo, useRef } from 'react';
import { highlightKeywords } from '../../utils/highlightKeywords';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Bookmark,
  CheckCircle2,
  Trash2,
  LogOut,
  ExternalLink,
  Sparkles,
  X,
  FileCheck,
  Star,
  Copy,
  Check,
  ShieldCheck,
  Activity,
  FileSpreadsheet,
  Award,
  PieChart,
  BarChart2,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';
import { Company, DsaSearchTrace, SearchResultItem, WatchlistItem, SavedResearchItem, UserSession } from '../../types';
import {
  fetchCompanies,
  executeSearch,
  executeSearchWithTrace,
  getWatchlist,
  saveWatchlist,
  getSavedResearch,
  saveSavedResearch,
  getRecentSearches,
  addRecentSearch,
  FALLBACK_RESULTS,
  ALL_REPORTING_PERIODS,
} from '../../services/api';
import { MotionBackground } from '../common/MotionBackground';
import { MarketOverview } from '../blueprint/MarketOverview';
import { CompanyFundamentals } from '../blueprint/CompanyFundamentals';
import { CompanyIntelligence } from '../blueprint/CompanyIntelligence';
import { ResearchTools } from '../blueprint/ResearchTools';
import { InteractiveChart } from '../blueprint/InteractiveChart';
import { TradingViewTechnicals } from '../blueprint/TradingViewTechnicals';
import { MarketIndicesStrip } from '../blueprint/MarketIndicesStrip';
import { InstitutionalReportView, UnifiedResearchReport } from '../blueprint/InstitutionalReportView';
import { RunningTickerTape } from '../blueprint/RunningTickerTape';
import { SearchTerminal3D } from '../blueprint/SearchTerminal3D';
import { getCompanyFundamentals, fetchLiveFundamentals } from '../../services/marketApi';
import { CompanySelectorCombobox } from '../common/CompanySelectorCombobox';

export type WorkspaceTab =
  | 'market'
  | 'fundamentals'
  | 'intelligence'
  | 'research'
  | 'charts'
  | 'console'
  | 'watchlist'
  | 'saved'
  | 'companies'
  | 'documents'
  | 'profile';

interface ResearchWorkspaceProps {
  session: UserSession;
  onSignOut: () => void;
  onReturnToLanding: () => void;
}

export const ResearchWorkspace: React.FC<ResearchWorkspaceProps> = ({
  session,
  onSignOut,
  onReturnToLanding,
}) => {
  // Navigation view inside workspace — default to Research Desk (Image 1 Main Page)
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('console');

  // Floating Header Dropdowns & Drawers
  const [pillarsDropdownOpen, setPillarsDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [watchlistDrawerOpen, setWatchlistDrawerOpen] = useState(false);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCompany, setSelectedCompany] = useState('ALL');
  const [selectedPeriod, setSelectedPeriod] = useState('ALL');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchTimeMs, setSearchTimeMs] = useState(0);

  // Evidence Inspector slide-over drawer
  const [inspectedItem, setInspectedItem] = useState<SearchResultItem | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  // Global Command Palette (⌘K)
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');
  const [paletteResults, setPaletteResults] = useState<SearchResultItem[]>([]);
  const [isPaletteSearching, setIsPaletteSearching] = useState(false);

  // Supporting state
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [savedResearch, setSavedResearch] = useState<SavedResearchItem[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  // Real-time matching companies for top search bar / Command Palette
  const matchingPaletteCompanies = useMemo(() => {
    const q = paletteQuery.trim().toUpperCase();
    if (!q) {
      const topSymbols = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'TATAMOTORS', 'ZOMATO', 'SUZLON', 'TRENT', 'HAL', 'BEL', 'ITC'];
      return companies.filter((c) => topSymbols.includes(c.symbol.toUpperCase())).slice(0, 8);
    }
    const exact: Company[] = [];
    const prefix: Company[] = [];
    const substring: Company[] = [];
    for (const c of companies) {
      const sym = c.symbol.toUpperCase();
      const name = c.name.toUpperCase();
      if (sym === q) exact.push(c);
      else if (sym.startsWith(q)) prefix.push(c);
      else if (sym.includes(q) || name.includes(q)) substring.push(c);
      if (exact.length + prefix.length + substring.length >= 25) break;
    }
    return [...exact, ...prefix, ...substring].slice(0, 10);
  }, [paletteQuery, companies]);

  // Sub-view tab switcher in search results
  const [searchSubView, setSearchSubView] = useState<'report' | 'dossier' | 'technicals' | 'news' | 'filings'>('report');
  const [dockedCompanies, setDockedCompanies] = useState<Company[]>([]);
  const setDockedCompany = (comp: Company | null) => {
    setDockedCompanies(comp ? [comp] : []);
  };
  const selectedCompanies = useMemo(() => {
    if (selectedCompany === 'ALL' || !selectedCompany.trim()) return [];
    return selectedCompany.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean);
  }, [selectedCompany]);
  const [generatedReport, setGeneratedReport] = useState<UnifiedResearchReport | null>(null);
  const [scopeNotice, setScopeNotice] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const requestSeqRef = useRef(0);

  // Automatic Search Mode ('AUTO' detects uppercase AND/OR seamlessly)
  const [dsaTrace, setDsaTrace] = useState<DsaSearchTrace | null>(null);

  // Screener & Live Ticker State
  const [screenerSymbol, setScreenerSymbol] = useState<string>('TCS');
  const [screenerFundamentals, setScreenerFundamentals] = useState(() => getCompanyFundamentals('TCS'));
  const [liveCmp, setLiveCmp] = useState<number>(4125.50);
  const [priceFlash, setPriceFlash] = useState<'up' | 'down' | null>(null);

  // Synchronize screener symbol with primary selected company and live market data
  useEffect(() => {
    const primaryFromSelected = selectedCompany !== 'ALL' ? selectedCompany.split(',')[0].trim().toUpperCase() : '';
    const sym = primaryFromSelected || 'TCS';
    setScreenerSymbol(sym);
    const data = getCompanyFundamentals(sym);
    setScreenerFundamentals(data);
    setLiveCmp(data.metrics.currentPrice);

    let isMounted = true;
    fetchLiveFundamentals(sym).then((liveData) => {
      if (isMounted && liveData) {
        setScreenerFundamentals(liveData);
        if (liveData.metrics?.currentPrice) {
          setLiveCmp(liveData.metrics.currentPrice);
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, [selectedCompany]);

  // Live stock market tick engine simulating real-time market data during trading session
  useEffect(() => {
    const interval = setInterval(() => {
      const jitterPercent = (Math.random() * 0.3 - 0.14) / 100;
      setLiveCmp((prev) => {
        const next = Number((prev * (1 + jitterPercent)).toFixed(2));
        setPriceFlash(next >= prev ? 'up' : 'down');
        setTimeout(() => setPriceFlash(null), 1000);
        return next;
      });
    }, 2800);
    return () => clearInterval(interval);
  }, [screenerSymbol]);

  useEffect(() => {
    setWatchlist(getWatchlist());
    setSavedResearch(getSavedResearch());
    setRecentSearches(getRecentSearches());
    fetchCompanies().then(setCompanies);
  }, []);

  // Global ⌘K Keyboard Shortcut Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [commandPaletteOpen]);

  const handlePaletteSearch = async (q: string) => {
    if (!q.trim()) return;
    setIsPaletteSearching(true);
    try {
      const results = await executeSearch(q, selectedCompany, selectedPeriod);
      setPaletteResults(results);
    } catch {
      setPaletteResults(FALLBACK_RESULTS);
    } finally {
      setIsPaletteSearching(false);
    }
  };

  const loadDossierCompany = (symbol: string) => {
    const upper = symbol.toUpperCase();
    setScreenerSymbol(upper);
    const data = getCompanyFundamentals(upper);
    setScreenerFundamentals(data);
    setLiveCmp(data.metrics.currentPrice);
    fetchLiveFundamentals(upper).then((live) => {
      if (live) {
        setScreenerFundamentals(live);
        if (live.metrics?.currentPrice) setLiveCmp(live.metrics.currentPrice);
      }
    });
  };

  const switchCompanyScope = async (
    symbol: string,
    opts?: { subView?: 'report' | 'dossier' | 'technicals' | 'news' | 'filings'; queryOverride?: string }
  ) => {
    const reqId = ++requestSeqRef.current;
    const upper = symbol.toUpperCase();
    const comp = companies.find((c) => c.symbol.toUpperCase() === upper);
    setDockedCompanies(comp ? [comp] : []);
    setSelectedCompany(upper);
    setScopeNotice(null);
    loadDossierCompany(upper);
    if (opts?.subView) {
      setSearchSubView(opts.subView);
    }

    if (!hasSearched && !opts?.queryOverride) {
      setGeneratedReport(null);
      return;
    }

    const nextQuery =
      opts?.queryOverride ||
      `${comp?.name || upper} quarterly financial results, profitability, and risk disclosures`;
    setSearchQuery(nextQuery);
    setHasSearched(true);
    setIsSearching(true);
    setGeneratedReport(null);
    const start = performance.now();
    try {
      const { results, dsaTrace: traceData, scopeNotice: notice } = await executeSearchWithTrace(
        nextQuery,
        upper,
        selectedPeriod,
        10,
        'AUTO'
      );
      if (reqId !== requestSeqRef.current) return;
      setSearchResults(results);
      setDsaTrace(traceData);
      setScopeNotice(notice || null);
      setSearchTimeMs(Math.round(performance.now() - start));

      const reportRes = await fetch('/api/search/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: nextQuery,
          companySymbol: upper,
          companyName: comp?.name || upper,
          fiscalYear: selectedPeriod !== 'ALL' ? selectedPeriod : undefined,
        }),
      });
      if (reqId !== requestSeqRef.current) return;
      if (reportRes.ok) {
        const reportJson = await reportRes.json();
        if (reportJson.success && reportJson.report) {
          setGeneratedReport(reportJson.report);
          if (!opts?.subView) setSearchSubView('report');
        }
      }
    } catch {
      // Keep Screener Dossier live even if background report refresh fails
    } finally {
      if (reqId === requestSeqRef.current) setIsSearching(false);
    }
  };

  /**
   * Generate a document-grounded report directly from the currently displayed results & active company scope.
   */
  const handleGenerateReportFromResults = async (
    targetSymOverride?: string,
    targetQueryOverride?: string
  ) => {
    const reqId = ++requestSeqRef.current;
    const resultSyms = Array.from(
      new Set(
        searchResults
          .map((r) => r.companySymbol?.toUpperCase())
          .filter((s): s is string => Boolean(s))
      )
    ).slice(0, 4);

    const activeSyms = targetSymOverride
      ? [targetSymOverride.toUpperCase()]
      : selectedCompanies.length > 0
      ? selectedCompanies
      : resultSyms.length > 0
      ? resultSyms
      : [screenerSymbol || 'RELIANCE'];

    const reportQuery =
      (targetQueryOverride || searchQuery || '').trim() ||
      `Analyze ${activeSyms.join(' and ')} financial results, profitability margins, and listed risk disclosures`;
    const companyFilter = activeSyms.join(',');
    const companyNameLabel = activeSyms
      .map((s) => companies.find((c) => c.symbol.toUpperCase() === s)?.name || s)
      .join(' vs ');

    setIsGeneratingReport(true);
    setSearchSubView('report');
    setGeneratedReport(null);
    setTimeout(() => {
      document.getElementById('generated-report-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    try {
      const reportRes = await fetch('/api/search/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: reportQuery,
          companySymbol: companyFilter,
          companyName: companyNameLabel,
          fiscalYear: selectedPeriod !== 'ALL' ? selectedPeriod : undefined,
        }),
      });
      if (reqId !== requestSeqRef.current) return;
      if (reportRes.ok) {
        const reportJson = await reportRes.json();
        if (reportJson.success && reportJson.report) {
          setGeneratedReport(reportJson.report);
        }
      }
    } catch (err) {
      console.warn('Report synthesis from results failed:', err);
    } finally {
      if (reqId === requestSeqRef.current) setIsGeneratingReport(false);
    }
  };

  const handleAddCompany = (company: Company) => {
    const sym = company.symbol.toUpperCase();
    if (dockedCompanies.some((c) => c.symbol.toUpperCase() === sym)) return;
    if (dockedCompanies.length >= 4) return;
    const next = [...dockedCompanies, company];
    setDockedCompanies(next);
    setSelectedCompany(next.map((c) => c.symbol).join(','));
    loadDossierCompany(company.symbol);
  };

  const handleRemoveCompany = (symbol: string) => {
    const sym = symbol.toUpperCase();
    const next = dockedCompanies.filter((c) => c.symbol.toUpperCase() !== sym);
    setDockedCompanies(next);
    setSelectedCompany(next.length > 0 ? next.map((c) => c.symbol).join(',') : 'ALL');
    if (next.length > 0) {
      setScreenerSymbol(next[0].symbol);
    }
  };

  const handleToggleCompany = (symbol: string, company?: Company, reSearchWithQuery?: string) => {
    const upper = symbol.toUpperCase();
    if (upper === 'ALL') {
      setDockedCompanies([]);
      setSelectedCompany('ALL');
      if (reSearchWithQuery !== undefined) {
        handleRunSearch(reSearchWithQuery, 'ALL');
      }
      return;
    }

    const exists = dockedCompanies.some((c) => c.symbol.toUpperCase() === upper) || selectedCompanies.includes(upper);
    let nextList: Company[];
    if (exists) {
      nextList = dockedCompanies.filter((c) => c.symbol.toUpperCase() !== upper);
      // Also preserve any selectedCompanies not yet in dockedCompanies
      selectedCompanies
        .filter((s) => s !== upper && !nextList.some((c) => c.symbol.toUpperCase() === s))
        .forEach((s) => {
          const found = companies.find((c) => c.symbol.toUpperCase() === s);
          if (found) nextList.push(found);
        });
    } else {
      const targetComp = company || companies.find((c) => c.symbol.toUpperCase() === upper);
      const base = [...dockedCompanies];
      selectedCompanies.forEach((s) => {
        if (!base.some((c) => c.symbol.toUpperCase() === s)) {
          const found = companies.find((c) => c.symbol.toUpperCase() === s);
          if (found) base.push(found);
        }
      });
      if (targetComp && base.length < 4) {
        nextList = [...base, targetComp];
      } else {
        nextList = base;
      }
    }

    setDockedCompanies(nextList);
    const nextFilter = nextList.length > 0 ? nextList.map((c) => c.symbol).join(',') : 'ALL';
    setSelectedCompany(nextFilter);
    if (nextList.length > 0) {
      setScreenerSymbol(nextList[0].symbol);
      fetchLiveFundamentals(nextList[0].symbol).then((live) => {
        if (live) {
          setScreenerFundamentals(live);
          if (live.metrics?.currentPrice) setLiveCmp(live.metrics.currentPrice);
        }
      });
    }
    if (reSearchWithQuery !== undefined) {
      handleRunSearch(reSearchWithQuery, nextFilter);
    }
  };

  const handleRunSearch = async (
    queryText: string,
    overrideCompanyFilter?: string,
    overridePeriod?: string
  ) => {
    const reqId = ++requestSeqRef.current;
    const q = queryText.trim();
    const activeMode = 'AUTO' as const;
    const activePeriod = overridePeriod !== undefined ? overridePeriod : selectedPeriod;
    const activeScope = overrideCompanyFilter !== undefined ? overrideCompanyFilter : selectedCompany;
    const activeScopeSyms = activeScope !== 'ALL'
      ? activeScope.split(',').map((s) => s.trim().toUpperCase()).filter(Boolean)
      : dockedCompanies.map((c) => c.symbol.toUpperCase());

    setScopeNotice(null);

    if (!q) {
      // If 2+ companies are docked/selected, synthesize a multi-company comparison report
      if (activeScopeSyms.length >= 2) {
        const compQuery = 'Compare financial performance, revenue growth, profitability margins, and statutory risk disclosures';
        const companyFilter = activeScopeSyms.join(',');
        setIsSearching(true);
        setHasSearched(true);
        setGeneratedReport(null);
        setSearchQuery(compQuery);
        const start = performance.now();
        setScreenerSymbol(activeScopeSyms[0]);
        const initData = getCompanyFundamentals(activeScopeSyms[0]);
        setScreenerFundamentals(initData);
        setLiveCmp(initData.metrics.currentPrice);
        try {
          const { results, dsaTrace: traceData, scopeNotice: notice } = await executeSearchWithTrace(
            compQuery,
            companyFilter,
            activePeriod,
            10,
            activeMode
          );
          if (reqId !== requestSeqRef.current) return;
          setSearchResults(results);
          setDsaTrace(traceData);
          setScopeNotice(notice || null);
          setSearchTimeMs(Math.round(performance.now() - start));
          const namesLabel = activeScopeSyms
            .map((s) => companies.find((c) => c.symbol.toUpperCase() === s)?.name || s)
            .join(' vs ');
          const reportRes = await fetch('/api/search/report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query: compQuery,
              companySymbol: companyFilter,
              companyName: namesLabel,
              fiscalYear: activePeriod !== 'ALL' ? activePeriod : undefined,
            }),
          });
          if (reqId !== requestSeqRef.current) return;
          if (reportRes.ok) {
            const reportJson = await reportRes.json();
            if (reportJson.success && reportJson.report) {
              setGeneratedReport(reportJson.report);
              setSearchSubView('report');
            }
          }
        } catch {
          if (reqId === requestSeqRef.current) setSearchResults(FALLBACK_RESULTS);
        } finally {
          if (reqId === requestSeqRef.current) setIsSearching(false);
        }
        return;
      }

      // Single company or empty search: open full Company Details & Fundamentals Dossier directly and sync its report
      const targetSym = (activeScopeSyms[0] || 'TCS').toUpperCase();
      const comp = companies.find((c) => c.symbol.toUpperCase() === targetSym);
      await switchCompanyScope(targetSym, {
        subView: 'dossier',
        queryOverride: `${comp?.name || targetSym} quarterly financial results and risk disclosures`,
      });
      return;
    }

    setIsSearching(true);
    setHasSearched(true);
    setGeneratedReport(null);
    setSearchQuery(q);
    const start = performance.now();

    // Safe Multi-Company Word-Boundary Detection (Prevents false positives on English words like "trustable" matching "TRU")
    const TYPO_ALIAS_MAP: Record<string, string> = {
      ZOAMTO: 'ZOMATO',
      ZOMTO: 'ZOMATO',
      ETERNAL: 'ZOMATO',
      SWIGY: 'SWIGGY',
      RELAINCE: 'RELIANCE',
      INFOSIS: 'INFOSYS',
      TATASTEEL: 'TATASTEEL',
      HDFC: 'HDFCBANK',
      ICICI: 'ICICIBANK',
    };
    const normalizedForDetect = q
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 0)
      .map((tok) => TYPO_ALIAS_MAP[tok] || tok);

    const NON_COMPANY_WORDS = new Set([
      'WHETHER', 'WHAT', 'WHEN', 'WHY', 'HOW', 'IS', 'IT', 'ARE', 'WAS', 'BE', 'CAN',
      'SAFE', 'TRUSTABLE', 'TRUST', 'GOOD', 'BAD', 'RISK', 'SOLVENCY', 'DEBT', 'LIQUIDITY',
      'AND', 'OR', 'NOT', 'FOR', 'ALL', 'THE', 'IN', 'ON', 'AT', 'TO', 'BY', 'WITH', 'FROM',
      'TRU', 'IT', 'DO', 'IF', 'SO', 'NO', 'UP', 'OUT', 'SEE', 'REPORT', 'RESULTS', 'AUDIT',
      'VS', 'HAVING', 'LOSS', 'LOSSES', 'PROFIT', 'REVENUE', 'COMPARE', 'COMPARISON', 'BETWEEN',
      'BIG', 'HAVE', 'HUGE', 'MARGIN', 'MARGINS', 'HIGH', 'LOW', 'WHY', 'IS', 'LIMITED', 'INDIA',
      'GROWTH', 'QUARTERLY', 'FINANCIAL', 'DISCLOSURES', 'SHARE', 'PRICE', 'NEWS', 'FILINGS'
    ]);

    const matchedCompanies: Company[] = [];
    const seenMatched = new Set<string>();
    // 1. Scan tokens in query order so multiple mentioned tickers ("swiggy and zomato") are ALL captured
    for (const tok of normalizedForDetect) {
      if (NON_COMPANY_WORDS.has(tok)) continue;
      const hit = companies.find((c) => c.symbol.toUpperCase() === tok);
      if (hit && !seenMatched.has(hit.symbol.toUpperCase())) {
        seenMatched.add(hit.symbol.toUpperCase());
        matchedCompanies.push(hit);
      }
    }
    // 2. Also match long full company names
    const upper = q.toUpperCase();
    for (const c of companies) {
      if (c.name.length >= 6 && upper.includes(c.name.toUpperCase()) && !seenMatched.has(c.symbol.toUpperCase())) {
        seenMatched.add(c.symbol.toUpperCase());
        matchedCompanies.push(c);
      }
    }

    const startsWithJoiner = /^(AND|OR|VS|&)\b/i.test(q);
    let targetSyms: string[];
    if (overrideCompanyFilter !== undefined) {
      targetSyms = activeScopeSyms;
    } else if (matchedCompanies.length >= 1 && !startsWithJoiner) {
      // Fresh query naming 1+ company (e.g. "infy margin" or "swiggy and zomato"): replace stale comparison scope cleanly
      targetSyms = matchedCompanies.map((c) => c.symbol.toUpperCase());
    } else if (startsWithJoiner) {
      const combined = new Set<string>(dockedCompanies.map((c) => c.symbol.toUpperCase()));
      matchedCompanies.forEach((c) => combined.add(c.symbol.toUpperCase()));
      if (combined.size === 0 && activeScope !== 'ALL') {
        activeScopeSyms.forEach((s) => combined.add(s));
      }
      targetSyms = Array.from(combined);
    } else {
      // Company-free topic query: honor visibly docked chips or active filter scope
      targetSyms = dockedCompanies.map((c) => c.symbol.toUpperCase());
      if (targetSyms.length === 0 && activeScope !== 'ALL') {
        targetSyms = activeScopeSyms;
      }
    }

    // Sync chips & selectedCompany cleanly to resolved scope
    if (overrideCompanyFilter === undefined) {
      if (targetSyms.length > 0) {
        const nextDocked = targetSyms
          .map((sym) => companies.find((c) => c.symbol.toUpperCase() === sym))
          .filter((c): c is Company => Boolean(c));
        setDockedCompanies(nextDocked);
        setSelectedCompany(targetSyms.join(','));
      } else {
        setDockedCompanies([]);
        setSelectedCompany('ALL');
      }
    }

    const primarySym = targetSyms[0] || 'RELIANCE';
    setScreenerSymbol(primarySym);
    const primaryData = getCompanyFundamentals(primarySym);
    setScreenerFundamentals(primaryData);
    setLiveCmp(primaryData.metrics.currentPrice);

    try {
      // Clean leading boolean joiner ("AND zoamto losses" -> "SWIGGY zomato losses") and normalize known ticker typos
      const cleanedQuery = q
        .replace(/^(AND|OR|VS|&)\s+/i, '')
        .replace(/\bzoamto\b/gi, 'zomato')
        .replace(/\bswigy\b/gi, 'swiggy')
        .replace(/\binfosis\b/gi, 'infosys')
        .replace(/\brelaince\b/gi, 'reliance');
      const effectiveSearchQuery = startsWithJoiner && targetSyms.length > 0
        ? `${targetSyms.join(' ')} ${cleanedQuery}`
        : cleanedQuery;
      const effectiveCompanyFilter = targetSyms.length > 0 ? targetSyms.join(',') : 'ALL';

      const { results, dsaTrace: traceData, scopeNotice: notice } = await executeSearchWithTrace(
        effectiveSearchQuery,
        effectiveCompanyFilter,
        activePeriod,
        10,
        activeMode
      );
      if (reqId !== requestSeqRef.current) return;
      setSearchResults(results);
      setDsaTrace(traceData);
      setScopeNotice(notice || null);
      setSearchTimeMs(Math.round(performance.now() - start));
      setRecentSearches(addRecentSearch(q));

      // Synthesize Document-Grounded Research Report across all resolved companies
      const reportCompanyParam = targetSyms.length > 0 ? targetSyms.join(',') : primarySym;
      const reportCompanyName = targetSyms.length > 0
        ? targetSyms.map((s) => companies.find((c) => c.symbol.toUpperCase() === s)?.name || s).join(' vs ')
        : (companies.find((c) => c.symbol.toUpperCase() === primarySym)?.name || primarySym);

      try {
        const reportRes = await fetch('/api/search/report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: effectiveSearchQuery,
            companySymbol: reportCompanyParam,
            companyName: reportCompanyName,
            fiscalYear: activePeriod !== 'ALL' ? activePeriod : undefined,
          }),
        });
        if (reqId !== requestSeqRef.current) return;
        if (reportRes.ok) {
          const reportJson = await reportRes.json();
          if (reportJson.success && reportJson.report) {
            setGeneratedReport(reportJson.report);
            setSearchSubView('report');
          }
        }
      } catch (err) {
        console.warn('API report generation failed, using fallback synthesizer', err);
      }
    } catch {
      if (reqId === requestSeqRef.current) {
        setSearchResults(FALLBACK_RESULTS);
        setSearchTimeMs(18);
      }
    } finally {
      if (reqId === requestSeqRef.current) setIsSearching(false);
    }
  };

  const handlePresetClick = (preset: string) => {
    setActiveTab('console');
    setSearchQuery(preset);
    handleRunSearch(preset);
  };

  const handleToggleWatchlist = (symbol: string, name: string, sector: string) => {
    const exists = watchlist.some((w) => w.symbol === symbol);
    let updated: WatchlistItem[];
    if (exists) {
      updated = watchlist.filter((w) => w.symbol !== symbol);
    } else {
      updated = [...watchlist, { symbol, name, sector, addedAt: new Date().toISOString().slice(0, 10), latestPeriod: 'Q3 FY24' }];
    }
    setWatchlist(updated);
    saveWatchlist(updated);
  };

  const handleToggleSaveResearch = (item: SearchResultItem) => {
    const exists = savedResearch.some((s) => s.sha256Hash === item.sha256Hash);
    let updated: SavedResearchItem[];
    if (exists) {
      updated = savedResearch.filter((s) => s.sha256Hash !== item.sha256Hash);
    } else {
      const newItem: SavedResearchItem = {
        id: `saved-${Date.now()}`,
        query: searchQuery || item.sectionTitle,
        title: `${item.companyName} · ${item.fiscalYear}`,
        companySymbol: item.companySymbol,
        savedAt: new Date().toISOString().slice(0, 10),
        snippet: item.snippet,
        sha256Hash: item.sha256Hash,
      };
      updated = [newItem, ...savedResearch];
    }
    setSavedResearch(updated);
    saveSavedResearch(updated);
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className="relative min-h-screen bg-transparent text-[#0F172A] flex flex-col font-sans selection:bg-[#F26522]/20 selection:text-gray-900 overflow-x-hidden">
      {/* Radiant Motion Background with Bright Saturated Wave Aura */}
      <MotionBackground opacity={0.88} />

      {/* FLOATING PILL HEADER */}
      <header className="sticky top-4 z-[60] px-4 sm:px-6 max-w-7xl mx-auto w-full">
        <div className="bg-white/95 backdrop-blur-md px-5 py-2.5 rounded-full border border-black/10 shadow-[0_4px_24px_rgba(0,0,0,0.06)] flex items-center justify-between gap-3">
          {/* Left: Official Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveTab('console');
                setHasSearched(false);
                setSearchQuery('');
              }}
              className="flex items-center gap-2 group cursor-pointer"
            >
              <img
                src="/media/fintrace-logo.jpg"
                alt="FinTrace Logo"
                className="h-10 sm:h-11 w-auto object-contain rounded mix-blend-multiply transition-transform group-hover:scale-105"
              />
            </button>
          </div>

          {/* Center: Open Navigation Pill Group (Image 2 style) */}
          <nav className="hidden lg:flex items-center gap-1.5 text-xs">
            {/* Primary Research Desk (Image 1 Main Page) */}
            <button
              onClick={() => {
                setActiveTab('console');
                setHasSearched(false);
              }}
              className={`px-4 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                activeTab === 'console'
                  ? 'bg-[#F26522] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-950 hover:bg-black/5'
              }`}
            >
              Research Desk
            </button>

            {/* 5 Pillars Dropdown */}
            <div className="relative">
              <button
                onClick={() => setPillarsDropdownOpen(!pillarsDropdownOpen)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                  ['market', 'fundamentals', 'intelligence', 'research', 'charts'].includes(activeTab)
                    ? 'bg-orange-50 text-[#F26522] border border-orange-200/80 shadow-2xs'
                    : 'text-gray-600 hover:text-gray-950 hover:bg-black/5'
                }`}
              >
                <span>Market Pillars</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${pillarsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {pillarsDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    className="absolute left-0 mt-2 w-64 bg-white/98 backdrop-blur-xl rounded-2xl shadow-xl border border-black/10 p-2 z-50 divide-y divide-black/5"
                  >
                    <div className="p-1 space-y-1">
                      {[
                        { id: 'market', label: 'Market Overview', sub: 'Moneycontrol', icon: Activity },
                        { id: 'fundamentals', label: 'Company Fundamentals', sub: 'Screener.in', icon: FileSpreadsheet },
                        { id: 'intelligence', label: 'Company Intelligence', sub: 'Tickertape', icon: Award },
                        { id: 'research', label: 'Research Tools', sub: 'Trendlyne', icon: PieChart },
                        { id: 'charts', label: 'Technical Charts', sub: 'TradingView', icon: BarChart2 },
                      ].map((p) => {
                        const Icon = p.icon;
                        const isSelected = activeTab === p.id;
                        return (
                          <button
                            key={p.id}
                            onClick={() => {
                              setActiveTab(p.id as WorkspaceTab);
                              setPillarsDropdownOpen(false);
                            }}
                            className={`w-full flex items-center justify-between p-2 rounded-xl text-xs transition-colors cursor-pointer ${
                              isSelected ? 'bg-orange-50 text-[#F26522] font-semibold' : 'text-gray-700 hover:bg-black/5'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <Icon className="w-4 h-4 text-[#F26522]" />
                              <span>{p.label}</span>
                            </div>
                            <span className="text-[10px] font-mono text-gray-400">{p.sub}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Watchlist Quick Drawer Trigger */}
            <button
              onClick={() => setWatchlistDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-gray-600 hover:text-gray-950 hover:bg-black/5 font-semibold transition-all cursor-pointer"
            >
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500/20" />
              <span>Watchlist ({watchlist.length})</span>
            </button>

            {/* Saved Research Quick Drawer Trigger */}
            <button
              onClick={() => setSavedDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-gray-600 hover:text-gray-950 hover:bg-black/5 font-semibold transition-all cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5 text-[#F26522] fill-[#F26522]/20" />
              <span>Saved ({savedResearch.length})</span>
            </button>

            {/* Statutory Filings */}
            <button
              onClick={() => setActiveTab('documents')}
              className={`px-3.5 py-1.5 rounded-full font-semibold transition-all cursor-pointer ${
                activeTab === 'documents'
                  ? 'bg-orange-50 text-[#F26522] border border-orange-200/80 shadow-2xs'
                  : 'text-gray-600 hover:text-gray-950 hover:bg-black/5'
              }`}
            >
              Statutory Filings
            </button>
          </nav>

          {/* Right: Quick Search + Live Feed + Profile Avatar with Dropdown */}
          <div className="flex items-center gap-2.5">
            {/* Quick Search Pill (⌘K) */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/5 hover:bg-black/10 text-xs text-gray-600 hover:text-gray-950 transition-colors cursor-pointer group"
              title="Search Disclosures (⌘K)"
            >
              <Search className="w-3.5 h-3.5 text-[#F26522]" />
              <span className="hidden md:inline">Search...</span>
              <kbd className="font-mono text-[10px] bg-white text-gray-500 px-1.5 py-0.5 rounded shadow-2xs border border-black/5">⌘K</kbd>
            </button>

            {/* Live Exchange Ingestion Indicator */}
            <div className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-semibold whitespace-nowrap shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span>BSE · NSE Live</span>
            </div>

            {/* Profile Avatar Pill with Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 pl-1 pr-2 py-0.5 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#F26522] text-white flex items-center justify-center text-xs font-bold shadow-xs border border-orange-300 ring-2 ring-orange-200/60">
                  {session.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-gray-900 truncate max-w-[90px]">
                  {session.name.split(' ')[0]}
                </span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              <AnimatePresence>
                {profileDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-60 bg-white/98 backdrop-blur-xl rounded-2xl shadow-xl border border-black/10 p-2.5 z-50 divide-y divide-black/5"
                  >
                    <div className="p-2 space-y-0.5">
                      <div className="text-xs font-bold text-gray-950">{session.name}</div>
                      <div className="text-[10px] font-mono text-gray-400 truncate">{session.email}</div>
                      <div className="mt-1.5 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md inline-block">
                        {session.role} · {session.institution}
                      </div>
                    </div>
                    <div className="pt-2 p-1 space-y-1">
                      <button
                        onClick={() => {
                          setWatchlistDrawerOpen(true);
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-gray-600 hover:text-gray-950 hover:bg-black/5 transition-colors"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        <span>Watchlist ({watchlist.length})</span>
                      </button>
                      <button
                        onClick={() => {
                          setSavedDrawerOpen(true);
                          setProfileDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-gray-600 hover:text-gray-950 hover:bg-black/5 transition-colors"
                      >
                        <Bookmark className="w-3.5 h-3.5 text-[#F26522]" />
                        <span>Saved Findings ({savedResearch.length})</span>
                      </button>
                      <button
                        onClick={onReturnToLanding}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-gray-600 hover:text-gray-950 hover:bg-black/5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                        <span>Public Site</span>
                      </button>
                      <button
                        onClick={onSignOut}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 transition-colors font-medium"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* INFINITE RUNNING COMPANY TICKER TAPE LOOP (CLICK TO DOCK) */}
      <div className="w-full mt-3">
        <RunningTickerTape
          onSelectStock={(symbol) => {
            const comp = companies.find((c) => c.symbol === symbol) || {
              id: 99000,
              symbol,
              name: symbol,
              sector: 'Capital Markets',
              industry: 'Equities',
              marketCap: 'Large Cap',
              cik: '000000',
              createdAt: new Date().toISOString(),
            };
            setDockedCompany(comp);
            setSelectedCompany(symbol);
            setActiveTab('console');
            setHasSearched(false);
          }}
        />
      </div>

      {/* Main Workspace Canvas Area (Full Width, Open, No Sidebar) */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex flex-col">

          {/* PILLAR 1: MARKET OVERVIEW (MONEYCONTROL) */}
          {activeTab === 'market' && (
            <div className="max-w-7xl mx-auto w-full">
              <MarketOverview
                onSelectSymbol={(sym) => {
                  setSelectedCompany(sym);
                  setActiveTab('fundamentals');
                }}
              />
            </div>
          )}

          {/* PILLAR 2: COMPANY FUNDAMENTALS (SCREENER) */}
          {activeTab === 'fundamentals' && (
            <div className="max-w-7xl mx-auto w-full">
              <CompanyFundamentals
                initialSymbol={selectedCompany !== 'ALL' ? selectedCompany : 'TCS'}
                onSelectPeer={(sym) => {
                  setSelectedCompany(sym);
                }}
              />
            </div>
          )}

          {/* PILLAR 3: COMPANY INTELLIGENCE (TICKERTAPE) */}
          {activeTab === 'intelligence' && (
            <div className="max-w-7xl mx-auto w-full">
              <CompanyIntelligence
                symbol={selectedCompany !== 'ALL' ? selectedCompany : 'TCS'}
              />
            </div>
          )}

          {/* PILLAR 4: RESEARCH TOOLS (TRENDLYNE) */}
          {activeTab === 'research' && (
            <div className="max-w-7xl mx-auto w-full">
              <ResearchTools
                symbol={selectedCompany !== 'ALL' ? selectedCompany : 'TCS'}
              />
            </div>
          )}

          {/* PILLAR 5: TECHNICAL CHARTS (TRADINGVIEW) */}
          {activeTab === 'charts' && (
            <div className="max-w-7xl mx-auto w-full">
              <InteractiveChart
                symbol={selectedCompany !== 'ALL' ? selectedCompany : 'TCS'}
              />
            </div>
          )}

          {/* TAB 1: RESEARCH CONSOLE (GPT-STYLE DISCLOSURE INVESTIGATION) */}
          {activeTab === 'console' && (
            <div className="max-w-5xl mx-auto w-full flex-1 flex flex-col justify-between space-y-4">
              {!hasSearched ? (
                /* Initial State: Clean, Compact 3D Search & Direct Below-Search Indices */
                <div className="pt-1 pb-6 text-center space-y-3 max-w-5xl mx-auto w-full">
                  <div className="space-y-1">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-950 font-display tracking-tight">
                      What would you like to research?
                    </h1>
                    <p className="text-xs text-gray-500 font-medium max-w-lg mx-auto">
                      Ask questions across Indian corporate disclosures, balance sheet notes & trace evidence
                    </p>
                  </div>

                  {/* 3D Interactive Animated Search Terminal with Levitation and Gyro Tilt */}
                  <SearchTerminal3D
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    onRunSearch={handleRunSearch}
                    isSearching={isSearching}
                    dockedCompanies={dockedCompanies}
                    onAddCompany={handleAddCompany}
                    onRemoveCompany={handleRemoveCompany}
                    onToggleCompany={(sym, comp) => handleToggleCompany(sym, comp)}
                    companies={companies}
                    selectedCompany={selectedCompany}
                    selectedCompanies={selectedCompanies}
                    selectedPeriod={selectedPeriod}
                    setSelectedPeriod={setSelectedPeriod}
                  />

                  {/* SENSEX & NIFTY BENCHMARK INDICES STRIP DIRECTLY BELOW SEARCH */}
                  <div className="pt-1 w-full relative z-10">
                    <div className="flex items-center justify-between mb-2 px-1">
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#F26522]" />
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-gray-700">
                          INDIAN CAPITAL MARKET BENCHMARKS (BSE · NSE LIVE)
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 font-semibold">
                        Live Exchange Ingestion
                      </span>
                    </div>
                    <MarketIndicesStrip />
                  </div>

                  {/* Suggested Query Chips */}
                  <div className="pt-2">
                    <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-2 font-semibold">
                      SUGGESTED DISCLOSURE INQUIRIES
                    </span>
                    <div className="flex flex-wrap justify-center gap-2 max-w-2xl mx-auto">
                      {[
                        'HDFC Bank Q2 NII & provisions',
                        'Compare operating margins across reporting periods',
                        'Tata Motors net debt deleveraging & cash flow',
                        'Reliance Retail & Jio EBITDA expansion',
                        'State Bank of India asset quality & gross NPA',
                      ].map((preset) => (
                        <button
                          key={preset}
                          onClick={() => handlePresetClick(preset)}
                          className="px-3 py-1 rounded-full bg-white/90 hover:bg-orange-50/70 border border-black/5 hover:border-orange-200 text-xs font-medium text-gray-800 transition-all text-left shadow-2xs active:scale-95 group cursor-pointer"
                        >
                          <span>{preset}</span>
                          <span className="text-[#F26522] ml-1.5 inline-block transition-transform group-hover:translate-x-0.5">→</span>
                        </button>
                      ))}
                    </div>

                    {recentSearches.length > 0 && (
                      <div className="pt-2">
                        <div className="flex flex-wrap justify-center gap-1.5 max-w-xl mx-auto">
                          {recentSearches.slice(0, 4).map((recent) => (
                            <button
                              key={recent}
                              onClick={() => handlePresetClick(recent)}
                              className="px-2.5 py-1 rounded-full bg-black/5 hover:bg-orange-50 border border-black/5 hover:border-orange-200 text-[11px] font-medium text-gray-700 transition-all cursor-pointer"
                            >
                              {recent}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Active Search Results View */
                <div className="space-y-6 w-full">
                  {/* Active Search Bar Header */}
                  <div className="bg-white/90 backdrop-blur-md border border-black/5 rounded-2xl p-4 shadow-2xs space-y-3 relative z-30">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleRunSearch(searchQuery);
                      }}
                      className="flex items-center gap-2"
                    >
                      <Search className="w-4 h-4 text-gray-400 shrink-0 ml-1" />
                      {dockedCompanies.length > 0 && (
                        <div className="flex items-center gap-1 flex-wrap shrink-0">
                          {dockedCompanies.map((dc) => (
                            <span
                              key={`res-chip-${dc.symbol}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-50 border border-orange-200 text-[#F26522] font-mono text-[11px] font-bold"
                            >
                              <span>{dc.symbol}</span>
                              <button
                                type="button"
                                onClick={() => handleToggleCompany(dc.symbol, dc, searchQuery)}
                                className="hover:text-red-600 cursor-pointer leading-none"
                                title={`Remove ${dc.symbol} filter`}
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Backspace' && searchQuery === '' && dockedCompanies.length > 0) {
                            const last = dockedCompanies[dockedCompanies.length - 1];
                            handleToggleCompany(last.symbol, last, '');
                          }
                        }}
                        placeholder="Search any listed equity, topic, or comparison (e.g. infy margin growth)..."
                        className="w-full bg-transparent text-xs sm:text-sm text-gray-950 focus:outline-none font-medium px-2"
                      />
                      <button
                        type="submit"
                        disabled={isSearching}
                        className="px-4 py-2 bg-[#F26522] hover:bg-[#e05a1a] text-white text-xs font-semibold rounded-xl transition-all shadow-xs shrink-0 active:scale-95 cursor-pointer"
                      >
                        {isSearching ? 'Searching...' : 'Search'}
                      </button>
                    </form>

                    {scopeNotice && (
                      <div className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium flex items-center justify-between gap-2">
                        <span>{scopeNotice}</span>
                        <button
                          type="button"
                          onClick={() => setScopeNotice(null)}
                          className="text-amber-600 hover:text-amber-900 font-bold cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    )}

                    {/* Filter Tags & Stats */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/5 text-xs">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-emerald-700 font-semibold text-[11px] flex items-center gap-1.5 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {searchResults.length} findings retrieved in {searchTimeMs}ms
                          {dsaTrace?.operatorUsed === 'BOOLEAN_AND'
                            ? ' (Exact Match)'
                            : dsaTrace?.operatorUsed === 'BOOLEAN_OR'
                            ? ' (Combined Match)'
                            : ''}
                        </span>
                        {dockedCompanies.length > 0 && (
                          <button
                            type="button"
                            onClick={() => handleToggleCompany('ALL', undefined, searchQuery)}
                            className="text-[11px] font-mono text-gray-500 hover:text-[#F26522] underline cursor-pointer"
                          >
                            Clear Company Scope
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <CompanySelectorCombobox
                          selectedCompany={selectedCompany}
                          selectedCompanies={selectedCompanies}
                          companies={companies}
                          onSelectCompany={(val, comp) => {
                            if (val === 'ALL') {
                              handleToggleCompany('ALL', undefined, searchQuery);
                            } else {
                              switchCompanyScope(val, {
                                queryOverride: searchQuery || `${comp?.name || val} financial performance and statutory disclosures`,
                              });
                            }
                          }}
                          onToggleCompany={(val, comp) => {
                            handleToggleCompany(val, comp, searchQuery);
                          }}
                        />

                        <select
                          value={selectedPeriod}
                          onChange={(e) => {
                            const nextPeriod = e.target.value;
                            setSelectedPeriod(nextPeriod);
                            handleRunSearch(searchQuery, undefined, nextPeriod);
                          }}
                          className="bg-white/90 border border-black/10 rounded-lg px-2.5 py-1 text-xs font-medium text-gray-800 cursor-pointer"
                        >
                          {ALL_REPORTING_PERIODS.map((p) => (
                            <option key={p} value={p}>
                              {p === 'ALL' ? '📅 All Periods' : p}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Interactive Sub-View Tabs matching TradingView & Screener */}
                    <div className="flex items-center gap-1.5 pt-1 overflow-x-auto no-scrollbar text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setSearchSubView('report')}
                        className={`px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                          searchSubView === 'report'
                            ? 'bg-[#F26522] text-white shadow-2xs'
                            : 'bg-white text-gray-600 hover:text-gray-950 border border-black/5'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Research Report & Visuals</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSearchSubView('dossier')}
                        className={`px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                          searchSubView === 'dossier'
                            ? 'bg-[#F26522] text-white shadow-2xs'
                            : 'bg-white text-gray-600 hover:text-gray-950 border border-black/5'
                        }`}
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>Screener Dossier & P&L</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSearchSubView('technicals')}
                        className={`px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                          searchSubView === 'technicals'
                            ? 'bg-[#F26522] text-white shadow-2xs'
                            : 'bg-white text-gray-600 hover:text-gray-950 border border-black/5'
                        }`}
                      >
                        <Activity className="w-3.5 h-3.5" />
                        <span>TradingView Technicals</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSearchSubView('news')}
                        className={`px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                          searchSubView === 'news'
                            ? 'bg-[#F26522] text-white shadow-2xs'
                            : 'bg-white text-gray-600 hover:text-gray-950 border border-black/5'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Market News</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSearchSubView('filings')}
                        className={`px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 cursor-pointer ${
                          searchSubView === 'filings'
                            ? 'bg-[#F26522] text-white shadow-2xs'
                            : 'bg-white text-gray-600 hover:text-gray-950 border border-black/5'
                        }`}
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>Audited Filings ({searchResults.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* CONDITIONAL SUB-VIEW: TRADINGVIEW TECHNICALS (MATCHING USER IMAGES 1, 2, 3) */}
                  {(searchSubView === 'technicals' || searchSubView === 'news') && (
                    <TradingViewTechnicals
                      symbol={screenerSymbol}
                      companyName={companies.find((c) => c.symbol === screenerSymbol)?.name || screenerSymbol}
                      initialTab={searchSubView === 'news' ? 'news' : 'technicals'}
                    />
                  )}

                  {/* UNIFIED STOCKMARKET SCREENER DOSSIER (LIVE TICKER + 8-QTR FINANCIAL MATRIX) */}
                  {(searchSubView === 'dossier' || searchSubView === 'filings') && (
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-5 sm:p-6 space-y-5">
                      {/* Top Bar: Company Identity, Badges, and Peer Switcher */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/5">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-100 text-[#F26522] border border-orange-200">
                              <Sparkles className="w-3 h-3" />
                              Screener Dossier
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <ShieldCheck className="w-3 h-3" />
                              Audited Ind AS Filings
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mt-2">
                            <h2 className="text-xl sm:text-2xl font-bold text-gray-950 font-display tracking-tight">
                              {companies.find((c) => c.symbol === screenerSymbol)?.name || (screenerSymbol === 'TCS' ? 'Tata Consultancy Services' : screenerSymbol === 'INFY' ? 'Infosys Limited' : screenerSymbol === 'HDFCBANK' ? 'HDFC Bank Limited' : screenerSymbol === 'ICICIBANK' ? 'ICICI Bank Limited' : screenerSymbol === 'SBIN' ? 'State Bank of India' : screenerSymbol === 'RELIANCE' ? 'Reliance Industries' : `${screenerSymbol} Limited`)}
                            </h2>
                            <span className="px-2.5 py-0.5 rounded-full bg-orange-500 text-white font-mono text-xs font-bold shadow-2xs">
                              {screenerSymbol}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Multi-period corporate financials, quarterly P&L comparison, balance sheet ratios & direct peer benchmarks.
                          </p>
                        </div>

                        {/* Peer & Comparison Quick Switcher */}
                        <div className="flex items-center gap-1.5 self-start md:self-center flex-wrap">
                          {dockedCompanies.length >= 2 && (
                            <>
                              <span className="text-[11px] font-mono text-[#F26522] font-bold mr-1">COMPARING:</span>
                              {dockedCompanies.map((dc) => (
                                <button
                                  key={`cmp-${dc.symbol}`}
                                  type="button"
                                  onClick={() => loadDossierCompany(dc.symbol)}
                                  className={`px-3 py-1 rounded-full text-xs font-bold font-mono transition-all cursor-pointer ${
                                    screenerSymbol.toUpperCase() === dc.symbol.toUpperCase()
                                      ? 'bg-slate-900 text-white shadow-xs'
                                      : 'bg-orange-50 text-[#F26522] border border-orange-200 hover:bg-orange-100'
                                  }`}
                                >
                                  {dc.symbol}
                                </button>
                              ))}
                              <span className="text-gray-300 mx-1">|</span>
                            </>
                          )}
                          <span className="text-[11px] font-mono text-gray-400 font-semibold mr-1">PEERS:</span>
                          {(screenerFundamentals.peers.length > 0 ? screenerFundamentals.peers.map((p) => p.symbol) : ['HDFCBANK', 'ICICIBANK', 'SBIN', 'TCS', 'INFY', 'RELIANCE', 'TATAMOTORS'])
                            .filter((sym) => !dockedCompanies.some((dc) => dc.symbol.toUpperCase() === sym.toUpperCase()))
                            .slice(0, 5)
                            .map((sym) => (
                              <button
                                key={sym}
                                type="button"
                                onClick={() => switchCompanyScope(sym, { subView: 'dossier' })}
                                className={`px-3 py-1 rounded-full text-xs font-bold font-mono transition-all cursor-pointer ${
                                  screenerSymbol === sym
                                    ? 'bg-[#F26522] text-white shadow-xs'
                                    : 'bg-gray-100 text-gray-600 hover:text-gray-950 hover:bg-gray-200'
                                }`}
                              >
                                {sym}
                              </button>
                            ))}
                        </div>
                      </div>

                      {/* Live Ticker & Key Financial Ratios (Screener.in Grid) */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                        {/* Current Market Price with Live Tick */}
                        <div className={`p-3.5 rounded-xl border transition-all ${
                          priceFlash === 'up'
                            ? 'bg-emerald-50 border-emerald-300'
                            : priceFlash === 'down'
                            ? 'bg-rose-50 border-rose-300'
                            : 'bg-white border-black/5 shadow-2xs'
                        }`}>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono uppercase text-gray-500 font-bold">CMP / LIVE</span>
                            <span className="flex items-center gap-1">
                              <span className={`w-2 h-2 rounded-full ${priceFlash === 'down' ? 'bg-rose-500 animate-ping' : 'bg-emerald-500 animate-pulse'}`} />
                              <span className="text-[9px] font-mono font-bold text-emerald-700">NSE</span>
                            </span>
                          </div>
                          <div className="text-lg font-bold font-mono text-gray-950 mt-1">
                            ₹{liveCmp.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>
                          <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-0.5">
                            <ArrowUpRight className="w-3 h-3" />
                            <span>+0.85% Today</span>
                          </div>
                        </div>

                        {/* Market Cap */}
                        <div className="p-3.5 rounded-xl bg-white border border-black/5 shadow-2xs">
                          <span className="text-[10px] font-mono uppercase text-gray-500 font-bold">MARKET CAP</span>
                          <div className="text-base font-bold text-gray-950 font-mono mt-1">
                            ₹{(screenerFundamentals.metrics.marketCapCr).toLocaleString('en-IN')} Cr
                          </div>
                          <div className="text-[10px] text-gray-400 font-medium mt-0.5">Large Cap Leader</div>
                        </div>

                        {/* Stock P/E */}
                        <div className="p-3.5 rounded-xl bg-white border border-black/5 shadow-2xs">
                          <span className="text-[10px] font-mono uppercase text-gray-500 font-bold">STOCK P/E</span>
                          <div className="text-base font-bold text-gray-950 font-mono mt-1">
                            {screenerFundamentals.metrics.peRatio}x
                          </div>
                          <div className="text-[10px] text-gray-500 font-medium mt-0.5">Sector: {screenerFundamentals.metrics.sectorPe}x</div>
                        </div>

                        {/* ROCE */}
                        <div className="p-3.5 rounded-xl bg-white border border-black/5 shadow-2xs">
                          <span className="text-[10px] font-mono uppercase text-gray-500 font-bold">ROCE %</span>
                          <div className="text-base font-bold text-[#F26522] font-mono mt-1">
                            {screenerFundamentals.metrics.rocePercent}%
                          </div>
                          <div className="text-[10px] text-emerald-600 font-semibold mt-0.5">Capital Efficient</div>
                        </div>

                        {/* ROE */}
                        <div className="p-3.5 rounded-xl bg-white border border-black/5 shadow-2xs">
                          <span className="text-[10px] font-mono uppercase text-gray-500 font-bold">ROE %</span>
                          <div className="text-base font-bold text-emerald-600 font-mono mt-1">
                            {screenerFundamentals.metrics.roePercent}%
                          </div>
                          <div className="text-[10px] text-gray-400 font-medium mt-0.5">Shareholder Return</div>
                        </div>

                        {/* 52W High / Low */}
                        <div className="p-3.5 rounded-xl bg-white border border-black/5 shadow-2xs">
                          <span className="text-[10px] font-mono uppercase text-gray-500 font-bold">52W HIGH / LOW</span>
                          <div className="text-xs font-bold text-gray-950 font-mono mt-1.5">
                            ₹{screenerFundamentals.metrics.high52w} / ₹{screenerFundamentals.metrics.low52w}
                          </div>
                          <div className="text-[10px] text-gray-400 font-medium mt-0.5">Range Benchmark</div>
                        </div>
                      </div>

                      {/* 8-Quarter Consolidated Financial Results Matrix (Screener.in Format) */}
                      <div className="space-y-2 pt-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileSpreadsheet className="w-4 h-4 text-[#F26522]" />
                            <h3 className="text-xs sm:text-sm font-bold text-gray-950 font-display">
                              Quarterly Financial Results Matrix
                            </h3>
                          </div>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-orange-50 text-[#F26522] border border-orange-200 font-semibold">
                            {screenerFundamentals.quarterly.length} Quarters Disclosed (Q3 FY23 - Q2 FY25)
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-500">
                          Consolidated financial statements extracted from authentic BSE/NSE statutory filings (Figures in ₹ Crores).
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-black/5 mt-2">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-gray-50/80 border-b border-black/5 text-[11px] font-mono text-gray-500 uppercase font-semibold">
                                <th className="p-3">Financial Metric</th>
                                {screenerFundamentals.quarterly.map((q) => (
                                  <th key={q.quarter} className="p-3 text-right whitespace-nowrap">{q.quarter}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-black/5 font-mono text-xs">
                              <tr className="hover:bg-orange-50/30 transition-colors">
                                <td className="p-3 font-sans font-semibold text-gray-900 whitespace-nowrap">Sales / Revenue</td>
                                {screenerFundamentals.quarterly.map((q) => (
                                  <td key={q.quarter} className="p-3 text-right font-medium text-gray-800 whitespace-nowrap">
                                    ₹{q.sales.toLocaleString('en-IN')}
                                  </td>
                                ))}
                              </tr>
                              <tr className="hover:bg-orange-50/30 transition-colors">
                                <td className="p-3 font-sans text-gray-600 whitespace-nowrap">Operating Expenses</td>
                                {screenerFundamentals.quarterly.map((q) => (
                                  <td key={q.quarter} className="p-3 text-right text-gray-600 whitespace-nowrap">
                                    ₹{q.expenses.toLocaleString('en-IN')}
                                  </td>
                                ))}
                              </tr>
                              <tr className="hover:bg-orange-50/30 transition-colors bg-orange-50/20 font-semibold">
                                <td className="p-3 font-sans text-[#F26522] font-bold whitespace-nowrap">Operating Profit (EBITDA)</td>
                                {screenerFundamentals.quarterly.map((q) => (
                                  <td key={q.quarter} className="p-3 text-right text-[#F26522] whitespace-nowrap">
                                    ₹{q.operatingProfit.toLocaleString('en-IN')}
                                  </td>
                                ))}
                              </tr>
                              <tr className="hover:bg-orange-50/30 transition-colors">
                                <td className="p-3 font-sans text-gray-600 whitespace-nowrap">OPM %</td>
                                {screenerFundamentals.quarterly.map((q) => (
                                  <td key={q.quarter} className="p-3 text-right text-emerald-700 font-semibold whitespace-nowrap">
                                    {q.opmPercent}%
                                  </td>
                                ))}
                              </tr>
                              <tr className="hover:bg-orange-50/30 transition-colors font-semibold">
                                <td className="p-3 font-sans text-gray-900 font-bold whitespace-nowrap">Net Profit</td>
                                {screenerFundamentals.quarterly.map((q) => (
                                  <td key={q.quarter} className="p-3 text-right text-gray-950 font-bold whitespace-nowrap">
                                    ₹{q.netProfit.toLocaleString('en-IN')}
                                  </td>
                                ))}
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* REPORT FIRST, THEN RANKED STATUTORY FILINGS BELOW */}
                  {(searchSubView === 'report' || searchSubView === 'filings') && (
                    <div className="space-y-6">
                      {/* GENERATED COMPLETE REPORT SECTION (AT TOP FIRST) */}
                      {searchSubView === 'report' && (
                        <div id="generated-report-section" className="scroll-mt-24">
                          {(isSearching || isGeneratingReport) && !generatedReport && (
                            <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-black/10 shadow-sm p-8 text-center space-y-2 animate-pulse">
                              <div className="text-sm font-display font-bold text-gray-900">
                                Synthesizing Complete Research Report...
                              </div>
                              <p className="text-xs text-gray-500 font-mono">
                                Reading retrieved statutory filings, MongoDB Reg 33 fundamentals & live NSE/BSE feeds
                              </p>
                            </div>
                          )}
                          {generatedReport && (
                            <InstitutionalReportView
                              report={generatedReport}
                              onBack={() => setHasSearched(false)}
                              onInspectFiling={(hash) => {
                                const item = searchResults.find((r) => r.sha256Hash === hash);
                                if (item) setInspectedItem(item);
                              }}
                              onSelectCompanyDossier={(sym) => {
                                loadDossierCompany(sym);
                                setSearchSubView('dossier');
                              }}
                            />
                          )}
                        </div>
                      )}

                      {/* RANKED STATUTORY DISCLOSURES & AUDITED FILING EVIDENCE (BELOW REPORT) */}
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <div className="flex items-center gap-2">
                            <FileCheck className="w-4 h-4 text-emerald-600" />
                            <h3 className="text-xs sm:text-sm font-bold text-gray-950 font-display">
                              Ranked Statutory Disclosures & Audited Filing Evidence
                            </h3>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-mono text-gray-400 hidden sm:inline">
                              Cryptographic Citations (SHA-256)
                            </span>
                            <button
                              type="button"
                              onClick={() => handleGenerateReportFromResults()}
                              disabled={isGeneratingReport || isSearching || searchResults.length === 0}
                              className="px-3.5 py-1.5 rounded-xl bg-[#F26522] hover:bg-[#e05a1a] disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>
                                {isGeneratingReport
                                  ? 'Generating Report...'
                                  : generatedReport
                                  ? 'Regenerate Report'
                                  : 'Generate Report'}
                              </span>
                            </button>
                          </div>
                        </div>

                        {/* Ranked Evidence Results Stream */}
                        <div className="space-y-4">
                          {searchResults.map((item) => {
                            const isBookmarked = savedResearch.some((s) => s.sha256Hash === item.sha256Hash);
                            const isWatched = watchlist.some((w) => w.symbol === item.companySymbol);

                            return (
                              <div
                                key={item.docId}
                                className="p-5 sm:p-6 rounded-2xl bg-white/90 backdrop-blur-md border border-black/5 hover:border-orange-300 hover:shadow-[0_6px_24px_rgba(242,101,34,0.08)] transition-all space-y-3.5"
                              >
                                {/* Result Title & Metadata */}
                                <div className="flex items-start justify-between gap-4">
                                  <div>
                                    <div className="flex items-center gap-2 text-xs mb-1">
                                      <span className="font-display font-bold text-gray-950 text-sm">
                                        {item.companyName}
                                      </span>
                                      <span className="px-2.5 py-0.5 rounded-full bg-orange-50 text-[#F26522] border border-orange-200/80 font-mono text-[10px] font-bold">
                                        {item.fiscalYear}
                                      </span>
                                      <span className="text-[10px] text-gray-400 font-mono">
                                        {item.publicationDate}
                                      </span>
                                    </div>
                                    <h3 className="text-sm font-semibold text-gray-900 leading-tight">
                                      {highlightKeywords(item.sectionTitle, searchQuery, item.bm25Metrics?.matchingTerms)}
                                    </h3>
                                    <div className="text-[11px] text-gray-500 font-medium mt-0.5">
                                      {item.filingTitle} (Section #{item.sectionNumber})
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
                                    <span className="font-mono text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-lg">
                                      Relevance: {item.score.toFixed(2)}
                                    </span>
                                    <button
                                      onClick={() => handleToggleSaveResearch(item)}
                                      className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                        isBookmarked
                                          ? 'bg-orange-50 border-orange-200 text-[#F26522]'
                                          : 'border-black/5 text-gray-400 hover:text-gray-900 hover:bg-black/5'
                                      }`}
                                      title={isBookmarked ? 'Remove bookmark' : 'Bookmark finding'}
                                    >
                                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-[#F26522]' : ''}`} />
                                    </button>
                                  </div>
                                </div>

                                {/* Extracted Excerpt with Matched Term Highlights */}
                                <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 text-xs text-gray-800 leading-relaxed font-normal">
                                  "{highlightKeywords(item.snippet, searchQuery, item.bm25Metrics?.matchingTerms)}"
                                </div>

                                {/* Footer Actions */}
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/5 text-xs">
                                  <span className="font-mono text-[10px] text-gray-400 flex items-center gap-1">
                                    <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                                    SHA-256: {item.sha256Hash.substring(0, 16)}...
                                  </span>

                                  <div className="flex items-center gap-4">
                                    <button
                                      onClick={() => handleToggleWatchlist(item.companySymbol, item.companyName, 'Indian Corporate')}
                                      className="text-xs text-gray-500 hover:text-gray-950 flex items-center gap-1 font-medium transition-colors cursor-pointer"
                                    >
                                      <Star className={`w-3.5 h-3.5 ${isWatched ? 'text-[#F26522] fill-[#F26522]' : 'text-gray-400'}`} />
                                      {isWatched ? 'Watching' : 'Watch Company'}
                                    </button>
                                    <button
                                      onClick={() => setInspectedItem(item)}
                                      className="text-xs font-semibold text-[#F26522] hover:text-[#e05a1a] flex items-center gap-1 group transition-colors cursor-pointer"
                                    >
                                      <span>Inspect Full Evidence</span>
                                      <span className="transition-transform group-hover:translate-x-0.5">→</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: WATCHLIST MANAGER */}
          {activeTab === 'watchlist' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-950 font-display tracking-tight">
                    Corporate Watchlist
                  </h2>
                  <p className="text-xs text-gray-500 mt-1">
                    Track disclosures and filing updates for monitored Indian listed companies.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-white/90 backdrop-blur-md border border-black/5 overflow-hidden divide-y divide-black/5 shadow-2xs">
                {watchlist.length > 0 ? (
                  watchlist.map((item) => (
                    <div
                      key={item.symbol}
                      className="p-5 flex items-center justify-between hover:bg-orange-50/30 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-gray-900">{item.name}</h4>
                          <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#F26522] border border-orange-200/80">
                            {item.symbol}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 font-medium">
                          Sector: {item.sector} &middot; Added on {item.addedAt} &middot; Latest Period: {item.latestPeriod}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setSelectedCompany(item.symbol);
                            handlePresetClick(`${item.name} quarterly financial results and margins`);
                          }}
                          className="px-4 py-1.5 rounded-xl bg-[#F26522] hover:bg-[#e05a1a] text-white text-xs font-semibold transition-all shadow-xs active:scale-95 cursor-pointer"
                        >
                          Research
                        </button>
                        <button
                          onClick={() => handleToggleWatchlist(item.symbol, item.name, item.sector)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50 cursor-pointer"
                          title="Remove from watchlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center text-xs text-gray-400">
                    No companies in watchlist. Search or browse companies to track disclosures.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SAVED RESEARCH & BOOKMARKS */}
          {activeTab === 'saved' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-950 font-display tracking-tight">
                  Saved Research &amp; Bookmarks
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Revisit bookmarked findings and preserved evidence excerpts.
                </p>
              </div>

              <div className="space-y-4">
                {savedResearch.length > 0 ? (
                  savedResearch.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 sm:p-6 rounded-2xl bg-white/90 backdrop-blur-md border border-black/5 hover:border-orange-300 hover:shadow-[0_4px_20px_rgba(242,101,34,0.06)] transition-all space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-mono text-[#F26522] uppercase font-bold tracking-wider">
                            SAVED INVESTIGATION
                          </span>
                          <h4 className="text-sm font-bold text-gray-950 mt-0.5">{item.title}</h4>
                          <div className="text-xs text-gray-500 font-medium">Query: "{item.query}" &middot; Saved {item.savedAt}</div>
                        </div>

                        <button
                          onClick={() => {
                            const updated = savedResearch.filter((s) => s.id !== item.id);
                            setSavedResearch(updated);
                            saveSavedResearch(updated);
                          }}
                          className="p-1.5 text-gray-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50 cursor-pointer"
                          title="Remove saved item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/70 text-xs text-gray-800 leading-relaxed font-normal">
                        "{item.snippet}"
                      </p>

                      <div className="flex items-center justify-between text-xs text-gray-500 font-mono text-[10px]">
                        <span>SHA-256: {item.sha256Hash}</span>
                        <button
                          onClick={() => handlePresetClick(item.query)}
                          className="text-[#F26522] font-sans font-semibold hover:underline cursor-pointer"
                        >
                          Reopen Search &rarr;
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center bg-white/90 backdrop-blur-md rounded-2xl border border-black/5 text-xs text-gray-400">
                    No saved research findings yet. Click the bookmark icon on any research finding to save it here.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: COMPANIES BROWSER */}
          {activeTab === 'companies' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-950 font-display tracking-tight">
                  Indexed Companies
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Corporate entities currently indexed in the FinTrace PostgreSQL database.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {companies.map((comp) => (
                  <div
                    key={comp.symbol}
                    className="p-6 rounded-2xl bg-white/90 backdrop-blur-md border border-black/5 hover:border-orange-300 hover:shadow-[0_4px_20px_rgba(242,101,34,0.06)] space-y-3 transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-orange-50 text-[#F26522] border border-orange-200/80 font-bold">
                          {comp.symbol}
                        </span>
                        <h3 className="text-base font-bold text-gray-950 mt-2 font-display">
                          {comp.name}
                        </h3>
                      </div>
                      <button
                        onClick={() => handleToggleWatchlist(comp.symbol, comp.name, comp.sector)}
                        className="p-1.5 text-gray-400 hover:text-[#F26522] cursor-pointer"
                      >
                        <Star className={`w-4 h-4 ${watchlist.some((w) => w.symbol === comp.symbol) ? 'text-[#F26522] fill-[#F26522]' : ''}`} />
                      </button>
                    </div>

                    <div className="text-xs text-gray-500 space-y-1 font-mono text-[11px]">
                      <div>CIN: {comp.cin || 'L28920MH1945PLC004520'}</div>
                      <div>Sector: {comp.sector} &middot; {comp.industry}</div>
                      <div>ISIN: {comp.isin || 'INE155A01022'}</div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedCompany(comp.symbol);
                        handlePresetClick(`${comp.name} disclosures across reporting periods`);
                      }}
                      className="w-full mt-2 py-2.5 rounded-xl bg-orange-50/80 hover:bg-orange-100/90 text-xs font-semibold text-[#F26522] border border-orange-200/60 transition-all cursor-pointer"
                    >
                      Inspect Corporate Disclosures &rarr;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: STATUTORY DOCUMENTS EXPLORER */}
          {activeTab === 'documents' && (
            <div className="max-w-4xl mx-auto w-full space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-950 font-display tracking-tight">
                  Statutory Filings Repository
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Full corporate disclosures and document chunks indexed with bit-for-bit SHA-256 hash integrity.
                </p>
              </div>

              <div className="space-y-3">
                {FALLBACK_RESULTS.map((doc) => (
                  <div
                    key={doc.docId}
                    className="p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-black/5 flex items-center justify-between shadow-2xs hover:border-orange-200 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-gray-900">{doc.filingTitle}</span>
                        <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[#F26522] border border-orange-200/80 font-mono text-[10px] font-bold">
                          {doc.fiscalYear}
                        </span>
                      </div>
                      <div className="text-[11px] text-gray-500 font-medium">
                        Section #{doc.sectionNumber}: {doc.sectionTitle} &middot; Pub: {doc.publicationDate}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-700 font-semibold">
                        SHA-256: {doc.sha256Hash}
                      </div>
                    </div>

                    <button
                      onClick={() => setInspectedItem(doc)}
                      className="px-3.5 py-1.5 bg-[#F26522] hover:bg-[#e05a1a] text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer active:scale-95"
                    >
                      View Excerpt
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

      {/* INSTITUTIONAL WORKSPACE FOOTER */}
      <footer className="mt-auto border-t border-black/10 bg-white/70 backdrop-blur-xl py-8 px-4 sm:px-6 z-20">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left: Brand + Engine Live Pill */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <img
              src="/media/fintrace-logo.jpg"
              alt="FinTrace Logo"
              className="h-10 w-auto object-contain mix-blend-multiply"
            />
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <span className="text-xs font-bold text-gray-950 font-display">FinTrace Terminal</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-mono font-bold border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  E1·E2·E3·E4 LIVE
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                Institutional Financial Intelligence, Temporal Disclosure Analysis & Verifiable Provenance.
              </p>
            </div>
          </div>

          {/* Center: Pillar Links */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-gray-600 font-medium">
            <button onClick={() => { setActiveTab('console'); setHasSearched(false); }} className="hover:text-[#F26522] transition-colors cursor-pointer">
              Research Desk
            </button>
            <button onClick={() => setActiveTab('market')} className="hover:text-[#F26522] transition-colors cursor-pointer">
              Market Benchmarks
            </button>
            <button onClick={() => setActiveTab('fundamentals')} className="hover:text-[#F26522] transition-colors cursor-pointer">
              Fundamentals
            </button>
            <button onClick={() => setActiveTab('charts')} className="hover:text-[#F26522] transition-colors cursor-pointer">
              TradingView Charts
            </button>
            <button onClick={() => setActiveTab('documents')} className="hover:text-[#F26522] transition-colors cursor-pointer">
              Statutory Filings
            </button>
            <button onClick={onReturnToLanding} className="hover:text-[#F26522] transition-colors cursor-pointer">
              Public Portal
            </button>
          </div>

          {/* Right: Regulatory Compliance Standards */}
          <div className="text-center md:text-right space-y-1">
            <div className="text-[11px] font-mono text-gray-400">
              BSE &middot; NSE &middot; MCA21 &middot; Ind AS Standards
            </div>
            <div className="text-xs text-gray-500">
              &copy; {new Date().getFullYear()} FinTrace. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {/* EVIDENCE INSPECTION SLIDE-OVER DRAWER */}
      <AnimatePresence>
        {inspectedItem && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInspectedItem(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-full max-w-xl bg-white/95 backdrop-blur-md border-l border-black/5 h-full shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto z-10"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-black/5 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-[#F26522] uppercase tracking-wider font-bold">
                      STATUTORY EVIDENCE INSPECTION
                    </span>
                    <h3 className="text-lg font-bold text-gray-950 font-display">
                      {inspectedItem.companyName}
                    </h3>
                  </div>
                  <button
                    onClick={() => setInspectedItem(null)}
                    className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-950 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="text-xs text-gray-500 font-medium">Document Title:</div>
                  <div className="text-xs font-semibold text-gray-900 bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                    {inspectedItem.filingTitle}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] text-gray-400 font-mono uppercase font-semibold">Reporting Period</div>
                    <div className="font-bold text-gray-900 mt-0.5">{inspectedItem.fiscalYear}</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-[10px] text-gray-400 font-mono uppercase font-semibold">Publication Date</div>
                    <div className="font-bold text-gray-900 mt-0.5">{inspectedItem.publicationDate}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-gray-500 uppercase font-semibold text-[11px]">Section #{inspectedItem.sectionNumber} Excerpt:</span>
                    <span className="text-emerald-700 flex items-center gap-1 font-mono text-[10px] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Bit-for-bit exact
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/80 text-xs leading-relaxed text-gray-900 font-normal">
                    "{highlightKeywords(inspectedItem.snippet, searchQuery, inspectedItem.bm25Metrics?.matchingTerms)}"
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-orange-50/60 border border-orange-200/70 space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 font-semibold">
                    <span>CRYPTOGRAPHIC HASH (SHA-256)</span>
                    <button
                      onClick={() => handleCopyHash(inspectedItem.sha256Hash)}
                      className="text-[#F26522] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      {copiedHash ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      {copiedHash ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="text-[11px] font-mono text-emerald-800 break-all select-all font-semibold">
                    {inspectedItem.sha256Hash}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-black/5 flex gap-3">
                <button
                  onClick={() => handleToggleSaveResearch(inspectedItem)}
                  className="flex-1 py-2.5 rounded-xl border border-black/10 hover:border-orange-300 hover:bg-orange-50 text-xs font-semibold text-gray-900 hover:text-[#F26522] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Bookmark className="w-4 h-4 text-[#F26522]" />
                  Save to Research
                </button>
                <button
                  onClick={() => setInspectedItem(null)}
                  className="px-6 py-2.5 rounded-xl bg-gray-950 hover:bg-gray-800 text-white text-xs font-semibold transition-all cursor-pointer"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* GLOBAL COMMAND PALETTE MODAL (⌘K / Quick Inquiry Trigger) */}
      <AnimatePresence>
        {commandPaletteOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCommandPaletteOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="relative w-full max-w-2xl bg-white/98 backdrop-blur-xl rounded-2xl shadow-2xl border border-black/10 overflow-hidden z-10 flex flex-col max-h-[80vh]"
            >
              {/* Search Bar Input */}
              <div className="p-4 border-b border-black/5 flex items-center gap-3">
                <Search className="w-5 h-5 text-[#F26522] shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={paletteQuery}
                  onChange={(e) => {
                    setPaletteQuery(e.target.value);
                    if (e.target.value.trim().length > 2) {
                      handlePaletteSearch(e.target.value);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handlePaletteSearch(paletteQuery);
                    }
                  }}
                  placeholder="Ask corporate disclosure query, debt covenants, margins... (e.g. TCS Q4 margins)"
                  className="w-full bg-transparent text-sm sm:text-base text-gray-950 placeholder-gray-400 focus:outline-none font-medium"
                />
                <button
                  onClick={() => setCommandPaletteOpen(false)}
                  className="px-2 py-1 rounded-md text-[11px] font-mono text-gray-400 hover:text-gray-900 bg-black/5 cursor-pointer"
                >
                  ESC
                </button>
              </div>

              {/* Company Filter Quick Pills */}
              <div className="px-4 py-2 bg-gray-50/70 border-b border-black/5 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
                <span className="text-[10px] font-mono text-gray-400 uppercase font-semibold shrink-0">Scope:</span>
                {['ALL', 'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ZOMATO', 'SUZLON', 'TRENT', 'HAL', 'TATAMOTORS'].map((sym) => (
                  <button
                    key={sym}
                    onClick={() => {
                      if (sym === 'ALL') {
                        setDockedCompanies([]);
                        setSelectedCompany('ALL');
                      } else {
                        switchCompanyScope(sym);
                      }
                      if (paletteQuery.trim()) {
                        handlePaletteSearch(paletteQuery);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                      selectedCompany === sym
                        ? 'bg-[#F26522] text-white shadow-2xs'
                        : 'bg-white text-gray-600 hover:text-gray-950 border border-black/5'
                    }`}
                  >
                    {sym === 'ALL' ? 'All Indian Equities' : sym}
                  </button>
                ))}
              </div>

              {/* Suggestions / Results Stream */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 divide-y divide-black/5">
                {/* MATCHING INDIAN EQUITIES (2,644 Universe) */}
                {matchingPaletteCompanies.length > 0 && (
                  <div className="space-y-2 pb-2">
                    <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 uppercase tracking-wider font-semibold">
                      <span>🏢 Matching Indian Equities ({matchingPaletteCompanies.length} of {companies.length ? companies.length.toLocaleString() : '2,644'})</span>
                      <span>Click to View Company Details</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {matchingPaletteCompanies.map((c) => (
                        <button
                          key={c.symbol}
                          type="button"
                          onClick={() => {
                            setCommandPaletteOpen(false);
                            setHasSearched(true);
                            switchCompanyScope(c.symbol, { subView: 'dossier' });
                          }}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 hover:bg-orange-50 border border-slate-200/60 hover:border-orange-300 text-left transition-all cursor-pointer group"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-black/5 group-hover:bg-orange-500 group-hover:text-white transition-colors text-gray-900">
                                {c.symbol}
                              </span>
                              <span className="text-xs font-semibold text-gray-900 truncate">
                                {c.name}
                              </span>
                            </div>
                            <div className="text-[10px] text-gray-400 font-medium truncate mt-0.5">
                              {c.sector} · {c.industry}
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-[#F26522] opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            Details &rarr;
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {isPaletteSearching ? (
                  <div className="py-8 text-center text-xs text-gray-400 flex items-center justify-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#F26522] animate-ping" />
                    Searching BM25 Inverted Index &amp; Ind AS statutory chunks...
                  </div>
                ) : paletteResults.length > 0 ? (
                  <div className="space-y-2.5">
                    <div className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-semibold">
                      Ranked Corporate Evidence ({paletteResults.length})
                    </div>
                    {paletteResults.map((item) => (
                      <div
                        key={item.docId}
                        onClick={() => {
                          setInspectedItem(item);
                          setCommandPaletteOpen(false);
                        }}
                        className="p-3.5 rounded-xl bg-slate-50/80 hover:bg-orange-50/80 border border-slate-200/60 hover:border-orange-300 transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between text-xs mb-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-950 group-hover:text-[#F26522] transition-colors">{item.companyName}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-orange-100 text-[#F26522]">{item.fiscalYear}</span>
                          </div>
                          <span className="font-mono text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">BM25 {item.score.toFixed(2)}</span>
                        </div>
                        <div className="text-xs font-semibold text-gray-800 line-clamp-1">{item.sectionTitle}</div>
                        <div className="text-[11px] text-gray-500 line-clamp-2 mt-1 italic">"{item.snippet}"</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4 py-2">
                    <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-semibold block">
                      Quick Inquiry Presets
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        'Compare operating margins across reporting periods',
                        'Find changes in outstanding debt',
                        'Investigate revenue growth across quarters',
                        'Locate management commentary about operating expenses',
                      ].map((preset) => (
                        <button
                          key={preset}
                          onClick={() => {
                            setPaletteQuery(preset);
                            handlePaletteSearch(preset);
                          }}
                          className="p-3 rounded-xl bg-slate-50 hover:bg-orange-50/80 border border-slate-200/60 hover:border-orange-200 text-left text-xs font-medium text-gray-800 hover:text-[#F26522] transition-all cursor-pointer"
                        >
                          {preset} &rarr;
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-4 py-2.5 bg-gray-50/90 border-t border-black/5 flex items-center justify-between text-[11px] text-gray-400 font-mono">
                <span>Tip: Press <kbd className="bg-white border px-1 rounded shadow-2xs">ESC</kbd> to exit</span>
                <button
                  onClick={() => {
                    setCommandPaletteOpen(false);
                    setActiveTab('console');
                    if (paletteQuery) {
                      setSearchQuery(paletteQuery);
                      handleRunSearch(paletteQuery);
                    }
                  }}
                  className="text-[#F26522] font-semibold hover:underline cursor-pointer"
                >
                  Open in Dedicated Console &rarr;
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* WATCHLIST SLIDE-OVER DRAWER */}
      <AnimatePresence>
        {watchlistDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setWatchlistDrawerOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-full max-w-md bg-white/98 backdrop-blur-xl border-l border-black/10 h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto z-10"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-black/5 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500">
                      <Star className="w-4 h-4 fill-amber-500" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-950 font-display">
                        Monitored Watchlist
                      </h3>
                      <p className="text-[11px] text-gray-500 font-medium">
                        {watchlist.length} Indian listed securities tracked
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setWatchlistDrawerOpen(false)}
                    className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-950 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {watchlist.length > 0 ? (
                    watchlist.map((item) => (
                      <div
                        key={item.symbol}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-orange-300 transition-all space-y-2 group"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-gray-950">{item.name}</span>
                              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-[#F26522]">
                                {item.symbol}
                              </span>
                            </div>
                            <div className="text-[11px] text-gray-500 font-medium mt-0.5">
                              {item.sector} &middot; Added {item.addedAt}
                            </div>
                          </div>
                          <button
                            onClick={() => handleToggleWatchlist(item.symbol, item.name, item.sector)}
                            className="p-1 text-gray-400 hover:text-rose-600 transition-colors"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="pt-2 border-t border-black/5 flex items-center justify-between text-xs">
                          <span className="text-[10px] font-mono text-emerald-700 font-semibold">
                            Period: {item.latestPeriod}
                          </span>
                          <button
                            onClick={() => {
                              setWatchlistDrawerOpen(false);
                              setActiveTab('console');
                              switchCompanyScope(item.symbol, {
                                subView: 'report',
                                queryOverride: `${item.name} quarterly financial results and margins`,
                              });
                            }}
                            className="text-xs font-semibold text-[#F26522] hover:underline cursor-pointer flex items-center gap-1"
                          >
                            <span>Inspect &rarr;</span>
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-xs text-gray-400">
                      No companies in watchlist. Star any company in research or fundamentals to monitor here.
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-black/5">
                <button
                  onClick={() => setWatchlistDrawerOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-gray-950 hover:bg-gray-800 text-white text-xs font-semibold transition-all cursor-pointer"
                >
                  Close Watchlist
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* SAVED RESEARCH SLIDE-OVER DRAWER */}
      <AnimatePresence>
        {savedDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSavedDrawerOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-full max-w-md bg-white/98 backdrop-blur-xl border-l border-black/10 h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto z-10"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-black/5 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-orange-50 border border-orange-200 flex items-center justify-center text-[#F26522]">
                      <Bookmark className="w-4 h-4 fill-[#F26522]" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-950 font-display">
                        Saved Findings
                      </h3>
                      <p className="text-[11px] text-gray-500 font-medium">
                        {savedResearch.length} bookmarked statutory excerpts
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSavedDrawerOpen(false)}
                    className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-950 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {savedResearch.length > 0 ? (
                    savedResearch.map((item) => (
                      <div
                        key={item.id}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-orange-300 transition-all space-y-2 group"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-[9px] font-mono font-bold text-[#F26522] uppercase">
                              SAVED CITATION
                            </span>
                            <h4 className="text-xs font-bold text-gray-950 mt-0.5">{item.title}</h4>
                            <div className="text-[10px] text-gray-400 font-mono">Saved on {item.savedAt}</div>
                          </div>
                          <button
                            onClick={() => {
                              const updated = savedResearch.filter((s) => s.id !== item.id);
                              setSavedResearch(updated);
                              saveSavedResearch(updated);
                            }}
                            className="p-1 text-gray-400 hover:text-rose-600 transition-colors"
                            title="Remove"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-700 leading-relaxed line-clamp-3 bg-white p-2.5 rounded-lg border border-black/5 italic">
                          "{item.snippet}"
                        </p>
                        <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-gray-400">
                          <span>SHA-256: {item.sha256Hash.slice(0, 12)}...</span>
                          <button
                            onClick={() => {
                              setSavedDrawerOpen(false);
                              setActiveTab('console');
                              handlePresetClick(item.query);
                            }}
                            className="text-[#F26522] font-sans font-semibold hover:underline cursor-pointer"
                          >
                            Reopen Search &rarr;
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-xs text-gray-400">
                      No saved research yet. Bookmark findings in search results to preserve citations here.
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-black/5">
                <button
                  onClick={() => setSavedDrawerOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-gray-950 hover:bg-gray-800 text-white text-xs font-semibold transition-all cursor-pointer"
                >
                  Close Saved Findings
                </button>
              </div>
            </motion.div>
          </div>
        )}

      </AnimatePresence>
    </div>
  );
};
