import re
from dataclasses import dataclass
from typing import Dict, List, Optional
from .postings import PostingList


@dataclass
class DocumentMetadata:
    id: int
    companySymbol: str
    companyName: str
    filingTitle: str
    fiscalYear: str
    publicationDate: str
    sectionNumber: int
    sectionTitle: str
    content: str
    sha256Hash: str


class InvertedIndex:
    """In-memory Inverted Index mapping normalized tokens to sorted PostingLists."""

    STOPWORDS = {
        "a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are",
        "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but",
        "by", "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for", "from",
        "further", "had", "has", "have", "having", "he", "her", "here", "hers", "him", "his", "how",
        "i", "if", "in", "into", "is", "it", "its", "itself", "me", "more", "most", "my", "myself",
        "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "our", "ours", "out",
        "over", "own", "same", "she", "should", "so", "some", "such", "than", "that", "the", "their",
        "theirs", "them", "then", "there", "these", "they", "this", "those", "through", "to", "too",
        "under", "until", "up", "very", "was", "we", "were", "what", "when", "where", "which", "while",
        "who", "whom", "why", "with", "would", "having", "huge", "big", "small", "very", "much", "give", "show", "tell",
    }

    def __init__(self) -> None:
        self._index: Dict[str, PostingList] = {}
        self._documents: Dict[int, DocumentMetadata] = {}
        self._doc_lengths: Dict[int, int] = {}
        self._avg_doc_length: float = 0.0

    @staticmethod
    def stem(word: str) -> str:
        if len(word) <= 3:
            return word
        if word == "infosys":
            return "infosys"
        if word.endswith("ies") and len(word) > 4:
            return word[:-3] + "y"
        if word.endswith("ves"):
            return word[:-1]
        if word.endswith(("ses", "xes", "zes", "ches", "shes")):
            return word[:-2]
        if word.endswith("s") and not word.endswith(("ss", "us", "is")):
            return word[:-1]
        return word

    @classmethod
    def tokenize(cls, text: str) -> List[str]:
        return cls.tokenize_with_trace(text)["stemmedTokens"]

    @classmethod
    def tokenize_with_trace(cls, text: str) -> Dict[str, List[str]]:
        cleaned = re.sub(r"[^a-z0-9\s]", " ", text.lower())
        raw_words = [w for w in cleaned.split() if len(w) > 0]
        stopwords_removed: List[str] = []
        stemmed_tokens: List[str] = []

        for w in raw_words:
            if len(w) <= 1 or w in cls.STOPWORDS:
                stopwords_removed.append(w)
            else:
                stemmed_tokens.append(cls.stem(w))

        return {
            "rawWords": raw_words,
            "stopwordsRemoved": stopwords_removed,
            "stemmedTokens": stemmed_tokens,
        }

    def add_document(self, doc: DocumentMetadata) -> None:
        self._documents[doc.id] = doc
        tokens = self.tokenize(doc.content)
        self._doc_lengths[doc.id] = len(tokens)

        for pos, token in enumerate(tokens):
            plist = self._index.get(token)
            if plist is None:
                plist = PostingList()
                self._index[token] = plist
            plist.add_occurrence(doc.id, pos)

        self._recalculate_stats()

    def clear(self) -> None:
        self._index.clear()
        self._documents.clear()
        self._doc_lengths.clear()
        self._avg_doc_length = 0.0

    def get_posting_list(self, token: str) -> Optional[PostingList]:
        return self._index.get(token.lower())

    def get_document(self, doc_id: int) -> Optional[DocumentMetadata]:
        return self._documents.get(doc_id)

    def get_total_documents(self) -> int:
        return len(self._documents)

    def get_avg_doc_length(self) -> float:
        return self._avg_doc_length

    def get_doc_length(self, doc_id: int) -> int:
        return self._doc_lengths.get(doc_id, 0)

    def find_closest_term(self, token: str) -> Optional[str]:
        if len(token) < 4:
            return None
        best: Optional[str] = None
        best_dist = 3
        best_df = -1
        for vocab_word, plist in self._index.items():
            if abs(len(vocab_word) - len(token)) > 2:
                continue
            dist = self._edit_distance(token, vocab_word)
            df = plist.get_doc_frequency()
            if dist < best_dist or (dist == best_dist and best_dist < 3 and df > best_df):
                best_dist = dist
                best = vocab_word
                best_df = df
        return best

    @staticmethod
    def _edit_distance(a: str, b: str) -> int:
        dp = list(range(len(b) + 1))
        for i in range(1, len(a) + 1):
            prev = dp[0]
            dp[0] = i
            for j in range(1, len(b) + 1):
                tmp = dp[j]
                dp[j] = prev if a[i - 1] == b[j - 1] else 1 + min(prev, dp[j], dp[j - 1])
                prev = tmp
        return dp[-1]

    def _recalculate_stats(self) -> None:
        if not self._doc_lengths:
            self._avg_doc_length = 0.0
            return
        self._avg_doc_length = sum(self._doc_lengths.values()) / len(self._doc_lengths)
