import { InvertedIndex, DocumentMetadata } from './indexer.js';
import { BM25Scorer } from './bm25.js';
import { PostingList } from './postings.js';
import { TopKHeap } from './top-k.js';

export interface SearchOptions {
  companySymbol?: string;
  fiscalYear?: string;
  k?: number;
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
   */
  public search(rawQuery: string, options: SearchOptions = {}): SearchResult[] {
    const k = options.k ?? 10;
    const tokens = InvertedIndex.tokenize(rawQuery);
    if (tokens.length === 0) return [];

    // Check if query is explicitly an AND query (contains " AND ")
    const isExplicitAnd = /\bAND\b/i.test(rawQuery);

    let candidateIds: number[];

    if (isExplicitAnd && tokens.length > 1) {
      // Use sorted posting list intersection
      let currentList = this.index.getPostingList(tokens[0]);
      if (!currentList) return [];

      let runningDocIds = currentList.getPostings().map(p => p.docId);

      for (let i = 1; i < tokens.length; i++) {
        const nextList = this.index.getPostingList(tokens[i]);
        if (!nextList) {
          runningDocIds = [];
          break;
        }
        runningDocIds = PostingList.intersect(currentList, nextList);
        // Create synthetic posting list for next intersection
        const temp = new PostingList();
        runningDocIds.forEach(id => temp.addOccurrence(id, 0));
        currentList = temp;
      }
      candidateIds = runningDocIds;
    } else {
      // Gather documents containing at least one query term
      const candidateSet = new Set<number>();
      for (const token of tokens) {
        const list = this.index.getPostingList(token);
        if (list) {
          for (const posting of list.getPostings()) {
            candidateSet.add(posting.docId);
          }
        }
      }
      candidateIds = Array.from(candidateSet);
    }

    const heap = new TopKHeap(k);

    for (const docId of candidateIds) {
      const doc = this.index.getDocument(docId);
      if (!doc) continue;

      // Metadata filters: Company and Period
      if (options.companySymbol && doc.companySymbol.toUpperCase() !== options.companySymbol.toUpperCase()) {
        continue;
      }
      if (options.fiscalYear && doc.fiscalYear.toUpperCase() !== options.fiscalYear.toUpperCase()) {
        continue;
      }

      const score = this.scorer.score(docId, tokens);
      heap.insert(docId, score);
    }

    const topRanked = heap.getSortedResults();

    return topRanked.map(({ docId, score }) => {
      const doc = this.index.getDocument(docId)!;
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
        snippet: this.generateSnippet(doc.content, tokens),
      };
    });
  }

  private generateSnippet(content: string, tokens: string[]): string {
    const lower = content.toLowerCase();
    let bestPos = 0;

    for (const t of tokens) {
      const idx = lower.indexOf(t);
      if (idx !== -1) {
        bestPos = idx;
        break;
      }
    }

    const start = Math.max(0, bestPos - 40);
    const end = Math.min(content.length, bestPos + 180);
    let snippet = content.slice(start, end);
    if (start > 0) snippet = '...' + snippet;
    if (end < content.length) snippet = snippet + '...';

    return snippet;
  }
}

export * from './indexer.js';
export * from './postings.js';
export * from './boolean-search.js';
export * from './bm25.js';
export * from './top-k.js';

