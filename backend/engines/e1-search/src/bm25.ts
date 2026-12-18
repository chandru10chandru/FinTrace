import { InvertedIndex } from './indexer.js';

export interface BM25Config {
  k1?: number; // Term frequency saturation (default 1.2)
  b?: number;  // Document length normalization (default 0.75)
}

/**
 * Okapi BM25 Lexical Ranking Implementation.
 */
export class BM25Scorer {
  private index: InvertedIndex;
  private k1: number;
  private b: number;

  constructor(index: InvertedIndex, config: BM25Config = {}) {
    this.index = index;
    this.k1 = config.k1 ?? 1.2;
    this.b = config.b ?? 0.75;
  }

  /**
   * Robertson-Sparck Jones Inverse Document Frequency (RSJ-IDF) with smoothing.
   */
  public idf(term: string): number {
    const N = this.index.getTotalDocuments();
    const postingList = this.index.getPostingList(term);
    const n = postingList ? postingList.getDocFrequency() : 0;

    return Math.log((N - n + 0.5) / (n + 0.5) + 1.0);
  }

  /**
   * Scores a document against a set of query tokens.
   */
  public score(docId: number, queryTokens: string[]): number {
    return this.scoreDetailed(docId, queryTokens).totalScore;
  }

  /**
   * Computes BM25 score along with per-term IDF/TF breakdown for transparency.
   */
  public scoreDetailed(
    docId: number,
    queryTokens: string[]
  ): {
    totalScore: number;
    termBreakdown: Array<{ term: string; tf: number; df: number; idf: number; contribution: number }>;
  } {
    const docLen = this.index.getDocLength(docId);
    const avgLen = this.index.getAvgDocLength();
    if (avgLen === 0) return { totalScore: 0, termBreakdown: [] };

    let totalScore = 0;
    const termBreakdown: Array<{ term: string; tf: number; df: number; idf: number; contribution: number }> = [];

    for (const term of queryTokens) {
      const postingList = this.index.getPostingList(term);
      if (!postingList) continue;

      const entry = postingList.getEntry(docId);
      if (!entry) continue;

      const tf = entry.termFrequency;
      const df = postingList.getDocFrequency();
      const termIdf = this.idf(term);

      const numerator = tf * (this.k1 + 1);
      const denominator = tf + this.k1 * (1 - this.b + this.b * (docLen / avgLen));
      const contribution = termIdf * (numerator / denominator);

      totalScore += contribution;
      termBreakdown.push({
        term,
        tf,
        df,
        idf: Number(termIdf.toFixed(4)),
        contribution: Number(contribution.toFixed(4)),
      });
    }

    return { totalScore, termBreakdown };
  }
}

