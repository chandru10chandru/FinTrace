from datetime import datetime, timezone
from threading import Lock
from typing import Any, Dict, Optional


class JobRepository:
    """Thread-safe Job Repository storing background IPC jobs."""

    _lock = Lock()
    _jobs: Dict[int, Dict[str, Any]] = {}
    _next_id = 2000

    @classmethod
    def create(cls, job_type: str, payload: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        with cls._lock:
            job_id = cls._next_id
            cls._next_id += 1
            job = {
                "id": job_id,
                "job_type": job_type,
                "status": "PENDING",
                "progress": 0,
                "payload": payload or {},
                "result": None,
                "error_message": None,
                "worker_pid": None,
                "started_at": None,
                "completed_at": None,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
            cls._jobs[job_id] = job
            return dict(job)

    @classmethod
    def find_by_id(cls, job_id: int) -> Optional[Dict[str, Any]]:
        with cls._lock:
            job = cls._jobs.get(job_id)
            return dict(job) if job else None

    @classmethod
    def mark_running(cls, job_id: int, worker_pid: int) -> None:
        with cls._lock:
            if job_id in cls._jobs:
                cls._jobs[job_id]["status"] = "RUNNING"
                cls._jobs[job_id]["worker_pid"] = worker_pid
                cls._jobs[job_id]["started_at"] = datetime.now(timezone.utc).isoformat()

    @classmethod
    def update_progress(cls, job_id: int, progress: int) -> None:
        with cls._lock:
            if job_id in cls._jobs:
                cls._jobs[job_id]["progress"] = progress

    @classmethod
    def complete(cls, job_id: int, result: Optional[Dict[str, Any]] = None) -> None:
        with cls._lock:
            if job_id in cls._jobs:
                cls._jobs[job_id]["status"] = "COMPLETED"
                cls._jobs[job_id]["progress"] = 100
                cls._jobs[job_id]["result"] = result or {}
                cls._jobs[job_id]["completed_at"] = datetime.now(timezone.utc).isoformat()

    @classmethod
    def fail(cls, job_id: int, error_message: str) -> None:
        with cls._lock:
            if job_id in cls._jobs:
                cls._jobs[job_id]["status"] = "FAILED"
                cls._jobs[job_id]["error_message"] = error_message
                cls._jobs[job_id]["completed_at"] = datetime.now(timezone.utc).isoformat()
