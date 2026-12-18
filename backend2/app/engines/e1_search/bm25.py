import math
from typing import Any, Dict, List
from .indexer import InvertedIndex


class BM25Scorer:
    """Okapi BM25 Lexical Ranking with Robertson-Sparck Jones IDF."""

    def __init__(self, index: InvertedIndex, k1: float = 1.2, b: float = 0.75) -> None:
        self.index = index
        self.k1 = k1
        self.b = b

    def idf(self, term: str) -> float:
        n_docs = self.index.get_total_documents()
        plist = self.index.get_posting_list(term)
        df = plist.get_doc_frequency() if plist else 0
        return math.log((n_docs - df + 0.5) / (df + 0.5) + 1.0)

    def score(self, doc_id: int, query_tokens: List[str]) -> float:
        return self.score_detailed(doc_id, query_tokens)["totalScore"]

    def score_detailed(self, doc_id: int, query_tokens: List[str]) -> Dict[str, Any]:
        doc_len = self.index.get_doc_length(doc_id)
        avg_len = self.index.get_avg_doc_length()
        if avg_len == 0:
            return {"totalScore": 0.0, "termBreakdown": []}

        total_score = 0.0
        breakdown: List[Dict[str, Any]] = []

        for term in query_tokens:
            plist = self.index.get_posting_list(term)
            if not plist:
                continue
            entry = plist.get_entry(doc_id)
            if not entry:
                continue

            tf = entry.termFrequency
            df = plist.get_doc_frequency()
            term_idf = self.idf(term)

            numerator = tf * (self.k1 + 1.0)
            denominator = tf + self.k1 * (1.0 - self.b + self.b * (doc_len / avg_len))
            contribution = term_idf * (numerator / denominator)

            total_score += contribution
            breakdown.append(
                {
                    "term": term,
                    "tf": tf,
                    "df": df,
                    "idf": round(term_idf, 4),
                    "contribution": round(contribution, 4),
                }
            )

        return {"totalScore": total_score, "termBreakdown": breakdown}
