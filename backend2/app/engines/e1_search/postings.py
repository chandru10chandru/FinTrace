from dataclasses import dataclass, field
from typing import Dict, List


@dataclass
class PostingEntry:
    docId: int
    termFrequency: int = 0
    positions: List[int] = field(default_factory=list)


class PostingList:
    """Sorted Posting List maintaining ascending docId order for O(M + N) two-pointer merges."""

    def __init__(self) -> None:
        self._postings: List[PostingEntry] = []
        self._doc_map: Dict[int, PostingEntry] = {}

    def add_occurrence(self, doc_id: int, position: int) -> None:
        entry = self._doc_map.get(doc_id)
        if entry is None:
            entry = PostingEntry(docId=doc_id, termFrequency=0, positions=[])
            self._postings.append(entry)
            self._postings.sort(key=lambda p: p.docId)
            self._doc_map[doc_id] = entry
        entry.termFrequency += 1
        entry.positions.append(position)

    def get_postings(self) -> List[PostingEntry]:
        return self._postings

    def get_doc_frequency(self) -> int:
        return len(self._postings)

    def get_entry(self, doc_id: int) -> PostingEntry | None:
        return self._doc_map.get(doc_id)

    @staticmethod
    def intersect(list_a: "PostingList", list_b: "PostingList") -> List[int]:
        return PostingList.intersect_with_trace(list_a, list_b)["matchedIds"]

    @staticmethod
    def intersect_with_trace(
        list_a: "PostingList", list_b: "PostingList", max_steps: int = 20
    ) -> Dict[str, object]:
        ids_a = [p.docId for p in list_a.get_postings()]
        ids_b = [p.docId for p in list_b.get_postings()]
        return PostingList.intersect_arrays_with_trace(ids_a, ids_b, max_steps)

    @staticmethod
    def intersect_arrays_with_trace(
        doc_ids_a: List[int], doc_ids_b: List[int], max_steps: int = 20
    ) -> Dict[str, object]:
        matched_ids: List[int] = []
        steps: List[str] = []
        comparisons = 0
        i, j = 0, 0

        while i < len(doc_ids_a) and j < len(doc_ids_b):
            comparisons += 1
            a, b = doc_ids_a[i], doc_ids_b[j]
            if a == b:
                matched_ids.append(a)
                if len(steps) < max_steps:
                    steps.append(f"A[{i}]=#{a} == B[{j}]=#{b} → MATCH (#{a})")
                i += 1
                j += 1
            elif a < b:
                if len(steps) < max_steps:
                    steps.append(f"A[{i}]=#{a} < B[{j}]=#{b} → advance i")
                i += 1
            else:
                if len(steps) < max_steps:
                    steps.append(f"A[{i}]=#{a} > B[{j}]=#{b} → advance j")
                j += 1

        return {
            "matchedIds": matched_ids,
            "comparisons": comparisons,
            "steps": steps,
        }
