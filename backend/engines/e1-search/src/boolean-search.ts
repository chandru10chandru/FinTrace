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
    const result: number[] = [];
    let i = 0;
    let j = 0;

    while (i < docIdsA.length && j < docIdsB.length) {
      if (docIdsA[i] === docIdsB[j]) {
        result.push(docIdsA[i]);
        i++;
        j++;
      } else if (docIdsA[i] < docIdsB[j]) {
        result.push(docIdsA[i++]);
      } else {
        result.push(docIdsB[j++]);
      }
    }

    while (i < docIdsA.length) result.push(docIdsA[i++]);
    while (j < docIdsB.length) result.push(docIdsB[j++]);

    return result;
  }
}
