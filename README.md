# FinTrace

> **Financial Intelligence, Temporal Analysis & Evidence Graph**  
> Multi-Process Search Engine with Persistent Index for Indian Listed Companies..

---

## Architecture Overview

FinTrace is organized into three decoupled backend engine modules and one unified web application:

- **E1: `engines/e1-search/` (DSA)**: Inverted index, sorted posting lists, BM25 lexical ranking, and Top-K retrieval heap.
- **E2: `engines/e2-data/` (DBMS)**: Relational PostgreSQL schemas, migrations, seed data, repositories, and parameterized persistence.
- **E3: `engines/e3-process/` (OS)**: Process manager, Node.js `child_process.fork` worker isolation, structured IPC messaging, and job lifecycle supervision.
- **E4: Web Application (Web Technology)**:
  - `apps/api/`: Node.js + Express + TypeScript REST API coordinating E1, E2, and E3.
  - `apps/web/`: React + TypeScript + Vite + Tailwind CSS Research Console.

---

## Getting Started

### 1. Database Setup
```bash
docker compose up -d
npm install
npm run db:setup
```

### 2. Run Verification Tests
```bash
npm test
```

### 3. Run Development Servers
```bash
npm run dev
```

- Web UI: `http://localhost:5173`
- API Server: `http://localhost:3001`

