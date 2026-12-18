import { InvertedIndex, DocumentMetadata } from './indexer.js';
import { BM25Scorer } from './bm25.js';
import { PostingList } from './postings.js';
import { TopKHeap } from './top-k.js';
import { BooleanSearch } from './boolean-search.js';

export interface SearchOptions {
  companySymbol?: string;
  fiscalYear?: string;
  k?: number;
  booleanMode?: 'AUTO' | 'AND' | 'OR' | 'BM25';
}

export interface SearchResult {
  docId: number;
  companySymbol: string;
  companyName: string;
  filingTitle: string;
  fiscalYear: string;
  publicationDate: string;
  sectionNumber: number;
  sectionTitle: string;
  sha256Hash: string;
  score: number;
  snippet: string;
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

export class SearchEngine {
  private index: InvertedIndex;
  private scorer: BM25Scorer;

  constructor() {
    this.index = new InvertedIndex();
    this.scorer = new BM25Scorer(this.index);
  }

  public indexDocument(doc: DocumentMetadata): void {
    this.index.addDocument(doc);
  }

  public indexDocuments(docs: DocumentMetadata[]): void {
    for (const doc of docs) {
      this.index.addDocument(doc);
    }
  }

  public clear(): void {
    this.index.clear();
  }

  public getStats() {
    return {
      totalDocuments: this.index.getTotalDocuments(),
      avgDocLength: Math.round(this.index.getAvgDocLength()),
    };
  }

  /**
   * Performs BM25-ranked lexical retrieval with candidate selection and metadata filtering.
   * Supports explicit Boolean AND / OR operators and Min-Heap Top-K ranking.
   */
  public search(rawQuery: string, options: SearchOptions = {}): SearchResult[] {
    return this.searchWithTrace(rawQuery, options).results;
  }

  /**
   * Executes search and returns both ranked results and a transparent DSA execution trace
   * (tokenization, sorted posting lists, two-pointer AND/OR steps, BM25 IDF/TF, Top-K heap).
   */
  public searchWithTrace(
    rawQuery: string,
    options: SearchOptions = {}
  ): { results: SearchResult[]; dsaTrace: DsaSearchTrace } {
    const k = options.k ?? 10;
    const isBinaryAnd = /\S+\s+AND\s+\S+/.test(rawQuery);
    const isBinaryOr = /\S+\s+OR\s+\S+/.test(rawQuery);
    // Strip dangling leading/trailing AND/OR so queries like "AND zomato why having huge losses" work smoothly
    const normalizedQuery = rawQuery.replace(/^\s*(?:AND|OR)\b|\b(?:AND|OR)\s*$/g, '').trim();
    const tokenization = InvertedIndex.tokenizeWithTrace(normalizedQuery);
    const tokens = Array.from(new Set(tokenization.stemmedTokens));
    const avgDocLength = Math.round(this.index.getAvgDocLength());

    const emptyTrace = (op: 'BOOLEAN_AND' | 'BOOLEAN_OR' | 'OKAPI_BM25'): DsaSearchTrace => ({
      tokenization,
      operatorUsed: op,
      termPostings: [],
      twoPointerTrace: {
        operation: op === 'BOOLEAN_AND' ? 'INTERSECTION (AND)' : op === 'BOOLEAN_OR' ? 'UNION (OR)' : 'DISJUNCTIVE_UNION (BM25)',
        comparisons: 0,
        andIntersectionDocIds: [],
        orUnionDocIds: [],
        matchedDocIds: [],
        steps: [],
      },
      bm25Params: {
        k1: 1.2,
        b: 0.75,
        totalDocuments: this.index.getTotalDocuments(),
        avgDocLength,
      },
      topKHeapTrace: {
        k,
        candidatesEvaluated: 0,
        retainedCount: 0,
        evictions: 0,
        rootMinScore: 0,
        complexity: 'O(N log K)',
      },
    });

    if (tokens.length === 0) {
      return { results: [], dsaTrace: emptyTrace('OKAPI_BM25') };
    }

    // Detect explicit Boolean operators (binary infix AND/OR only)
    let isExplicitAnd = options.booleanMode === 'AND' || (options.booleanMode !== 'OR' && options.booleanMode !== 'BM25' && isBinaryAnd);
    const isExplicitOr = options.booleanMode === 'OR' || (options.booleanMode !== 'AND' && options.booleanMode !== 'BM25' && isBinaryOr);

    const resolvedTokens = tokens.map(term => {
      const list = this.index.getPostingList(term);
      if (list && list.getDocFrequency() > 0) return term;
      return this.index.findClosestTerm(term) || term;
    });

    const termPostings = Array.from(new Set(resolvedTokens)).map(term => {
      const list = this.index.getPostingList(term);
      const docIds = list ? list.getPostings().map(p => p.docId) : [];
      return {
        term,
        df: docIds.length,
        idf: Number(this.scorer.idf(term).toFixed(4)),
        docIds,
      };
    });

    const activeTokens = termPostings.map(tp => tp.term);

    // Compute two-pointer AND intersection trace across all tokens
    let andIds: number[] = termPostings[0]?.docIds ? [...termPostings[0].docIds] : [];
    let andComparisons = 0;
    let andSteps: string[] = [];
    for (let i = 1; i < termPostings.length; i++) {
      const stepRes = PostingList.intersectArraysWithTrace(andIds, termPostings[i].docIds, 18);
      andIds = stepRes.matchedIds;
      andComparisons += stepRes.comparisons;
      if (i === 1) andSteps = stepRes.steps;
    }

    // In AUTO mode, if strict AND intersected with disjoint or unindexed multi-word/multi-company terms yields 0, fall back to BM25
    const isMultiCompany = Boolean(options.companySymbol && options.companySymbol.includes(','));
    if (isExplicitAnd && (!options.booleanMode || options.booleanMode === 'AUTO') && andIds.length === 0 && (activeTokens.length >= 3 || isMultiCompany || termPostings.some(tp => tp.df === 0))) {
      isExplicitAnd = false;
    }

    // Compute two-pointer OR union trace across all tokens
    let orIds: number[] = termPostings[0]?.docIds ? [...termPostings[0].docIds] : [];
    let orComparisons = 0;
    let orSteps: string[] = [];
    for (let i = 1; i < termPostings.length; i++) {
      const stepRes = BooleanSearch.orWithTrace(orIds, termPostings[i].docIds, 18);
      orIds = stepRes.matchedIds;
      orComparisons += stepRes.comparisons;
      if (i === 1) orSteps = stepRes.steps;
    }

    let operatorUsed: 'BOOLEAN_AND' | 'BOOLEAN_OR' | 'OKAPI_BM25' = 'OKAPI_BM25';
    let candidateIds: number[];
    let comparisons = orComparisons;
    let steps = orSteps;
    let operation: 'INTERSECTION (AND)' | 'UNION (OR)' | 'DISJUNCTIVE_UNION (BM25)' = 'DISJUNCTIVE_UNION (BM25)';

    if (isExplicitAnd) {
      operatorUsed = 'BOOLEAN_AND';
      candidateIds = andIds;
      comparisons = andComparisons;
      steps = andSteps.length > 0 ? andSteps : [`Single term lookup → ${andIds.length} docs`];
      operation = 'INTERSECTION (AND)';
    } else if (isExplicitOr) {
      operatorUsed = 'BOOLEAN_OR';
      candidateIds = orIds;
      comparisons = orComparisons;
      steps = orSteps.length > 0 ? orSteps : [`Single term lookup → ${orIds.length} docs`];
      operation = 'UNION (OR)';
    } else {
      operatorUsed = 'OKAPI_BM25';
      candidateIds = orIds;
      comparisons = orComparisons;
      steps = orSteps.length > 0 ? orSteps : [`Posting lookup → ${orIds.length} candidate docs`];
      operation = 'DISJUNCTIVE_UNION (BM25)';
    }

    const heap = new TopKHeap(k);
    const breakdowns = new Map<number, Array<{ term: string; tf: number; df: number; idf: number; contribution: number }>>();
    let candidatesEvaluated = 0;
    const allowedCompanies =
      options.companySymbol && options.companySymbol !== 'ALL'
        ? new Set(options.companySymbol.split(',').map(s => s.trim().toUpperCase()).filter(Boolean))
        : null;

    for (const docId of candidateIds) {
      const doc = this.index.getDocument(docId);
      if (!doc) continue;

      if (allowedCompanies && !allowedCompanies.has(doc.companySymbol.toUpperCase())) {
        continue;
      }
      if (options.fiscalYear && options.fiscalYear !== 'ALL' && doc.fiscalYear.toUpperCase() !== options.fiscalYear.toUpperCase()) {
        continue;
      }

      candidatesEvaluated++;
      const detailed = this.scorer.scoreDetailed(docId, activeTokens);
      breakdowns.set(docId, detailed.termBreakdown);
      heap.insert(docId, detailed.totalScore);
    }

    const topRanked = heap.getSortedResults();
    const heapStats = heap.getStats();

    const results: SearchResult[] = topRanked.map(({ docId, score }) => {
      const doc = this.index.getDocument(docId)!;
      const docLength = this.index.getDocLength(docId);
      const matchingTerms = activeTokens.filter(t => {
        const p = this.index.getPostingList(t);
        return p && p.getEntry(docId) !== undefined;
      });

      return {
        docId: doc.id,
        companySymbol: doc.companySymbol,
        companyName: doc.companyName,
        filingTitle: doc.filingTitle,
        fiscalYear: doc.fiscalYear,
        publicationDate: doc.publicationDate,
        sectionNumber: doc.sectionNumber,
        sectionTitle: doc.sectionTitle,
        sha256Hash: doc.sha256Hash,
        score: Number(score.toFixed(4)),
        snippet: this.generateSnippet(doc.content, activeTokens),
        operatorUsed,
        bm25Metrics: {
          docLength,
          avgDocLength,
          k1: 1.2,
          b: 0.75,
          matchingTerms,
          termBreakdown: breakdowns.get(docId) || [],
        },
      };
    });

    const dsaTrace: DsaSearchTrace = {
      tokenization,
      operatorUsed,
      termPostings: termPostings.map(tp => ({
        ...tp,
        docIds: tp.docIds.slice(0, 30),
      })),
      twoPointerTrace: {
        operation,
        comparisons,
        andIntersectionDocIds: andIds.slice(0, 30),
        orUnionDocIds: orIds.slice(0, 30),
        matchedDocIds: candidateIds.slice(0, 30),
        steps,
      },
      bm25Params: {
        k1: 1.2,
        b: 0.75,
        totalDocuments: this.index.getTotalDocuments(),
        avgDocLength,
      },
      topKHeapTrace: {
        k,
        candidatesEvaluated,
        retainedCount: heapStats.size,
        evictions: heapStats.evictions,
        rootMinScore: heapStats.rootMinScore,
        complexity: 'O(N log K)',
      },
    };

    return { results, dsaTrace };
  }

  private generateSnippet(content: string, tokens: string[]): string {
    // Strip trailing synthetic "Keywords: ..." tail so excerpts show authentic statutory prose
    const cleanContent = content.replace(/\s*Keywords:\s*[^\n]+$/i, '').trim() || content;
    const lower = cleanContent.toLowerCase();
    const positions: number[] = [];

    for (const t of tokens) {
      if (!t) continue;
      const idx = lower.indexOf(t);
      if (idx !== -1) {
        positions.push(idx);
      }
    }

    if (positions.length === 0) positions.push(0);
    positions.sort((a, b) => a - b);

    // Build [start, end] windows trimmed cleanly to word boundaries and merge overlapping windows
    const rawWindows = positions.slice(0, 3).map((pos) => {
      let start = Math.max(0, pos - 45);
      let end = Math.min(cleanContent.length, pos + 145);
      if (start > 0) {
        const nextSpace = cleanContent.indexOf(' ', start);
        if (nextSpace !== -1 && nextSpace < pos) start = nextSpace + 1;
      }
      if (end < cleanContent.length) {
        const lastSpace = cleanContent.lastIndexOf(' ', end);
        if (lastSpace > pos) end = lastSpace;
      }
      return { start, end };
    });

    const merged: Array<{ start: number; end: number }> = [];
    for (const w of rawWindows) {
      const prev = merged[merged.length - 1];
      if (prev && w.start <= prev.end + 16) {
        prev.end = Math.max(prev.end, w.end);
      } else {
        merged.push({ ...w });
      }
      if (merged.length >= 2 && prev && w.start > prev.end + 16) break;
    }

    const parts = merged.slice(0, 2).map((w) => cleanContent.slice(w.start, w.end).trim());
    const prefix = merged[0].start > 0 ? '...' : '';
    const suffix = merged[Math.min(merged.length, 2) - 1].end < cleanContent.length ? '...' : '';
    return `${prefix}${parts.join(' ... ')}${suffix}`;
  }
}

export * from './indexer.js';
export * from './postings.js';
export * from './boolean-search.js';
export * from './bm25.js';
export * from './top-k.js';

