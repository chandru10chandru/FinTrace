from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.engines.e3_process import ProcessManager
from app.routers import companies, health, jobs, market, mongo, search
from app.services.search_service import SearchEngineService


@asynccontextmanager
async def lifespan(_app: FastAPI):
    indexed = SearchEngineService.hydrate()
    print(f"[FastAPI E4:Server] E1 Inverted Index active with {indexed} searchable sections.")
    pm = ProcessManager.get_instance()
    pid = pm.ensure_worker()
    print(f"[FastAPI E3:ProcessManager] Spawned child worker process PID: {pid}")
    try:
        yield
    finally:
        print("[FastAPI E4:Server] Gracefully shutting down E3 child worker...")
        pm.terminate()


app = FastAPI(
    title="FinTrace API (FastAPI Backend 2)",
    version="1.0.0",
    description="Python 3.13 + FastAPI parallel backend implementing Engines E1 (DSA), E2 (DBMS), E3 (OS), and E4 (Web/Scraper).",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api", tags=["Health & OS"])
app.include_router(companies.router, prefix="/api", tags=["Companies"])
app.include_router(search.router, prefix="/api", tags=["Search E1"])
app.include_router(jobs.router, prefix="/api", tags=["Jobs & OS E3"])
app.include_router(mongo.router, prefix="/api", tags=["MongoDB E2"])
app.include_router(market.router, prefix="/api", tags=["Market Data E4"])
