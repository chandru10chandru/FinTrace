from typing import Dict, List
from .postings import PostingList


class BooleanSearch:
    """Two-pointer Boolean Intersection (AND) and Union (OR) on sorted posting lists."""

    @staticmethod
    def and_op(list_a: PostingList, list_b: PostingList) -> List[int]:
        return PostingList.intersect(list_a, list_b)

    @staticmethod
    def or_op(doc_ids_a: List[int], doc_ids_b: List[int]) -> List[int]:
        return BooleanSearch.or_with_trace(doc_ids_a, doc_ids_b, 0)["matchedIds"]

    @staticmethod
    def or_with_trace(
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
                    steps.append(f"A[{i}]=#{a} == B[{j}]=#{b} → TAKE #{a} (dedup)")
                i += 1
                j += 1
            elif a < b:
                matched_ids.append(a)
                if len(steps) < max_steps:
                    steps.append(f"A[{i}]=#{a} < B[{j}]=#{b} → TAKE #{a}, advance i")
                i += 1
            else:
                matched_ids.append(b)
                if len(steps) < max_steps:
                    steps.append(f"A[{i}]=#{a} > B[{j}]=#{b} → TAKE #{b}, advance j")
                j += 1

        while i < len(doc_ids_a):
            a = doc_ids_a[i]
            matched_ids.append(a)
            if len(steps) < max_steps:
                steps.append(f"Tail A → TAKE #{a}")
            i += 1

        while j < len(doc_ids_b):
            b = doc_ids_b[j]
            matched_ids.append(b)
            if len(steps) < max_steps:
                steps.append(f"Tail B → TAKE #{b}")
            j += 1

        return {
            "matchedIds": matched_ids,
            "comparisons": comparisons,
            "steps": steps,
        }
