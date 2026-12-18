# CHAPTER 4 — SPRINT 1 STUDENT HANDBOOK
**Complete Solution Design & Selective Partial Implementation**  
*Combined handbook and student-entry templates | Hybrid SDLC: S2–S3 | Weeks 6–9 | Gate 2 / Review 3*

---

## 4.1 Team and Engine Register

| Field | Student entry |
| :--- | :--- |
| **Team number** | **Div: D · TEAM: 01** |
| **Theme** | **Theme 2 — Multi-process Search Engine with Persistent Index (Systems & Web Applications / Financial Technology)** |
| **Artefact** | **FinTrace — Financial Intelligence, Temporal Analysis & Evidence Graph** |
| **Guide name** | **Dr. Santosh Pattar** |
| **Department** | **Department of Computer Science and Engineering, KLE Technological University's Dr. M. S. Sheshgiri College of Engineering and Technology, Belagavi** |
| **Repository link** | `https://github.com/chandru10chandru/FinTrace.git` |
| **Date** | **01 December 2026** |

### Team Members

| Student | SRN / USN | Student name | Engine / main responsibility |
| :--- | :--- | :--- | :--- |
| **Student A** | `02FE24BCI020` | **Fatima Farhat Kazi** | **E1 — Period-Aware Search & Retrieval Engine (DSA)** |
| **Student B** | `02FE24BCI021` | **Sanchita Bhatakande** | **E2 — Financial Data Management & Dual-Persistence Engine (DBMS)** |
| **Student C** | `02FE24BCI049` | **Chandrakanth D U** | **E4 — Web Technology, Dual API Gateway & Interactive Research UI (Web Tech; aux `e4-scraper` helper)** |
| **Student D** | `02FE24BCI005` | **Soham H K** | **E3 — Process Scheduling & Resource Management Engine (OS)** |

### Approved Engines

| Engine ID | Approved engine name | Owner | Main function |
| :--- | :--- | :--- | :--- |
| **E1** | **Period-Aware Search & Retrieval Engine** | **Student A (Fatima)** | Builds inverted index & sorted posting lists; executes Levenshtein typo recovery (edit distance <= 2), two-pointer Boolean `AND`/`OR`, Okapi BM25 (`k1=1.2, b=0.75`), Min-Heap Top-K (`O(N log K)`), and non-overlapping multi-window snippets with CSV multi-company/period filters. |
| **E2** | **Financial Data Management & Dual-Persistence Engine** | **Student B (Sanchita)** | Validates, normalizes, and deduplicates 2,644 companies, 189 filings, 252 filing sections, 168 quarterly fundamentals, and quotes across PostgreSQL 3NF DDL schemas and MongoDB Atlas (`fintrace_db`). |
| **E3** | **Process Scheduling & Resource Management Engine** | **Student D (Soham)** | Spawns isolated child OS worker processes (`child_process.fork` / `multiprocessing.Process`), coordinates tasks over Unix Duplex Pipe IPC, manages FIFO queues, enforces Mutex (`Atomics` / `threading.Lock`) & `CountingSemaphore(4)` / `BoundedBuffer`, and proves race-free execution via `/api/os/sync-demo`. |
| **E4** | **Web Technology & Research Platform Engine** | **Student C (Chandrakanth)** | Owns the Express 4 + parallel Python FastAPI (`/docs`) REST/WebSocket/MCP gateway and React 18.3 research workspace (keyword highlighting, Report-first comparison UI, Screener Dossier, Clerk auth); uses `e4-scraper` (`ConcurrencyQueue` & `ReportNormalizer`) as an auxiliary BSE/NSE exchange helper. |

---

## 4.10 Sprint Plan and Backlog

| Task | Engine ID / Owner | Output / Completion check |
| :--- | :--- | :--- |
| **T1: Dual Persistence Schema & 2,644 Equities Universe** | **E2 (Student B)** | Relational PostgreSQL DDL (`001_initial_schema.sql`, `002_market_data_schema.sql`), live MongoDB Atlas (`fintrace_db`: 2,644 equities, 189 filings, 252 sections, 168 quarters), and `e2-data.test.ts`. |
| **T2: Inverted Index, Levenshtein, BM25 & Top-K Core** | **E1 (Student A)** | Tokenizer pipeline, typo recovery (`<=2` edits), sorted posting lists, two-pointer `AND`/`OR`, BM25 scorer, Min-Heap Top-K, and multi-window snippet merger (`9/9` passing Vitest tests). |
| **T3: Multi-Process Worker, Duplex Pipe IPC & OS Sync** | **E3 (Student D)** | `ProcessManager` spawning child PID, Pipe IPC (`ipc.ts`/`worker.py`), FIFO scheduler, Mutex + `Semaphore(4)` + `BoundedBuffer`, and `useMutex` race proof (`4/4` passing Vitest tests + Swagger `/api/os/sync-demo`). |
| **T4: Web Platform, Report First Layout & Multi-Company Compare** | **E4 (Student C)** | React 18.3.1 + Vite 6 workspace, Express 4 + FastAPI dual API gateway, multi-chip 3D terminal, side-by-side comparison matrix, keyword-highlighted disclosures, and SHA-256 inspector. |
| **T5: Live Market Feeds & Grounded Synthesis** | **E2 + E4 (Students B & C)** | Live NSE Yahoo quotes (`NSE LAST CLOSE` outside market hours), BSE/NSE Reg 29/30/33 feed cards, and document-grounded report synthesis. |

---

## 4.11 Overall System Architecture

![Overall System Architecture](diagrams/01_overall_architecture.png)

| Main part / engine | What it does |
| :--- | :--- |
| **Frontend (React 18.3.1 + Vite 6)** | Multi-company search terminal, Report-first comparative briefing view, highlighted filing cards, Screener Dossier, TradingView charts, and SHA-256 Inspector. |
| **Dual API Gateway (Express 4 & FastAPI)** | Node.js TypeScript gateway + parallel Python 3.13 FastAPI server exposing Swagger interactive API docs at `/docs`. |
| **E1: Search & Retrieval Engine** | Hash-map inverted index, Levenshtein typo correction, sorted postings, Boolean `AND`/`OR`, Okapi BM25, and Top-K Min-Heap. |
| **E2: Data Management Engine** | Dual persistence across PostgreSQL 3NF relational tables and live MongoDB Atlas (`fintrace_db`) with SHA-256 integrity. |
| **E3: Process Scheduling & OS Engine** | Isolated child worker PID, Unix Duplex Pipe IPC, FIFO queue, `Atomics`/`Lock` Mutex, `Semaphore(4)`, and `BoundedBuffer`. |
| **E4: Web Platform (API Gateways + React UI)** | Express 4 + FastAPI (`/docs`) REST/WebSocket/MCP APIs, React 18.3 Report-first UI, keyword highlighting, and auxiliary `e4-scraper` queue helper. |

---

## 4.12 Engine Interaction and Dependencies

![Engine Interaction Diagram](diagrams/02_engine_interaction.png)

| From engine | To engine | Data / message exchanged |
| :--- | :--- | :--- |
| **E4 (Gateway)** | **E1 (Search)** | Sends query string, comma-separated `companySymbol` (`SWIGGY,ZOMATO`), `fiscalYear`, and `k`. Receives BM25 Top-K results, `dsaTrace`, and multi-window snippets. |
| **E4 (Gateway)** | **E2 (Data)** | Queries MongoDB `quarterly_fundamentals`, `filing_sections`, and company universe; returns Reg 33 rows & SHA-256 hashes. |
| **E4 (Gateway)** | **E3 (Process)** | Posts reindex job via `POST /api/jobs/reindex` or triggers OS sync proof via `POST /api/os/sync-demo`. Receives `jobId` / `workerPid` / `raceErrors`. |
| **E3 (Process)** | **E1 / Worker** | Dispatches `START_INDEXING` with sections over Unix Pipe IPC; receives `WORKER_READY`, `PROGRESS`, and `COMPLETED`. |

---

## 4.13 Engine-wise Architecture (All Typos Corrected)

![Four Engines Architecture](diagrams/03_engines_e1_to_e4.png)

| Engine ID | Main responsibility | Inputs | Outputs |
| :--- | :--- | :--- | :--- |
| **E1** | Period-Aware Search & Ranking | Query text, boolean infix `AND`/`OR`, CSV `companySymbol`, `fiscalYear` | Top-K ranked excerpts with BM25 breakdown, `dsaTrace`, and non-overlapping highlights |
| **E2** | Financial Data Management & Dual-Persistence | Raw equities universe, filings, Reg 33 statements, exchange quotes | Normalized PostgreSQL 3NF rows + MongoDB BSON documents with **Repositories & ORM** |
| **E3** | Process Scheduling, OS IPC & Sync | Batch indexing tasks, thread concurrency parameters (`threads`, `useMutex`) | Isolated child OS PID, Pipe IPC job states, Mutex/Semaphore proofs |
| **E4** | Web Technology, API Gateways & Interactive UI | HTTP REST/WebSocket requests, E1/E2 records, live Yahoo NSE endpoints, auxiliary `e4-scraper` feeds | Interactive React workspace, peer comparison charts, balanced BSE/NSE cards & JSON/OpenAPI responses |

---

## 4.14 End-to-End Sequence Diagram

![End-to-End Sequence Diagram](diagrams/04_sequence_end_to_end.png)

| Scenario | Main interaction | Fallback / error handling |
| :--- | :--- | :--- |
| **UC1/UC4: Search & Compare** | User searches (`why swiggy and zomato having losses`); E4 invokes E1 (`SWIGGY,ZOMATO`) & E2 (`quarterly_fundamentals`); renders **Report first**, highlighted filings below. | If fiscal year has 0 hits (e.g. `SWIGGY` + `FY22`), `scopeNotice` transparently notifies user before relaxing period rather than mixing unrelated companies silently. |
| **UC10: Background Indexing & Proof** | `POST /api/jobs/reindex` spawns/uses child worker via `child_process.fork` / `multiprocessing.Process` and streams `IPC PROGRESS` & `COMPLETED` back to E2 `JobRepository`. | Non-zero worker exit marks job `FAILED` and preserves error diagnostics. |

---

## 4.15 Database Design (PostgreSQL 3NF + MongoDB Atlas)

![Dual Database Schema ER Diagram](diagrams/05_er_database_schema.png)

| Store & Table / Collection | Key fields & constraints | Purpose |
| :--- | :--- | :--- |
| **SQL · `companies`** | `id` (PK), `cin` (UK), `symbol` (UK), `isin` (UK), `sector`, `market_cap` | Canonical relational parent for all filings and market instruments (`001_initial_schema.sql`). |
| **SQL · `filings` & `filing_sections`** | `company_id` / `filing_id` (FK `ON DELETE CASCADE`), `UNIQUE(filing_id, section_number)`, `sha256_hash` | Normalized 3NF storage for corporate reports and section chunks. |
| **SQL · `background_jobs`** | `id` (PK), `status CHECK ('PENDING','RUNNING','COMPLETED','FAILED')`, `progress CHECK (0..100)`, `worker_pid` | Corrected status constraint (`FAILED` instead of `VALID`) tracking OS IPC jobs. |
| **SQL · `002_market_data_schema.sql`** | `market_instruments`, `provider_instrument_mappings`, `market_bars` (OHLCV), `corporate_filings`, `financial_facts`, `corporate_actions` | Normalized multi-provider market candle & audited Reg 33 metric storage (plus support tables `data_sources`, `data_entitlements`, `ingestion_jobs`). |
| **MongoDB · `fintrace_db`** | `companies` (2,644), `filings` (189), `filing_sections` (252, Text Idx), `quarterly_fundamentals` (168, Unique `[symbol, period]`), `corporate_actions` (42), `market_quotes` (21) | Live production NoSQL cluster backing fast startup hydration and comparative Reg 33 matrices (`GET /api/mongo/status`). |

---

## 4.16 State Diagram (Corrected `FAILED` State)

![Background Job State Diagram](diagrams/06_state_diagram.png)

| State | Event / action | Next state |
| :--- | :--- | :--- |
| **`INITIAL`** | Client triggers `POST /api/jobs/reindex`. | **`PENDING`** |
| **`PENDING`** | Scheduler dispatches `START_INDEXING` via Unix Pipe IPC to child PID. | **`RUNNING`** |
| **`RUNNING`** | Worker streams `IPC PROGRESS` (0–100%); finishes batch → `COMPLETED`. | **`COMPLETED`** |
| **`RUNNING`** | Child exits with code != 0 or reports `IPC ERROR`. | **`FAILED`** |

---

## 4.17 Activity / Workflow Diagram

![Investigation Activity Workflow](diagrams/07_activity_workflow.png)

| Main step | Decision / alternate path |
| :--- | :--- |
| **1. Input Submission** | Empty query with **1 company** opens its **Screener Dossier & P&L**; empty query with **2+ docked companies** launches a multi-company comparative briefing. |
| **2. E1 Filtering & Recovery** | Applies Levenshtein recovery (`<= 2` edits) if `df == 0`, restricts to CSV `companySymbol`, and merges non-overlapping snippet windows. |
| **3. Report-First Rendering** | Renders **Synthesized Research Report first** at top and **Highlighted Ranked Filings** directly below with one clean `Generate Report` refresh action. |

---

## 4.18 Algorithm, Data Structure & Pseudocode

![E1 Algorithm Flowchart & Pseudocode](diagrams/08_e1_algorithm_flowchart.png)

| Engine | Mechanism | Why selected |
| :--- | :--- | :--- |
| **E1** | Hash-Map `InvertedIndex` + Levenshtein 1D DP (`findClosestTerm`) | $O(1)$ average lookup plus typo recovery (`relince -> reliance`) bounded to edit distance $\le 2$. |
| **E1** | Sorted `PostingList` + Two-Pointer Intersection/Union | Evaluates Boolean `AND`/`OR` in $O(M + N)$ comparisons without brute-force scans. |
| **E1** | Okapi BM25 (`k1=1.2, b=0.75`) + Binary Min-Heap (`TopKHeap`) | Term-frequency saturation + Top-K selection in $O(N \log K)$ time and $O(K)$ memory. |
| **E3** | Mutex (`Atomics`/`Lock`), `CountingSemaphore(4)`, `BoundedBuffer` | Eliminates lost-update race conditions (`3,000` errors → `0` errors) and bounds concurrent workers. |

---

## 4.19 API / Data Exchange (Verified Against Routes)

| From / to engine | Request / input | Response / result |
| :--- | :--- | :--- |
| **Client &rarr; E4** | `POST /api/search` `{ "query": "operating AND margin", "booleanMode": "AND" }` | `{ "success": true, "count": ..., "dsaTrace": { "twoPointerTrace": ..., "topKHeapTrace": ... }, "data": [...] }` |
| **Client &rarr; E4** | `POST /api/search/report` `{ "query": "why swiggy and zomato having losses", "companySymbol": "SWIGGY,ZOMATO" }` | Comparative `report` (`peerComparisons`, Reg 33 `graph`, grounded `directQueryAnswer`, 4 balanced BSE/NSE cards) |
| **Client &rarr; E2** | `GET /api/mongo/status` · `GET /api/mongo/quarters/SWIGGY` | Live counts (`2644 / 189 / 252 / 168`) & 8-quarter Reg 33 documents |
| **Client &rarr; E3** | `POST /api/jobs/reindex` `{ "source": "swagger" }` &rarr; `GET /api/jobs/{jobId}` | `{ "jobId": ..., "workerPid": ..., "status": "COMPLETED" }` via Unix Pipe IPC |
| **Client &rarr; E3** | `POST /api/os/sync-demo` `{ "threads": 4, "iterations": 1000, "useMutex": false | true }` | `false` → `raceErrors: 3000`; `true` → `raceErrors: 0` (`SYNCHRONIZED_OK`) |

---

## 4.20 Security, Errors and Testing

| Area | Student explanation |
| :--- | :--- |
| **Access & Integrity** | Clerk handles user sessions; ingestion/reindexing (`/api/jobs/reindex`) runs in isolated worker processes; statutory text chunks preserve 64-char SHA-256 digests. |
| **Validation & Resilience** | Invalid queries return HTTP `400`; empty fiscal periods return `scopeNotice` safely; offline/market-close hours cleanly fall back to `NSE LAST CLOSE` exchange quotes. |
| **Verified Test Suites** | **Vitest** automated suites (only Vitest specs exist in the repo): `e1-search.test.ts` (**9/9 passing**), `e3-process.test.ts` (**4/4 passing** — child PID, Pipe IPC, Producer-Consumer, `Atomics` Mutex), `e2-data.test.ts` (PostgreSQL suite), and `api.test.ts`; live API & Swagger (`/docs`) verification across UI & endpoints. |

---

## 4.21 Selected Partial Implementation & Live Working Screenshot

| Engine ID | Implemented & verified scope | Remaining enhancement | File / Test / Git proof |
| :--- | :--- | :--- | :--- |
| **E1** | Inverted index, Levenshtein (`<=2`), sorted postings `AND`/`OR`, Okapi BM25, Top-K Min-Heap, multi-window snippets | Disk-based incremental segment compaction | `backend/engines/e1-search/tests/e1-search.test.ts` (**9/9 tests passed**) |
| **E2** | PostgreSQL DDL (`001` & `002` schemas), 2,644 companies universe, MongoDB Atlas (`252` sections, `168` quarters) | Automated CI PostgreSQL migration smoke test | `backend/engines/e2-data/database/schema.sql`, `002_market_data_schema.sql` · `e2-data.test.ts` (`Commit 4c1ce10`) |
| **E3** | Child worker process (`fork`/`spawn`), Pipe IPC, `Mutex`, `Semaphore(4)`, `BoundedBuffer`, Swagger `/api/os/sync-demo` | Dynamic multi-worker autoscaling pool | `backend/engines/e3-process/tests/e3-process.test.ts` (**4/4 tests passed**) |
| **E4** | Concurrent scrapers, Report-first multi-company UI, comparison matrix & chart, keyword highlighting, Swagger `/docs` | Real-time broker websocket order-book feed | `frontend/src/components/workspace/ResearchWorkspace.tsx` (`Commit 4c1ce10`) · Headless Chromium live capture |

![Live Running FinTrace Workspace — Swiggy vs Zomato Comparison](diagrams/09_live_working_screenshot.png)  
*Figure 4.21: Updated live FinTrace workspace (`http://localhost:5174/#workspace`) executing `"why swiggy and zomato having losses"` — showing multi-company chips `[SWIGGY ×] [ZOMATO ×]`, `10 findings retrieved in 15ms`, side-by-side Q3 FY25 Reg 33 comparison matrix (`₹178.54` / `₹381.80`, Zomato Revenue `₹6,048 Cr`, OPM `9.2%`, Net Profit `₹280 Cr`), Report-first layout, and highlighted audited filings with SHA-256 hashes below.*

---

## 4.22 Requirements Mapping & Gate 2 Review Checklist

| Requirement ID | Related engine / artifact |
| :--- | :--- |
| **FR1–FR4 (Ingestion, Universe, Schema & Dedup)** | **E2 / E4** · `001_initial_schema.sql`, `002_market_data_schema.sql`, `seedMongo.ts`, `FilingRepository.ts` (Section 4.15) |
| **FR5–FR7 (Index, Typos, Boolean & BM25 Top-K)** | **E1** · `indexer.ts`, `postings.ts`, `boolean-search.ts`, `bm25.ts`, `top-k.ts` (Section 4.13, 4.18) |
| **FR8–FR14 (Screening, Synthesis, Compare, SHA-256)** | **E4 / Integration** · `SearchController.ts`, `InstitutionalReportView.tsx`, `ResearchWorkspace.tsx`, `highlightKeywords.tsx` |
| **FR15 (OS Multiprocess, Pipe IPC & Mutex Sync)** | **E3** · `process-manager.ts`, `ipc.ts`, `sync.ts`, `thread-sync-demo.ts` (Section 4.16) |

| Gate 2 check | Status | Student evidence |
| :--- | :---: | :--- |
| Overall & engine-wise architecture included | **Yes** | Corrected colorful architecture & E1–E4 diagrams (Sections 4.11–4.13). |
| Sequence, ER, State & Activity diagrams included | **Yes** | All typos fixed (`FAILED`, `Repositories`, `child_process.fork`, `IPC PROGRESS`) + MongoDB Atlas included. |
| Algorithms, interfaces, security & test truth | **Yes** | Exact Vitest counts (`9/9` E1, `4/4` E3), verified endpoints, zero fabricated claims. |
| Every student owns and can explain their engine | **Yes** | Fatima (E1), Sanchita (E2), Chandrakanth (E4), Soham (E3). |
