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
    const result: number[] = [];
    const pA = listA.getPostings();
    const pB = listB.getPostings();

    let i = 0;
    let j = 0;

    while (i < pA.length && j < pB.length) {
      if (pA[i].docId === pB[j].docId) {
        result.push(pA[i].docId);
        i++;
        j++;
      } else if (pA[i].docId < pB[j].docId) {
        i++;
      } else {
        j++;
      }
    }

    return result;
  }
}

