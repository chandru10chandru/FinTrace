import multiprocessing
import threading
from multiprocessing.connection import Connection
from typing import Any, Dict, List, Optional
from app.engines.e2_data.repositories import JobRepository
from .worker import worker_main


class ProcessManager:
    """OS Supervisor spawning an isolated child process with Unix Pipe IPC."""

    _instance: Optional["ProcessManager"] = None

    def __init__(self) -> None:
        self._ctx = multiprocessing.get_context("spawn")
        self._process: Optional[multiprocessing.Process] = None
        self._parent_conn: Optional[Connection] = None
        self._listener_thread: Optional[threading.Thread] = None
        self._status = "STOPPED"
        self._send_lock = threading.Lock()

    @classmethod
    def get_instance(cls) -> "ProcessManager":
        if cls._instance is None:
            cls._instance = ProcessManager()
        return cls._instance

    def ensure_worker(self) -> Optional[int]:
        if self._process is not None and self._process.is_alive():
            return self._process.pid

        parent_conn, child_conn = self._ctx.Pipe(duplex=True)
        self._parent_conn = parent_conn
        self._status = "STARTING"
        self._process = self._ctx.Process(target=worker_main, args=(child_conn,), daemon=True)
        self._process.start()
        child_conn.close()

        self._listener_thread = threading.Thread(target=self._listen_loop, daemon=True)
        self._listener_thread.start()
        return self._process.pid

    def _listen_loop(self) -> None:
        while self._parent_conn is not None:
            try:
                if not self._parent_conn.poll(0.2):
                    if self._process is None or not self._process.is_alive():
                        break
                    continue
                msg = self._parent_conn.recv()
            except (EOFError, OSError, ValueError):
                break

            msg_type = msg.get("type")
            if msg_type == "WORKER_READY":
                self._status = "IDLE"
                print(f"[FastAPI E3:ProcessManager] Worker ready. OS PID: {msg.get('pid')}")
            elif msg_type == "PROGRESS":
                JobRepository.update_progress(msg["jobId"], msg["progress"])
            elif msg_type == "COMPLETED":
                self._status = "IDLE"
                JobRepository.complete(msg["jobId"], msg.get("result"))
            elif msg_type == "ERROR":
                self._status = "IDLE"
                JobRepository.fail(msg["jobId"], msg.get("error", "Worker error"))

    def dispatch_indexing_task(self, job_id: int, sections: List[Dict[str, Any]]) -> None:
        pid = self.ensure_worker()
        if pid is None or self._parent_conn is None:
            raise RuntimeError("Failed to spawn E3 worker process")

        self._status = "BUSY"
        JobRepository.mark_running(job_id, pid)
        with self._send_lock:
            self._parent_conn.send({"type": "START_INDEXING", "jobId": job_id, "sections": sections})

    def get_status(self) -> Dict[str, Any]:
        alive = self._process is not None and self._process.is_alive()
        return {
            "status": self._status if alive else "TERMINATED",
            "pid": self._process.pid if alive else None,
        }

    def terminate(self) -> None:
        if self._process is not None and self._process.is_alive():
            try:
                with self._send_lock:
                    if self._parent_conn:
                        self._parent_conn.send({"type": "SHUTDOWN"})
            except Exception:
                pass
            self._process.join(timeout=0.5)
            if self._process.is_alive():
                self._process.kill()
        if self._parent_conn is not None:
            try:
                self._parent_conn.close()
            except Exception:
                pass
            self._parent_conn = None
        self._process = None
        self._status = "TERMINATED"
