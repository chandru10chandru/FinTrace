import re
from typing import Any, Dict, List, Optional
from .indexer import DocumentMetadata, InvertedIndex
from .postings import PostingList
from .boolean_search import BooleanSearch
from .bm25 import BM25Scorer
from .top_k import TopKHeap


class SearchEngine:
    """Orchestrates tokenization, posting lookup, AND/OR two-pointer filtering, BM25, and Top-K Heap."""

    def __init__(self) -> None:
        self.index = InvertedIndex()
        self.scorer = BM25Scorer(self.index)

    def index_document(self, doc: DocumentMetadata) -> None:
        self.index.add_document(doc)

    def index_documents(self, docs: List[DocumentMetadata]) -> None:
        for doc in docs:
            self.index.add_document(doc)

    def clear(self) -> None:
        self.index.clear()

    def get_stats(self) -> Dict[str, int]:
        return {
            "totalDocuments": self.index.get_total_documents(),
            "avgDocLength": round(self.index.get_avg_doc_length()),
        }

    def search(
        self,
        raw_query: str,
        company_symbol: Optional[str] = None,
        fiscal_year: Optional[str] = None,
        k: int = 10,
        boolean_mode: Optional[str] = None,
    ) -> List[Dict[str, Any]]:
        return self.search_with_trace(raw_query, company_symbol, fiscal_year, k, boolean_mode)["results"]

    def search_with_trace(
        self,
        raw_query: str,
        company_symbol: Optional[str] = None,
        fiscal_year: Optional[str] = None,
        k: int = 10,
        boolean_mode: Optional[str] = None,
    ) -> Dict[str, Any]:
        is_binary_and = bool(re.search(r"\S+\s+AND\s+\S+", raw_query))
        is_binary_or = bool(re.search(r"\S+\s+OR\s+\S+", raw_query))
        normalized_query = re.sub(r"^\s*(?:AND|OR)\b|\b(?:AND|OR)\s*$", "", raw_query).strip()
        tokenization = InvertedIndex.tokenize_with_trace(normalized_query)
        tokens = list(dict.fromkeys(tokenization["stemmedTokens"]))
        avg_doc_length = round(self.index.get_avg_doc_length())

        if not tokens:
            return {
                "results": [],
                "dsaTrace": {
                    "tokenization": tokenization,
                    "operatorUsed": "OKAPI_BM25",
                    "termPostings": [],
                    "twoPointerTrace": {
                        "operation": "DISJUNCTIVE_UNION (BM25)",
                        "comparisons": 0,
                        "andIntersectionDocIds": [],
                        "orUnionDocIds": [],
                        "matchedDocIds": [],
                        "steps": [],
                    },
                    "bm25Params": {
                        "k1": 1.2,
                        "b": 0.75,
                        "totalDocuments": self.index.get_total_documents(),
                        "avgDocLength": avg_doc_length,
                    },
                    "topKHeapTrace": {
                        "k": k,
                        "candidatesEvaluated": 0,
                        "retainedCount": 0,
                        "evictions": 0,
                        "rootMinScore": 0,
                        "complexity": "O(N log K)",
                    },
                },
            }

        # Detect Boolean operators (binary infix AND/OR only)
        is_and = boolean_mode == "AND" or (
            boolean_mode not in ("OR", "BM25") and is_binary_and
        )
        is_or = boolean_mode == "OR" or (
            boolean_mode not in ("AND", "BM25") and is_binary_or
        )

        resolved_tokens = []
        for t in tokens:
            pl = self.index.get_posting_list(t)
            if pl and pl.get_doc_frequency() > 0:
                resolved_tokens.append(t)
            else:
                resolved_tokens.append(self.index.find_closest_term(t) or t)
        active_tokens = list(dict.fromkeys(resolved_tokens))

        term_postings = []
        for term in active_tokens:
            plist = self.index.get_posting_list(term)
            doc_ids = [p.docId for p in plist.get_postings()] if plist else []
            term_postings.append(
                {
                    "term": term,
                    "df": len(doc_ids),
                    "idf": round(self.scorer.idf(term), 4),
                    "docIds": doc_ids,
                }
            )

        and_ids: List[int] = list(term_postings[0]["docIds"]) if term_postings else []
        and_comparisons = 0
        and_steps: List[str] = []
        for i in range(1, len(term_postings)):
            res = PostingList.intersect_arrays_with_trace(and_ids, term_postings[i]["docIds"], 18)
            and_ids = res["matchedIds"]
            and_comparisons += res["comparisons"]
            if i == 1:
                and_steps = res["steps"]

        is_multi_company = bool(company_symbol and "," in company_symbol)
        if is_and and boolean_mode in (None, "AUTO") and not and_ids and (len(active_tokens) >= 3 or is_multi_company or any(tp["df"] == 0 for tp in term_postings)):
            is_and = False

        or_ids: List[int] = list(term_postings[0]["docIds"]) if term_postings else []
        or_comparisons = 0
        or_steps: List[str] = []
        for i in range(1, len(term_postings)):
            res = BooleanSearch.or_with_trace(or_ids, term_postings[i]["docIds"], 18)
            or_ids = res["matchedIds"]
            or_comparisons += res["comparisons"]
            if i == 1:
                or_steps = res["steps"]

        if is_and:
            operator_used = "BOOLEAN_AND"
            candidate_ids = and_ids
            comparisons = and_comparisons
            steps = and_steps or [f"Single term lookup → {len(and_ids)} docs"]
            operation = "INTERSECTION (AND)"
        elif is_or:
            operator_used = "BOOLEAN_OR"
            candidate_ids = or_ids
            comparisons = or_comparisons
            steps = or_steps or [f"Single term lookup → {len(or_ids)} docs"]
            operation = "UNION (OR)"
        else:
            operator_used = "OKAPI_BM25"
            candidate_ids = or_ids
            comparisons = or_comparisons
            steps = or_steps or [f"Posting lookup → {len(or_ids)} candidate docs"]
            operation = "DISJUNCTIVE_UNION (BM25)"

        heap = TopKHeap(k)
        breakdowns: Dict[int, List[Dict[str, Any]]] = {}
        candidates_evaluated = 0
        allowed_companies = (
            {s.strip().upper() for s in company_symbol.split(",") if s.strip()}
            if company_symbol and company_symbol != "ALL"
            else None
        )

        for doc_id in candidate_ids:
            doc = self.index.get_document(doc_id)
            if not doc:
                continue
            if allowed_companies and doc.companySymbol.upper() not in allowed_companies:
                continue
            if fiscal_year and fiscal_year != "ALL" and doc.fiscalYear.upper() != fiscal_year.upper():
                continue

            candidates_evaluated += 1
            detailed = self.scorer.score_detailed(doc_id, active_tokens)
            breakdowns[doc_id] = detailed["termBreakdown"]
            heap.insert(doc_id, detailed["totalScore"])

        top_ranked = heap.get_sorted_results()
        heap_stats = heap.get_stats()

        results: List[Dict[str, Any]] = []
        for item in top_ranked:
            doc = self.index.get_document(item.docId)
            if not doc:
                continue
            doc_length = self.index.get_doc_length(item.docId)
            matching_terms = [
                t
                for t in active_tokens
                if (plist := self.index.get_posting_list(t)) is not None and plist.get_entry(item.docId) is not None
            ]
            results.append(
                {
                    "docId": doc.id,
                    "companySymbol": doc.companySymbol,
                    "companyName": doc.companyName,
                    "filingTitle": doc.filingTitle,
                    "fiscalYear": doc.fiscalYear,
                    "publicationDate": doc.publicationDate,
                    "sectionNumber": doc.sectionNumber,
                    "sectionTitle": doc.sectionTitle,
                    "sha256Hash": doc.sha256Hash,
                    "score": round(item.score, 4),
                    "snippet": self._generate_snippet(doc.content, active_tokens),
                    "operatorUsed": operator_used,
                    "bm25Metrics": {
                        "docLength": doc_length,
                        "avgDocLength": avg_doc_length,
                        "k1": 1.2,
                        "b": 0.75,
                        "matchingTerms": matching_terms,
                        "termBreakdown": breakdowns.get(item.docId, []),
                    },
                }
            )

        dsa_trace = {
            "tokenization": tokenization,
            "operatorUsed": operator_used,
            "termPostings": [{**tp, "docIds": tp["docIds"][:30]} for tp in term_postings],
            "twoPointerTrace": {
                "operation": operation,
                "comparisons": comparisons,
                "andIntersectionDocIds": and_ids[:30],
                "orUnionDocIds": or_ids[:30],
                "matchedDocIds": candidate_ids[:30],
                "steps": steps,
            },
            "bm25Params": {
                "k1": 1.2,
                "b": 0.75,
                "totalDocuments": self.index.get_total_documents(),
                "avgDocLength": avg_doc_length,
            },
            "topKHeapTrace": {
                "k": k,
                "candidatesEvaluated": candidates_evaluated,
                "retainedCount": heap_stats["size"],
                "evictions": heap_stats["evictions"],
                "rootMinScore": heap_stats["rootMinScore"],
                "complexity": "O(N log K)",
            },
        }

        return {"results": results, "dsaTrace": dsa_trace}

    @staticmethod
    def _generate_snippet(content: str, tokens: List[str]) -> str:
        clean_content = re.sub(r"\s*Keywords:\s*[^\n]+$", "", content, flags=re.I).strip() or content
        lower = clean_content.lower()
        positions: List[int] = []
        for t in tokens:
            if not t:
                continue
            idx = lower.find(t)
            if idx != -1:
                positions.append(idx)

        if not positions:
            positions.append(0)
        positions.sort()

        raw_windows = []
        for pos in positions[:3]:
            start = max(0, pos - 45)
            end = min(len(clean_content), pos + 145)
            if start > 0:
                next_sp = clean_content.find(" ", start)
                if next_sp != -1 and next_sp < pos:
                    start = next_sp + 1
            if end < len(clean_content):
                last_sp = clean_content.rfind(" ", pos, end)
                if last_sp != -1 and last_sp > pos:
                    end = last_sp
            raw_windows.append([start, end])

        merged: List[List[int]] = []
        for w in raw_windows:
            if merged and w[0] <= merged[-1][1] + 16:
                merged[-1][1] = max(merged[-1][1], w[1])
            else:
                merged.append(w)

        selected = merged[:2]
        parts = [clean_content[w[0]:w[1]].strip() for w in selected]
        prefix = "..." if selected[0][0] > 0 else ""
        suffix = "..." if selected[-1][1] < len(clean_content) else ""
        return f"{prefix}{' ... '.join(parts)}{suffix}"
