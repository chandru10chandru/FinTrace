# FinTrace — System Architecture Overview

FinTrace is a financial intelligence research engine designed for Indian listed equities.

## System Layers

1. **E1: Search Engine (DSA)**
   - Inverted Index & Sorted Posting Lists
   - Okapi BM25 Lexical Ranking
   - Min-Heap Top-K Retrieval ($O(N \log K)$)
   - Boolean AND two-pointer intersection

2. **E2: Data Engine (DBMS)**
   - PostgreSQL 16 persistence
   - Relational 3NF schemas
   - Parameterized queries with `pg.Pool`
   - Company, filing, and section repositories

3. **E3: Process Engine (OS)**
   - Node.js `child_process.fork()` isolation
   - Structured IPC communication
   - Task queue and scheduling
   - Worker lifecycle supervision and error recovery

4. **E4: Web Application (Web Technology)**
   - `apps/api`: Express.js REST API layer
   - `apps/web`: React + Vite + Tailwind CSS Research Console
