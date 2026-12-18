export interface ScoredDoc {
  docId: number;
  score: number;
}

/**
 * Min-Heap Priority Queue for Top-K retrieval.
 * Keeps at most K highest-scoring documents in memory, running in O(N log K) time.
 */
export class TopKHeap {
  private heap: ScoredDoc[] = [];
  private k: number;
  private insertions = 0;
  private evictions = 0;

  constructor(k: number) {
    this.k = Math.max(1, k);
  }

  public insert(docId: number, score: number): void {
    if (score <= 0) return;
    this.insertions++;

    if (this.heap.length < this.k) {
      this.heap.push({ docId, score });
      this.siftUp(this.heap.length - 1);
    } else if (score > this.heap[0].score) {
      this.heap[0] = { docId, score };
      this.evictions++;
      this.siftDown(0);
    }
  }

  public getStats(): { k: number; size: number; insertions: number; evictions: number; rootMinScore: number } {
    return {
      k: this.k,
      size: this.heap.length,
      insertions: this.insertions,
      evictions: this.evictions,
      rootMinScore: this.heap.length > 0 ? Number(this.heap[0].score.toFixed(4)) : 0,
    };
  }

  public getSortedResults(): ScoredDoc[] {
    // Return sorted descending by score
    return [...this.heap].sort((a, b) => b.score - a.score);
  }

  private siftUp(index: number): void {
    let curr = index;
    while (curr > 0) {
      const parent = Math.floor((curr - 1) / 2);
      if (this.heap[curr].score < this.heap[parent].score) {
        this.swap(curr, parent);
        curr = parent;
      } else {
        break;
      }
    }
  }

  private siftDown(index: number): void {
    let curr = index;
    const len = this.heap.length;

    while (true) {
      let smallest = curr;
      const left = 2 * curr + 1;
      const right = 2 * curr + 2;

      if (left < len && this.heap[left].score < this.heap[smallest].score) {
        smallest = left;
      }
      if (right < len && this.heap[right].score < this.heap[smallest].score) {
        smallest = right;
      }

      if (smallest !== curr) {
        this.swap(curr, smallest);
        curr = smallest;
      } else {
        break;
      }
    }
  }

  private swap(i: number, j: number): void {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }
}

