export interface PostingEntry {
  docId: number;
  termFrequency: number;
  positions: number[];
}

/**
 * Sorted Posting List data structure.
 * Maintains postings ordered by docId ascending for efficient two-pointer intersection.
 */
export class PostingList {
  private postings: PostingEntry[] = [];
  private docMap: Map<number, PostingEntry> = new Map();

  public addOccurrence(docId: number, position: number): void {
    let entry = this.docMap.get(docId);
    if (!entry) {
      entry = { docId, termFrequency: 0, positions: [] };
      this.postings.push(entry);
      // Maintain strictly ascending order by docId
      this.postings.sort((a, b) => a.docId - b.docId);
      this.docMap.set(docId, entry);
    }
    entry.termFrequency += 1;
    entry.positions.push(position);
  }

  public getPostings(): readonly PostingEntry[] {
    return this.postings;
  }

  public getDocFrequency(): number {
    return this.postings.length;
  }

  public getEntry(docId: number): PostingEntry | undefined {
    return this.docMap.get(docId);
  }

  /**
   * Two-pointer intersection of two sorted posting lists.
   * Runs in O(|listA| + |listB|) time complexity.
   */
  public static intersect(listA: PostingList, listB: PostingList): number[] {
    return PostingList.intersectWithTrace(listA, listB).matchedIds;
  }

  /**
   * Two-pointer intersection with step-by-step comparison trace for DSA visualization.
   */
  public static intersectWithTrace(
    listA: PostingList,
    listB: PostingList,
    maxSteps = 20
  ): { matchedIds: number[]; comparisons: number; steps: string[] } {
    const pA = listA.getPostings().map(p => p.docId);
    const pB = listB.getPostings().map(p => p.docId);
    return PostingList.intersectArraysWithTrace(pA, pB, maxSteps);
  }

  public static intersectArraysWithTrace(
    docIdsA: readonly number[],
    docIdsB: readonly number[],
    maxSteps = 20
  ): { matchedIds: number[]; comparisons: number; steps: string[] } {
    const matchedIds: number[] = [];
    const steps: string[] = [];
    let comparisons = 0;
    let i = 0;
    let j = 0;

    while (i < docIdsA.length && j < docIdsB.length) {
      comparisons++;
      const a = docIdsA[i];
      const b = docIdsB[j];
      if (a === b) {
        matchedIds.push(a);
        if (steps.length < maxSteps) steps.push(`A[${i}]=#${a} == B[${j}]=#${b} → MATCH (#${a})`);
        i++;
        j++;
      } else if (a < b) {
        if (steps.length < maxSteps) steps.push(`A[${i}]=#${a} < B[${j}]=#${b} → advance i`);
        i++;
      } else {
        if (steps.length < maxSteps) steps.push(`A[${i}]=#${a} > B[${j}]=#${b} → advance j`);
        j++;
      }
    }

    return { matchedIds, comparisons, steps };
  }
}

