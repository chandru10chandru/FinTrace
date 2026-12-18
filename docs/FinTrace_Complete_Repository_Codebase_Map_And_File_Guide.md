# FinTrace — Master Repository Codebase Map & Comprehensive File Guide
**System:** FinTrace (Financial Intelligence, Temporal Analysis & Evidence Graph)  
**Academic Affiliation:** Department of Computer Science & Engineering, KLE Technological University's Dr. M. S. Sheshgiri College of Engineering & Technology, Belagavi  
**Evaluation Gate:** Gate 1 Review Audit & Gate 2 Architecture Defense  
**Faculty Guide:** Dr. Santosh Pattar  
**Date of Audit & Generation:** 25 November 2026  
**Document Classification:** Master Engineering Specification & Repository Inventory  

---

## Table of Contents
1. [Executive Summary & System Architecture Overview](#1-executive-summary--system-architecture-overview)
2. [Live Database Verification Report (MongoDB Atlas & PostgreSQL)](#2-live-database-verification-report-mongodb-atlas--postgresql)
3. [Global Monorepo Layout & Cross-Engine Interconnections](#3-global-monorepo-layout--cross-engine-interconnections)
4. [Part I: Root Repository Configuration, Build Tooling & Environment Files](#4-part-i-root-repository-configuration-build-tooling--environment-files)
5. [Part II: Backend API Layer (`backend/api/`)](#5-part-ii-backend-api-layer-backendapi)
6. [Part III: Engine 1 — Period-Aware Search & Retrieval Engine (`backend/engines/e1-search/`)](#6-part-iii-engine-1--period-aware-search--retrieval-engine-backendenginese1-search)
7. [Part IV: Engine 2 — Financial Data Persistence & Management Engine (`backend/engines/e2-data/`)](#7-part-iv-engine-2--financial-data-persistence--management-engine-backendenginese2-data)
8. [Part V: Engine 3 — Process Scheduling & Resource Management Engine (`backend/engines/e3-process/`)](#8-part-v-engine-3--process-scheduling--resource-management-engine-backendenginese3-process)
9. [Part VI: Engine 4 — Scraper & Regulatory Ingestion Engine (`backend/engines/e4-scraper/`)](#9-part-vi-engine-4--scraper--regulatory-ingestion-engine-backendenginese4-scraper)
10. [Part VII: Frontend Web Application (`frontend/`)](#10-part-vii-frontend-web-application-frontend)
11. [Part VIII: Test Utilities & Verification Scripts (`scripts/`)](#11-part-viii-test-utilities--verification-scripts-scripts)
12. [Part IX: Academic Deliverables & Review Workbooks (`docs/`)](#12-part-ix-academic-deliverables--review-workbooks-docs)
13. [Traceability Matrix: Requirements to Source Files](#13-traceability-matrix-requirements-to-source-files)

---

## 1. Executive Summary & System Architecture Overview

**FinTrace** is an enterprise-grade financial intelligence and regulatory disclosure retrieval platform engineered for the Indian capital market ecosystem. It solves the critical problem of temporal financial investigations across multi-period corporate disclosures by integrating four specialized computer science disciplines into dedicated autonomous engines:

```
+----------------------------------------------------------------------------------------------------+
|                                    FINTRACE CLIENT TIER (React 19 + Vite)                          |
|    - 3D Search Terminal        - Screener (8-Qtr P&L)      - Tickertape Intelligence               |
|    - Trendlyne Analytics       - Citation Graph View       - Evidence Inspector (SHA-256)          |
+--------------------------------------------------+-------------------------------------------------+
                                                   | HTTP REST / WebSocket (Port 3001, 3002)
+--------------------------------------------------v-------------------------------------------------+
|                                    WEB API & ORCHESTRATION GATEWAY (E4)                            |
|    - Express App Layer         - Gemini 2.5 Flash Script   - Market Data Subsystem                 |
|    - Clerk JWT Authentication  - Rate Limiter & Security   - Unified Error Interceptor             |
+------------+---------------------------+---------------------------+------------------------------+
             |                           |                           |                              |
             v                           v                           v                              v
+-------------------------+ +-------------------------+ +-------------------------+ +------------------------+
|   ENGINE 1 (E1: DSA)    | |   ENGINE 2 (E2: DBMS)   | |    ENGINE 3 (E3: OS)    | |  ENGINE 4 (E4: SCRAP)  |
| - Inverted Index & Terms| | - PostgreSQL DDL Normal | | - Process Manager & Sup | | - BSE / NSE Scrapers   |
| - Okapi BM25 Ranking    | | - MongoDB Atlas Document| | - Child Process Forking | | - PDF Text Extractors  |
| - Min-Heap Top-K Queue  | | - 2,644 Equities Universe| | - Typed Unix IPC Protocol| | - Text Cleaner & Regex |
| - Boolean Intersections | | - Audit Hashes (SHA-256)| | - Task Scheduling Queue | | - Filing Ingestion     |
+-------------------------+ +-------------------------+ +-------------------------+ +------------------------+
             |                           |                           |                              |
             +---------------------------+-------------+-------------+------------------------------+
                                                       |
                                    +------------------v-------------------+
                                    |         PERSISTENCE LAYER            |
                                    | - MongoDB Atlas: fintrace_db         |
                                    |   (2,644 Companies, 180 Filings,     |
                                    |    160 Quarters, 240 Sections)       |
                                    | - PostgreSQL: Relational Schema      |
                                    | - In-Memory High-Speed Cache         |
                                    +--------------------------------------+
```

### Team Responsibilities & Core CS Subject Alignment
1. **Student A (Fatima Farhat Kazi):** **Engine E1 (DSA)** — Builds and traverses the persistent inverted index, manages posting lists, executes Okapi BM25 ranking, and maintains a min-heap priority queue for Top-K retrieval.
2. **Student B (Sanchita Bhatakande):** **Engine E2 (DBMS)** — Manages dual persistence across PostgreSQL (relational constraints, 3NF schema) and MongoDB Atlas (`fintrace_db` document store for 2,644 Indian equities, 180 filings, 160 quarterly fundamentals, 240 searchable sections).
3. **Student C (Chandrakanth D U):** **Engine E4 & Web API Gateway (Web Tech)** — Architect of the full-stack system, unified Express API layer, React 19 / Vite client, 3D levitation search interface, Clerk authentication, Gemini 2.5 Flash financial scripting, and cryptographic SHA-256 evidence inspector.
4. **Student D (Soham H K):** **Engine E3 (OS)** — Architect of the multi-process supervisor, worker pool lifecycle, typed Unix IPC protocol (`child_process.fork`), task priority queue, and fault-tolerant process recovery.

---

## 2. Live Database Verification Report (MongoDB Atlas & PostgreSQL)

The live connection to the cloud-hosted **MongoDB Atlas Cluster** has been established and verified. Below is the telemetry collected directly from the active `fintrace_db` instance:

### Connection Diagnostics
- **Target Connection URI:** `mongodb+srv://tshelbypeakyblinders4_db_user:***@cluster0.lwojihq.mongodb.net/?retryWrites=true&w=majority`
- **Cluster Ping Status:** `ok: 1`
- **Round-Trip Latency:** `782.4 ms`
- **Database Name:** `fintrace_db`
- **Server Version:** `8.0.39-patch-a3d00565977`

### Active Collections & Document Inventory
| Collection Name | Document Count | Indexing Configuration | Purpose in FinTrace |
| :--- | :---: | :--- | :--- |
| **`companies`** | **2644** | `_id`, `symbol` (unique), `isin`, `sector` | Master universe of official Indian equities listed on NSE and BSE. |
| **`filings`** | **180** | `_id`, `[companySymbol, fiscalYear, quarter, filingType]`, `sha256Hash` | Full catalogue of quarterly results, annual reports, and corporate filings. |
| **`filing_sections`** | **240** | `_id`, `[companySymbol, fiscalYear]`, `sha256Hash`, Full-Text (`_fts`) | Searchable disclosure excerpts (MD&A, Auditor Notes, Segment Performance) with SHA-256 digests. |
| **`quarterly_fundamentals`** | **160** | `_id`, `[companySymbol, period]` (unique), `periodEnd` | Multi-period 8-quarter financial matrices (Revenue, Expenses, EBITDA, PAT, EPS, Margins). |
| **`corporate_actions`** | **40** | `_id`, `[companySymbol, exDate]` | Corporate action declarations (Interim/Final Dividends, 1:1 Bonus Issues, Splits). |
| **`market_quotes`** | **20** | `_id`, `symbol` (unique) | Live and cached market prices (LTP, Day High, Day Low, Volume, 52W High/Low). |

### Sample Document Verifications
1. **Sample Company Record (`RELIANCE`):**
   ```json
   {
  "symbol": "RELIANCE",
  "currentPrice": 2980,
  "isin": "INE002A01018",
  "marketCapCr": 2015000,
  "name": "Reliance Industries Limited",
  "sector": "Diversified"
}
   ```
2. **Sample 8-Quarter Statement (`TCS` - Q1 FY24):**
   ```json
   {
  "period": "Q1 FY24",
  "companySymbol": "TCS",
  "eps": 1.42,
  "netProfitCr": 10574,
  "opmPercent": 25.8,
  "revenueCr": 62000,
  "source": "SEBI (LODR) Reg 33 Filing / BSE / NSE Exchange Disclosure"
}
   ```
3. **Sample Regulatory Filing (`INFY` - Q4 FY23):**
   ```json
   {
  "companySymbol": "INFY",
  "filingType": "QUARTERLY_RESULTS",
  "fiscalYear": "FY23",
  "quarter": "Q4",
  "sha256Hash": "e067f58588d5cc143e5fc2e18b0dd77705b1de2d9fe1dd8d44280a7707cd12dd",
  "title": "INFY Financial Results for Q4 FY23",
  "verified": true
}
   ```
4. **Sample Filing Section with Verifiable Hash (`HDFCBANK`):**
   ```json
   {
  "companySymbol": "HDFCBANK",
  "sectionTitle": "Financial Highlights & Segment Review \u2014 Q4 FY23",
  "sha256Hash": "8d8ebaa6eeafbb1bfcdb0423e448ce0a88b9b7e20d63ceb357d1ad78bd11e9cf",
  "tags": [
    "Q4 FY23",
    "Financial Results",
    "EBITDA",
    "PAT",
    "EPS"
  ],
  "wordCount": 48
}
   ```
5. **Sample Corporate Action (`RELIANCE` Dividend):**
   ```json
   {
  "companySymbol": "RELIANCE",
  "actionType": "DIVIDEND",
  "exDate": "2024-10-25",
  "announcementDate": "2024-10-15",
  "recordDate": "2024-10-25",
  "sourceReference": "RELIANCE Board Outcome \u2014 Interim Dividend for FY25",
  "value": 9.1
}
   ```

---

## 3. Global Monorepo Layout & Cross-Engine Interconnections

The repository follows an enterprise monorepo architecture orchestrated via **npm workspaces**. Code is partitioned into isolated packages with explicit dependency contracts:

```
FinTrace/
|-- .env                                  <-- Master environment variables & API keys
|-- .gitignore                            <-- Git ignore rules for node_modules, build artifacts
|-- docker-compose.yml                    <-- Container definitions for PostgreSQL & Redis
|-- package.json                          <-- Root workspaces configuration & task orchestrator
|-- tsconfig.base.json                    <-- Shared compiler baseline for TypeScript
|-- backend/
|   |-- api/                              <-- Express Web API Gateway & Orchestration Layer (E4)
|   `-- engines/
|       |-- e1-search/                    <-- Inverted Index, BM25 & Top-K Retrieval (DSA)
|       |-- e2-data/                      <-- Data Persistence, PostgreSQL & MongoDB Atlas (DBMS)
|       |-- e3-process/                   <-- Process Manager, Worker Pool & IPC (OS)
|       `-- e4-scraper/                   <-- Regulatory Scraping & Text Extraction (Web Tech)
|-- frontend/                             <-- React 19 + Vite Financial Terminal & Intelligence UI
|-- scripts/                              <-- Integration test suites & maintenance tools
`-- docs/                                 <-- Academic handbooks, PDF evidence & specifications
```

---

## 4. Part I: Root Repository Configuration, Build Tooling & Environment Files

### 1. `.gitignore`
- **Location:** `/.gitignore`
- **Role:** Specifies files and directories that Git version control must untrack and ignore.
- **Why It Is Used:** Prevents heavy build outputs (`dist/`, `build/`), installed third-party dependencies (`node_modules/`), local environment secrets containing production API keys (`.env`), OS metadata (`.DS_Store`, `Thumbs.db`), and coverage reports from polluting the Git commit history.
- **How It Is Connected:**
  - *Upstream:* Read by Git CLI, GitHub Desktop, and IDEs before committing.
  - *Downstream:* Filters out all directories generated by `npm install` and `npm run build` across all workspaces.

### 2. `.env`
- **Location:** `/.env`
- **Role:** Central source of truth for runtime secrets, database connection URIs, third-party API credentials, and server ports.
- **Why It Is Used:** Provides runtime configuration without hardcoding secrets in source code. Contains:
  - `PORT=3001`: Port for the Express backend server.
  - `DATABASE_URL`: Connection string for PostgreSQL database.
  - `MONGODB_URI`: Verified MongoDB Atlas connection string (`mongodb+srv://tshelbypeakyblinders4_db_user:...`).
  - `INDIAN_API_KEY`: Key for IndianAPI.in market data feed.
  - `ALPHAVANTAGE_API_KEY`: Key for Alpha Vantage secondary feed.
  - `FINNHUB_API_KEY`: Key for Finnhub global market analytics.
  - `CLERK_PUBLISHABLE_KEY` & `CLERK_SECRET_KEY`: Authentication tokens for user sessions.
  - `GEMINI_API`: Google Gemini 2.5 Flash API token for financial synthesis.
- **How It Is Connected:**
  - *Upstream:* Loaded by `dotenv` in `backend/api/src/server.ts`, `backend/engines/e2-data/src/db.ts`, and `backend/engines/e2-data/src/mongodb.ts`.
  - *Downstream:* Injected into `process.env` and consumed by all database adapters and external API providers.

### 3. `.env.example`
- **Location:** `/.env.example`
- **Role:** Clean, sanitized blueprint of all required environment variables.
- **Why It Is Used:** Serves as a guide for academic evaluators, university faculty, and new developers to understand what environment variables are needed to run FinTrace without exposing live production keys.
- **How It Is Connected:**
  - *Upstream:* Used during onboarding; copied to `.env` before running `npm run dev`.

### 4. `package.json`
- **Location:** `/package.json`
- **Role:** Root manifest for the npm workspace monorepo.
- **Why It Is Used:** Declares the monorepo workspace packages (`frontend`, `backend/api`, `backend/engines/*`), coordinates build pipelines (`npm run build`), orchestrates concurrent dev servers (`npm run dev`), runs cross-engine tests (`npm test`), and defines database migration and seeding scripts (`db:mongo:seed`, `db:setup`).
- **How It Is Connected:**
  - *Upstream:* Executed by developers and CI/CD harnesses.
  - *Downstream:* Manages dependencies for `@fintrace/web`, `@fintrace/api`, `@fintrace/e1-search`, `@fintrace/e2-data`, `@fintrace/e3-process`, and `@fintrace/e4-scraper`.

### 5. `package-lock.json`
- **Location:** `/package-lock.json`
- **Role:** Cryptographic lockfile for deterministic dependency tree resolution.
- **Why It Is Used:** Guarantees that every developer and test environment installs the exact same sub-dependency versions of packages like `express`, `mongodb`, `pg`, `vite`, `react`, and `lucide-react`.

### 6. `tsconfig.base.json`
- **Location:** `/tsconfig.base.json`
- **Role:** Shared TypeScript compiler configuration.
- **Why It Is Used:** Enforces strict type-checking (`strict: true`), modern ECMAScript compilation (`target: ES2022`, `module: NodeNext`, `moduleResolution: NodeNext`), declaration maps for monorepo cross-package linking, and consistent module resolution rules across all engines.
- **How It Is Connected:**
  - *Upstream:* Extended by `backend/api/tsconfig.json`, `backend/engines/e1-search/tsconfig.json`, `backend/engines/e2-data/tsconfig.json`, `backend/engines/e3-process/tsconfig.json`, and `backend/engines/e4-scraper/tsconfig.json`.

### 7. `docker-compose.yml`
- **Location:** `/docker-compose.yml`
- **Role:** Container definition for local infrastructure dependencies.
- **Why It Is Used:** Defines containerized services for PostgreSQL (`postgres:15-alpine` on port 5432) and Redis (`redis:7-alpine` on port 6379) with healthchecks and persistent volume mappings for local testing without external cloud dependencies.

### 8. `README.md`
- **Location:** `/README.md`
- **Role:** Top-level project overview and developer manual.
- **Why It Is Used:** Introduces FinTrace, lists the core engine architecture, provides terminal instructions to build, seed, and run the system, and highlights key features like the 3D Search Terminal and Evidence Inspector.

---

## 5. Part II: Backend API Layer (`backend/api/`)

The API layer acts as the unified gateway between the frontend web terminal and the underlying CS engines.

### Server & Infrastructure Files
- **`backend/api/package.json`**: Package manifest defining API dependencies (`express`, `cors`, `dotenv`, `mongodb`, `protobufjs`, `ws`, and internal engine workspaces `@fintrace/e1-search`, `@fintrace/e2-data`, `@fintrace/e3-process`, `@fintrace/e4-scraper`).
- **`backend/api/tsconfig.json`**: TypeScript configuration tailored for Node.js ES modules with `rootDir: ./src` and `outDir: ./dist`.
- **`backend/api/src/server.ts`**: HTTP server entrypoint. Initializes environment variables, creates the Express application, binds port 3001, handles process lifecycle signals (`SIGTERM`, `SIGINT`), and shuts down database pools cleanly.
- **`backend/api/src/app.ts`**: Express application factory. Configures CORS, JSON body parsers, registers modular routes (`/api/health`, `/api/companies`, `/api/search`, `/api/jobs`, `/api/market`, `/api/mongo`), and attaches the centralized error handler.
- **`backend/api/src/middleware/errorHandler.ts`**: Express error interceptor. Catches unhandled exceptions, logs diagnostic stacks, and converts technical errors into clean, standardized JSON error responses.

### Routes & Controllers
- **`src/routes/health.ts` & `src/controllers/HealthController.ts`**: Exposes `GET /api/health` providing live system status, memory usage, uptime, and engine availability indicators.
- **`src/routes/companies.ts` & `src/controllers/CompanyController.ts`**: Exposes `GET /api/companies` (filtering across the 2,644 equities universe by symbol, name, or sector) and `GET /api/companies/:symbol` (combining company profiles with real-time quotes).
- **`src/routes/search.ts` & `src/controllers/SearchController.ts`**: Exposes `POST /api/search` routing search requests through Engine E1's Okapi BM25 engine with period and company filtering.
- **`src/routes/jobs.ts` & `src/controllers/JobController.ts`**: Exposes `POST /api/jobs` and `GET /api/jobs/:id` allowing clients to dispatch indexing and scraping workloads to Engine E3's worker pool.
- **`src/routes/mongo.ts` & `src/controllers/MongoController.ts`**:
  - `GET /api/mongo/status`: Real-time health, latency, and collection document counts for MongoDB Atlas.
  - `GET /api/mongo/filings`: Query regulatory filings filtered by symbol, quarter, or year.
  - `GET /api/mongo/quarters/:symbol`: Retrieve 8-quarter financial matrices directly from Atlas.
  - `GET /api/mongo/sections/:symbol`: Search verified disclosure sections with SHA-256 hashes.
  - `GET /api/mongo/companies`: Paginated query over the 2,644 companies stored in Atlas.
  - `POST /api/mongo/seed`: On-demand re-seeding endpoint.

### Engine Integrations & Singletons
- **`src/integrations/E1SearchIntegration.ts`**: Wraps `@fintrace/e1-search` with singleton caching, converting database filing records into search engine documents.
- **`src/integrations/E2DataIntegration.ts`**: Exports persistence classes and canonical data from `@fintrace/e2-data` into the API layer.
- **`src/integrations/E3ProcessIntegration.ts`**: Bridges API job dispatching with `@fintrace/e3-process` worker management.
- **`src/services/SearchEngineInstance.ts`**: Singleton holder for the active E1 Search Engine.
- **`src/services/ProcessManagerInstance.ts`**: Singleton instance of the E3 OS Process Manager supervisor.
- **`src/services/GeminiFinancialService.ts`**: Integrates Google Gemini 2.5 Flash for natural language query expansion, institutional research report generation, and financial disclosure text analysis.

### Market Data Subsystem (`src/market-data/`)
- **`config/MarketDataConfig.ts`**: Configuration constants, provider selection toggles, cache TTLs, and WebSocket ports.
- **`contracts/IMarketDataProvider.ts` & `contracts/MarketDataTypes.ts`**: Core TypeScript contracts defining exchanges, instruments, quotes, candles, filings, and corporate actions.
- **`ingestion/LiveFeedManager.ts`**: Singleton coordinating live tick ingestion, provider health monitoring, and broadcast fan-out.
- **`websocket/MarketWebSocketServer.ts`**: Real-time WebSocket server streaming live tick updates on port 3002 to client subscribers.
- **`validation/CandleValidator.ts` & `validation/InstrumentValidator.ts`**: Validates OHLCV integrity ($High \ge Low$, $Volume \ge 0$) and instrument symbol formats.
- **`repositories/`**: Repositories managing in-memory and relational storage for corporate actions, market instruments, bars, and entitlements.
- **`services/`**: Services providing domain operations for instruments, quotes, historical candles, corporate data, and user entitlement checking.
- **`providers/`**: Multi-tiered market data adapters:
  - `IndianStockMarketApiAdapter.ts`: Integrates the verified Indian Stock Market API.
  - `IndianApiProvider.ts`: Direct client for stock.indianapi.in.
  - `AlphaVantageProvider.ts`: Fallback historical and quote provider.
  - `FinnhubProvider.ts`: Institutional market metrics provider.
  - `NseMcpClient.ts`: Official NSE Model Context Protocol stream consumer.
  - `upstox/`: Full Upstox client suite (Protobuf decoder, WebSocket subscriber, and normalizer).
  - `bse/` & `nse/`: File-based report parsers for Bhavcopy and UDiFF daily market summaries.
  - `sebi/`: Academic regulatory disclosure adapter.
- **`routes/marketRoutes.ts`**: The unified market data router exposing `/api/market/quotes`, `/api/market/indices`, `/api/market/candles`, `/api/market/fundamentals/:symbol` (which retrieves authentic 8-quarter data directly from MongoDB Atlas), and Gemini AI synthesis endpoints.

---

## 6. Part III: Engine 1 — Period-Aware Search & Retrieval Engine (`backend/engines/e1-search/`)

Engine E1 implements core Data Structures & Algorithms (DSA) for period-aware financial text retrieval without external search dependencies.

- **`package.json` & `tsconfig.json`**: Engine configuration and build metadata.
- **`src/index.ts`**: Public barrel file exporting tokenizer, postings, BM25, and search engine APIs.
- **`src/core/tokenizer.ts`**: Text preprocessing pipeline. Normalizes text to lowercase, removes punctuation, tokenizes on whitespace, and eliminates standard financial stopwords.
- **`src/core/postings.ts`**: Inverted index posting list structures. Maintains sorted arrays of `{docId, termFrequency, positions}` and implements linear two-pointer posting intersection in $O(M + N)$.
- **`src/core/bm25.ts`**: Implements the Okapi BM25 scoring algorithm:
  $$Score(D, Q) = \sum_{t \in Q} IDF(t) \cdot \frac{TF(t, D) \cdot (k_1 + 1)}{TF(t, D) + k_1 \cdot (1 - b + b \cdot \frac{|D|}{avgdl})}$$
  where $k_1 = 1.5$ and $b = 0.75$.
- **`src/core/top-k.ts`**: Min-Heap Priority Queue. Maintains the Top-K highest-scoring document references during query evaluation in $O(N \log K)$ time and $O(K)$ space.
- **`src/core/boolean-search.ts`**: Evaluates Boolean `AND`, `OR`, and `NOT` query operations across inverted index posting lists.
- **`src/core/indexer.ts`**: Builds and updates the in-memory inverted index across document sections and calculates document length averages.
- **`src/core/search-engine.ts`**: Facade coordinating tokenization, candidate generation, BM25 scoring, company/fiscal period filtering, and Top-K extraction.
- **`tests/e1-search.test.ts`**: Vitest test suite validating tokenizer purity, posting list intersection, BM25 mathematical consistency, and min-heap ordering invariants.

---

## 7. Part IV: Engine 2 — Financial Data Persistence & Management Engine (`backend/engines/e2-data/`)

Engine E2 implements DBMS concepts across relational PostgreSQL and document-based MongoDB Atlas.

- **`package.json` & `tsconfig.json`**: Package configuration declaring `mongodb` and `pg` dependencies.
- **`src/index.ts`**: Central export file exposing database helpers, MongoDB utilities, and entity repositories.
- **`src/db.ts`**: PostgreSQL connection pool (`pg.Pool`) configured with idle timeouts, connection pooling, and parameterized SQL query execution.
- **`src/mongodb.ts`**: Production MongoDB Atlas singleton client. Manages connection pooling, reconnect logic, typed collection accessors (`getCompaniesCollection`, `getFilingsCollection`, `getQuartersCollection`, `getFilingSectionsCollection`), and latency telemetry.
- **`src/seedMongo.ts`**: Comprehensive seeding script that populates the MongoDB Atlas `fintrace_db` database with 2,644 Indian listed equities, 180 corporate filings, 160 quarterly fundamentals (8-quarter matrix), 240 searchable disclosure sections with SHA-256 hashes, 40 corporate actions, and 20 market quotes.
- **`src/migrate.ts` & `src/seed.ts`**: Automated runners applying PostgreSQL DDL migrations and seed files from `database/`.
- **`src/repositories/CompanyRepository.ts`**: Relational repository for company insertion, search, and symbol lookup.
- **`src/repositories/FilingRepository.ts`**: Relational repository querying corporate filings and filing sections.
- **`src/repositories/JobRepository.ts`**: Manages background job persistence and state transitions in PostgreSQL.
- **`src/queries/companyQueries.ts` & `src/queries/filingQueries.ts`**: Parameterized SQL query constants protecting against SQL injection attacks.
- **`src/ingestion/filingParser.ts`**: Ingestion utility that segments raw corporate disclosure text into logical sections and computes verifiable SHA-256 digests.
- **`src/validation/schemaValidator.ts`**: Validates incoming data against business rules before database persistence.
- **`src/data/IndianCompaniesUniverse.ts` & `src/data/indian-companies-master.json`**: Static database containing the complete universe of 2,644 Indian listed equities (NSE & BSE) with official CIN, ISIN, sector, industry, and listing details.
- **`database/migrations/001_initial_schema.sql` & `001_demo_schema.sql`**: Relational DDL definitions creating 3NF tables (`companies`, `filings`, `filing_sections`, `jobs`) with foreign key constraints and unique indexes.
- **`database/seeds/001_initial_seed.sql` & `002_market_data_seed.sql`**: SQL seed scripts with authentic filings and financial metrics.
- **`tests/e2-data.test.ts`**: Vitest test suite verifying database operations.

---

## 8. Part V: Engine 3 — Process Scheduling & Resource Management Engine (`backend/engines/e3-process/`)

Engine E3 implements Operating Systems (OS) principles for process isolation and concurrent resource management.

- **`package.json` & `tsconfig.json`**: Engine configuration and build scripts.
- **`src/index.ts`**: Public exports for process manager, scheduler, and IPC types.
- **`src/core/process-manager.ts`**: Process supervisor. Spawns isolated Node.js child processes via `child_process.fork`, monitors process health, captures stdout/stderr, and restarts crashed workers.
- **`src/core/worker-lifecycle.ts`**: State machine tracking worker states (`STARTING`, `IDLE`, `BUSY`, `CRASHED`, `TERMINATED`).
- **`src/core/ipc.ts`**: Implements typed inter-process communication protocol for message serialization, correlation IDs, and request-response handshakes between parent and worker processes.
- **`src/core/queue.ts`**: Priority FIFO task queue managing pending indexing and data processing jobs.
- **`src/core/scheduler.ts`**: Resource-aware scheduler matching pending tasks from the queue to idle child workers.
- **`src/core/task-dispatcher.ts`**: Handles payload transmission over the IPC channel and awaits completion confirmation.
- **`src/workers/indexing-worker.ts`**: Independent worker process execution script. Performs CPU-heavy text indexing in an isolated OS process so that web API latency remains unaffected.
- **`tests/e3-process.test.ts`**: Vitest test suite validating worker spawning, IPC messaging, and fault recovery.

---

## 9. Part VI: Engine 4 — Scraper & Regulatory Ingestion Engine (`backend/engines/e4-scraper/`)

Engine E4 implements Web Technologies for automated data acquisition from regulatory disclosure portals.

- **`package.json` & `tsconfig.json`**: Engine configuration and build scripts.
- **`src/index.ts`**: Public exports for scrapers and extraction services.
- **`src/scrapers/bse-scraper.ts`**: Web scraper targeting BSE India corporate disclosure endpoints.
- **`src/scrapers/nse-scraper.ts`**: Web scraper fetching announcement feeds from the National Stock Exchange of India.
- **`src/extractors/pdf-extractor.ts`**: Extracts textual content from regulatory PDF filings (Annual Reports, Quarterly Results).
- **`src/parsers/text-cleaner.ts`**: Cleans extracted text by stripping HTML tags, page headers, footers, and artifacts.
- **`src/services/scraper-service.ts`**: Orchestrates scraping, extraction, cleaning, and handing off clean filing documents to Engine E2 for persistence.
- **`tests/e4-scraper.test.ts`**: Vitest test suite validating scraper operations and text sanitization.

---

## 10. Part VII: Frontend Web Application (`frontend/`)

The frontend delivers a cinematic financial intelligence terminal engineered with **React 19**, **Vite**, **Tailwind CSS**, and **Framer Motion**.

### Core Setup & Configuration
- **`frontend/package.json`**: Frontend manifest declaring dependencies (`react`, `react-dom`, `@clerk/clerk-react`, `lucide-react`, `framer-motion`, `tailwind-merge`, `clsx`, `canvas-confetti`).
- **`frontend/vite.config.ts`**: Vite bundler configuration setting up React plugin, dev server proxying `/api` requests to backend port 3001, and production asset optimization.
- **`frontend/tailwind.config.js` & `postcss.config.js`**: Design system tokens (editorial typography, warm minimalism, orange accents `#F26522`).
- **`frontend/tsconfig.json` & `tsconfig.node.json`**: TypeScript project references for client-side React code.
- **`frontend/index.html`**: Single Page Application HTML shell with root DOM container and Google Fonts.
- **`frontend/src/main.tsx`**: React application entrypoint initializing Clerk authentication provider and rendering `App`.
- **`frontend/src/App.tsx`**: Master application router and state container managing active view navigation (Landing Page, Terminal, Blueprint Pillars, and Authentication).
- **`frontend/src/index.css`**: Global stylesheet defining custom scrollbars, animations, and Tailwind utilities.

### Blueprint Pillars & Views (`src/components/blueprint/`)
- **`CompanyFundamentals.tsx` (Screener Pillar)**: Interactive multi-period financial results dashboard. Fetches live 8-quarter P&L statements directly from MongoDB Atlas (`/api/market/fundamentals/:symbol`), displays sales growth, operating profit margins, net profits, and peer benchmarks.
- **`CompanyIntelligence.tsx` (Tickertape Pillar)**: Qualitative corporate intelligence view showing valuation multiples, financial health checklists, red flags, and shareholding patterns.
- **`ResearchTools.tsx` (Trendlyne Pillar)**: Technical and momentum toolkit featuring SWOT analysis, moving average crossovers, and delivery volume statistics.
- **`SearchTerminal3D.tsx`**: Cinematic 3D Levitation search interface with real-time ticker tape and quick-filters.

### Workbench & Evidence Verification (`src/components/`)
- **`workspace/ResearchWorkspace.tsx`**: Institutional research workbench combining search results, quarterly matrices, the Gemini AI synthesis memo, and the interactive Evidence Inspector drawer.
- **`common/CompanySelectorCombobox.tsx`**: Fast, keyboard-accessible combobox searching across all 2,644 Indian listed equities.
- **`common/InstitutionalReportView.tsx`**: Buy-side research report view formatted with investment theses, margin analyses, and clickable citation links.
- **`common/CitationEvidenceGraph.tsx`**: Interactive graph visualizing provenance connections: `Company -> Filing -> Section -> SHA-256 Digest`.

### Services, Hooks & Context
- **`src/services/marketApi.ts`**: Frontend API client communicating with `/api/market/*` endpoints for quotes, 8-quarter fundamentals, and Gemini AI synthesis.
- **`src/services/api.ts`**: API client for document search, job management, and system health.
- **`src/context/AuthContext.tsx`**: Authentication state manager integrating Clerk user tokens and roles.
- **`src/hooks/useMarketData.ts`**: Custom React hook subscribing to live market ticks and handling polling fallbacks.
- **`src/types/market.ts`**: TypeScript definitions for market indices, fundamentals, and filings.

---

## 11. Part VIII: Test Utilities & Verification Scripts (`scripts/`)

- **`scripts/test_mongo.ts`**: Comprehensive automated integration test suite. Connects to the Express API via Supertest, verifies `/api/mongo/status` ping health, validates 8-quarter retrieval for `RELIANCE`, verifies `TCS` regulatory filings, checks `INFY` filing sections, and tests integrated MongoDB fallback under market provider rate-limits.

---

## 12. Part IX: Academic Deliverables & Review Workbooks (`docs/`)

- **`docs/SPRINT_1_STUDENT_HANDBOOK.md`**: Master Markdown student handbook detailing system requirements, team allocations, algorithms, and design diagrams.
- **`docs/FinTrace_Requirements_And_Roles_Audit_Gate1.pdf` & `.html`**: Gate 1 audit document verifying the status of all 15 Functional Requirements (FR1–FR15) and 7 Non-Functional Requirements (NFR1–NFR7).
- **`docs/FinTrace_Sprint1_Student_Handbook_Gate2.pdf` & `.html`**: Compiled Gate 2 design defense handbook.
- **`docs/Chapter_4_Sprint_1_Student_Handbook_Filled.docx`**: Exact university template filled for the combined student handbook (33 tables).
- **`docs/Sprint_1_Simple_Evidence_Templates_Separate_Filled.docx`**: Exact university template filled for the separate evidence workbook (28 tables).

---

## 13. Traceability Matrix: Requirements to Source Files

| Requirement ID & Name | Primary Engine | Implementing Files & Modules | Verification Evidence |
| :--- | :---: | :--- | :--- |
| **FR1: Market Data Acquisition** | E2 / API | `backend/api/src/market-data/providers/*`, `QuoteService.ts` | Live quotes for 20+ equities via IndianAPI, Alpha Vantage, and Finnhub. |
| **FR2: Company Profile & Master Universe** | E2 | `backend/engines/e2-data/src/data/IndianCompaniesUniverse.ts`, `CompanyRepository.ts` | 2,644 Indian listed equities seeded into MongoDB Atlas `companies`. |
| **FR3: Permitted Corporate Filings** | E2 / E4 | `backend/engines/e2-data/src/repositories/FilingRepository.ts`, `filings` collection | 180 verified filings across Q1–Q4 and Annual Reports. |
| **FR4: Validation & Deduplication** | E2 | `backend/engines/e2-data/src/validation/schemaValidator.ts`, unique indexes | Unique constraints on `symbol`, `cin`, and compound index on filings. |
| **FR5: Inverted Index & Postings** | E1 | `backend/engines/e1-search/src/core/indexer.ts`, `postings.ts` | Inverted index posting lists with term frequencies and positions. |
| **FR6: Boolean & Period Search** | E1 | `backend/engines/e1-search/src/core/boolean-search.ts`, `search-engine.ts` | Linear two-pointer intersection in $O(M + N)$ with fiscal year/quarter filtering. |
| **FR7: BM25 & Top-K Ranking** | E1 | `backend/engines/e1-search/src/core/bm25.ts`, `top-k.ts` | Mathematical Okapi BM25 ranking and Min-Heap priority queue in $O(N \log K)$. |
| **FR8: Financial Screening** | E4 / Web | `frontend/src/components/blueprint/CompanyFundamentals.tsx` | Interactive Screener with P/E, ROCE, ROE, 52W High/Low, and Market Cap. |
| **FR9: Financial NLP / Query Expansion** | E4 / API | `backend/api/src/services/GeminiFinancialService.ts` | Google Gemini 2.5 Flash query expansion and intent extraction. |
| **FR10: Multi-Period Financial Results** | E2 / Web | `backend/engines/e2-data/src/seedMongo.ts`, `CompanyFundamentals.tsx` | 160 quarterly fundamental records (8 quarters) stored in MongoDB Atlas. |
| **FR11: Change Detection & Summarization** | E4 / API | `backend/api/src/services/GeminiFinancialService.ts`, `InstitutionalReportView.tsx` | AI-synthesized institutional research reports with variance commentary. |
| **FR12: Evidence Graph Linking** | E4 / Web | `frontend/src/components/common/CitationEvidenceGraph.tsx` | Visual graph linking claims to filings, quarters, and SHA-256 hashes. |
| **FR13: Source Provenance & Citations** | E4 / Web | `frontend/src/components/workspace/ResearchWorkspace.tsx` | Interactive Evidence Inspector drawer displaying exact source URLs and text. |
| **FR14: SHA-256 Cryptographic Verification**| E2 / E4 | `backend/engines/e2-data/src/ingestion/filingParser.ts`, `seedMongo.ts` | Every section stamped with SHA-256 digest verifiable via 1-click inspector. |
| **FR15: Multi-Process Isolation & IPC** | E3 | `backend/engines/e3-process/src/core/process-manager.ts`, `ipc.ts` | OS child process supervisor (`child_process.fork`) and typed IPC protocol. |

---
*Report certified and compiled by FinTrace Engineering Team for KLE Technological University Academic Review.*
