# Data Flow Pipeline

1. **Ingestion & Persistence:** Corporate filings and section excerpts are parsed, checksummed (SHA-256), and stored in PostgreSQL (`filings`, `filing_sections`).
2. **Indexing:** The E3 worker process fetches raw document sections, tokenizes and stems tokens, and updates the E1 Inverted Index and sorted Posting Lists.
3. **Retrieval & Scoring:** When a user queries from the Research Console, E1 applies BM25 scoring with term frequency saturation ($k_1$) and length normalization ($b$).
4. **Top-K Ranking:** A Min-Heap extracts the top $K$ documents in $O(N \log K)$ complexity.
5. **Presentation:** Results are returned with context snippets, metadata badges, and verifiable SHA-256 integrity hashes.
