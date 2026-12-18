import { PostingList } from './postings.js';

export class BooleanSearch {
  /**
   * Two-pointer intersection of two posting lists (Boolean AND).
   */
  public static and(listA: PostingList, listB: PostingList): number[] {
    return PostingList.intersect(listA, listB);
  }

  /**
   * Two-pointer union of two sorted document ID arrays (Boolean OR).
   */
  public static or(docIdsA: number[], docIdsB: number[]): number[] {
    return BooleanSearch.orWithTrace(docIdsA, docIdsB, 0).matchedIds;
  }

  public static orWithTrace(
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
        if (steps.length < maxSteps) steps.push(`A[${i}]=#${a} == B[${j}]=#${b} → TAKE #${a} (dedup)`);
        i++;
        j++;
      } else if (a < b) {
        matchedIds.push(a);
        if (steps.length < maxSteps) steps.push(`A[${i}]=#${a} < B[${j}]=#${b} → TAKE #${a}, advance i`);
        i++;
      } else {
        matchedIds.push(b);
        if (steps.length < maxSteps) steps.push(`A[${i}]=#${a} > B[${j}]=#${b} → TAKE #${b}, advance j`);
        j++;
      }
    }

    while (i < docIdsA.length) {
      const a = docIdsA[i++];
      matchedIds.push(a);
      if (steps.length < maxSteps) steps.push(`Tail A → TAKE #${a}`);
    }
    while (j < docIdsB.length) {
      const b = docIdsB[j++];
      matchedIds.push(b);
      if (steps.length < maxSteps) steps.push(`Tail B → TAKE #${b}`);
    }

    return { matchedIds, comparisons, steps };
  }
}
