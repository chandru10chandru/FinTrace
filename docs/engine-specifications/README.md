# FinTrace Engine Specifications & Teammate Documentation

This directory contains the production technical specifications and architectural documentation for the four core FinTrace engines and system architecture.

Each document is compiled as a standalone, styled PDF for team distribution and review.

---

## Document Index & Direct File Links

### 1. Engine E1: Lexical Search & Ranking Engine
- **PDF Document**: [FinTrace_Engine_E1_Search_Specification.pdf](file:///Users/chandrakanthndu/ENG/skills.../FinTrace/docs/engine-specifications/FinTrace_Engine_E1_Search_Specification.pdf)
- **Package**: `@fintrace/e1-search` (`backend/engines/e1-search`)
- **Key Contents**:
  - Architectural role: Pure mathematical retrieval core for statutory filings.
  - Why Okapi BM25 instead of dense vector search for regulatory precision.
  - Mathematical formulation: Robertson-Spärck Jones IDF smoothing, term frequency saturation ($k_1=1.2$), and document length normalization ($b=0.75$).
  - Production code walkthrough: `bm25.ts`, `postings.ts`, `indexer.ts`, `boolean-search.ts`, `top-k.ts`.
  - Inter-engine connectivity with E2 (Data) and E3 (Process).

### 2. Engine E2: Relational Data & Persistence Engine
- **PDF Document**: [FinTrace_Engine_E2_Data_Specification.pdf](file:///Users/chandrakanthndu/ENG/skills.../FinTrace/docs/engine-specifications/FinTrace_Engine_E2_Data_Specification.pdf)
- **Package**: `@fintrace/e2-data` (`backend/engines/e2-data`)
- **Key Contents**:
  - Architectural role: Single source of truth for Indian corporate entities, statutory filings, and chunks.
  - Why Ind AS structured chunking and cryptographic SHA-256 evidence hashing were chosen.
  - Relational schema: `companies`, `filings`, `sections`, and `indexing_jobs` tables.
  - Production code walkthrough: `db.ts` (connection pooling), `filingParser.ts` (SHA-256 provenance), and repositories.
  - Inter-engine connectivity feeding E1 search and storing E4 scraper outputs.

### 3. Engine E3: Worker Process & Queue Supervision Engine
- **PDF Document**: [FinTrace_Engine_E3_Process_Specification.pdf](file:///Users/chandrakanthndu/ENG/skills.../FinTrace/docs/engine-specifications/FinTrace_Engine_E3_Process_Specification.pdf)
- **Package**: `@fintrace/e3-process` (`backend/engines/e3-process`)
- **Key Contents**:
  - Architectural role: OS-level child process management, priority task queues, and IPC supervision.
  - Why OS child processes isolate CPU-bound indexing to protect the Node.js event loop.
  - IPC protocol: `START_INDEXING`, `SHUTDOWN`, `WORKER_READY`, `PROGRESS`, `COMPLETED`, `ERROR`.
  - Production code walkthrough: `process-manager.ts`, `ipc.ts`, `queue.ts`, `scheduler.ts`, and `workers/indexer-worker.ts`.
  - Inter-engine lifecycle monitoring and health check integration with `apps/api`.

### 4. Engine E4: Exchange Scraping & Ingestion Engine
- **PDF Document**: [FinTrace_Engine_E4_Scraper_Specification.pdf](file:///Users/chandrakanthndu/ENG/skills.../FinTrace/docs/engine-specifications/FinTrace_Engine_E4_Scraper_Specification.pdf)
- **Package**: `@fintrace/e4-scraper` (`backend/engines/e4-scraper`)
- **Key Contents**:
  - Architectural role: High-concurrency extraction of public exchange announcements (BSE India & NSE India).
  - Why token bucket rate limiting (600ms per-domain delay) and 4-worker concurrency queue eliminate paid API dependencies.
  - Anti-detection resilience: Chrome browser headers, user-agent rotation, and exponential backoff with jitter.
  - Production code walkthrough: `ConcurrencyQueue.ts`, `BaseScraper.ts`, `BseAnnouncementsScraper.ts`, `NseReportsScraper.ts`, and `ReportNormalizer.ts`.
  - Synthesis pipeline: Fusing statutory disclosures with live feeds and dynamic topic graphs.

### 5. Master Architecture & Teammate Integration Guide
- **PDF Document**: [FinTrace_Master_System_Architecture_Guide.pdf](file:///Users/chandrakanthndu/ENG/skills.../FinTrace/docs/engine-specifications/FinTrace_Master_System_Architecture_Guide.pdf)
- **Scope**: Full system overview, end-to-end user query execution trace, monorepo workspaces, setup commands, and unit tests.

---

## Artifact Mirrors
All five PDFs are also mirrored in the brain artifact directory:
- [FinTrace_Engine_E1_Search_Specification.pdf](file:///Users/chandrakanthndu/.gemini/antigravity/brain/6e692221-75ea-43af-bb8b-43483ae3b31e/FinTrace_Engine_E1_Search_Specification.pdf)
- [FinTrace_Engine_E2_Data_Specification.pdf](file:///Users/chandrakanthndu/.gemini/antigravity/brain/6e692221-75ea-43af-bb8b-43483ae3b31e/FinTrace_Engine_E2_Data_Specification.pdf)
- [FinTrace_Engine_E3_Process_Specification.pdf](file:///Users/chandrakanthndu/.gemini/antigravity/brain/6e692221-75ea-43af-bb8b-43483ae3b31e/FinTrace_Engine_E3_Process_Specification.pdf)
- [FinTrace_Engine_E4_Scraper_Specification.pdf](file:///Users/chandrakanthndu/.gemini/antigravity/brain/6e692221-75ea-43af-bb8b-43483ae3b31e/FinTrace_Engine_E4_Scraper_Specification.pdf)
- [FinTrace_Master_System_Architecture_Guide.pdf](file:///Users/chandrakanthndu/.gemini/antigravity/brain/6e692221-75ea-43af-bb8b-43483ae3b31e/FinTrace_Master_System_Architecture_Guide.pdf)
