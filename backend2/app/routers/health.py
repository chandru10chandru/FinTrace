import os
import platform
import sys
import time
from datetime import datetime, timezone
from fastapi import APIRouter, Body
from pydantic import BaseModel, Field
from app.engines.e2_data import check_pg_connection
from app.engines.e3_process import ProcessManager, run_os_sync_demo
from app.services.search_service import SearchEngineService


class OsSyncDemoRequest(BaseModel):
    threads: int = Field(default=4, ge=2, le=8, description="Number of concurrent POSIX OS threads")
    iterations: int = Field(default=1000, ge=100, le=5000, description="Shared counter increments per thread")
    useMutex: bool = Field(
        default=True,
        description="Set false to demonstrate a real OS Lost-Update Race Condition; set true to enforce Mutex + Semaphore synchronization",
    )

router = APIRouter()
_BOOT_TIME = time.time()


@router.get("/health")
def get_health():
    pg_ok = check_pg_connection()
    stats = SearchEngineService.get_instance().get_stats()
    worker = ProcessManager.get_instance().get_status()
    return {
        "status": "HEALTHY" if pg_ok else "DEGRADED",
        "runtime": "Python + FastAPI",
        "runtimeVersion": f"Python {sys.version.split()[0]}",
        "parentPid": os.getpid(),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "services": {
            "database": {"status": "UP" if pg_ok else "DOWN", "engine": "PostgreSQL"},
            "searchEngine": {
                "status": "UP" if SearchEngineService.is_ready() else "INITIALIZING",
                "totalIndexedSections": stats["totalDocuments"],
            },
            "processWorker": {"status": worker["status"], "pid": worker["pid"]},
        },
    }


@router.get("/os/telemetry")
def get_os_telemetry():
    worker = ProcessManager.get_instance().get_status()
    return {
        "success": True,
        "runtime": "Python + FastAPI",
        "runtimeVersion": f"Python {sys.version.split()[0]}",
        "platform": f"{platform.system().lower()} {platform.machine()}",
        "cpuCores": os.cpu_count() or 1,
        "parentPid": os.getpid(),
        "workerProcess": {
            "pid": worker["pid"],
            "status": worker["status"],
            "ipcChannel": "Unix Duplex Pipe (multiprocessing.Process)",
        },
        "threadingAndSync": {
            "threadModel": "POSIX threading.Thread (kernel TIDs)",
            "sharedMemory": "Shared Namespace + threading.Lock Mutex + Semaphore(4)",
            "primitives": [
                "POSIX threading.Lock (Mutex)",
                "threading.Semaphore (4 permits)",
                "threading.Condition Bounded Queue",
                "multiprocessing.Pipe IPC",
            ],
        },
        "resources": {
            "rssMb": 64.0,
            "heapUsedMb": 32.0,
            "cpuUserMs": round(os.times().user * 1000),
            "cpuSystemMs": round(os.times().system * 1000),
            "uptimeSec": round(time.time() - _BOOT_TIME),
        },
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@router.post(
    "/os/sync-demo",
    summary="OS Synchronization Demo: Mutex Lock vs Unprotected Race Condition",
    openapi_extra={
        "requestBody": {
            "content": {
                "application/json": {
                    "examples": {
                        "os_race_bug": {
                            "summary": "1. OS Mistake (useMutex=false -> Lost Updates / Race Condition)",
                            "value": {"threads": 4, "iterations": 1000, "useMutex": False},
                        },
                        "os_mutex_fixed": {
                            "summary": "2. OS Fixed (useMutex=true -> Mutex & Semaphore Protected)",
                            "value": {"threads": 4, "iterations": 1000, "useMutex": True},
                        },
                    }
                }
            }
        }
    },
)
def post_os_sync_demo(payload: OsSyncDemoRequest = Body(default=OsSyncDemoRequest())):
    data = run_os_sync_demo(
        thread_count=payload.threads,
        iterations_per_thread=payload.iterations,
        use_mutex=payload.useMutex,
    )
    return {"success": True, "data": data}
