# Engine Interaction Model

```mermaid
flowchart TD
    Client["React Frontend (apps/web)"] -->|"REST (JSON)"| API["Express API (apps/api)"]
    API -->|"Search Queries"| E1["E1 Search Engine (DSA)"]
    API -->|"SQL CRUD"| E2["E2 Data Engine (DBMS)"]
    API -->|"Task Dispatch"| E3["E3 Process Engine (OS)"]
    E2 -->|"pg.Pool"| Postgres[("PostgreSQL 16")]
    E3 -->|"IPC Fork"| Worker["Worker Process"]
    Worker -->|"Batch Index"| E1
```
