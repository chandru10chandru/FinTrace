import heapq
from dataclasses import dataclass
from typing import Dict, List, Tuple


@dataclass
class ScoredDoc:
    docId: int
    score: float


class TopKHeap:
    """Min-Heap Priority Queue for Top-K retrieval in O(N log K) time."""

    def __init__(self, k: int) -> None:
        self.k = max(1, k)
        self._heap: List[Tuple[float, int]] = []
        self.insertions = 0
        self.evictions = 0

    def insert(self, doc_id: int, score: float) -> None:
        if score <= 0:
            return
        self.insertions += 1

        if len(self._heap) < self.k:
            heapq.heappush(self._heap, (score, doc_id))
        elif score > self._heap[0][0]:
            heapq.heapreplace(self._heap, (score, doc_id))
            self.evictions += 1

    def get_sorted_results(self) -> List[ScoredDoc]:
        ordered = sorted(self._heap, key=lambda x: x[0], reverse=True)
        return [ScoredDoc(docId=doc_id, score=score) for score, doc_id in ordered]

    def get_stats(self) -> Dict[str, object]:
        return {
            "k": self.k,
            "size": len(self._heap),
            "insertions": self.insertions,
            "evictions": self.evictions,
            "rootMinScore": round(self._heap[0][0], 4) if self._heap else 0,
        }
