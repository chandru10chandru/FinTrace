import os
import threading
import time
from typing import Any, Dict, List


class BoundedProducerConsumerQueue:
    """Classic OS Producer-Consumer queue guarded by Condition variable + Mutex Lock."""

    def __init__(self, capacity: int = 8) -> None:
        self.capacity = capacity
        self._buffer: List[Any] = []
        self._cond = threading.Condition()

    def produce(self, item: Any) -> None:
        with self._cond:
            while len(self._buffer) >= self.capacity:
                self._cond.wait()
            self._buffer.append(item)
            self._cond.notify_all()

    def consume(self) -> Any:
        with self._cond:
            while not self._buffer:
                self._cond.wait()
            item = self._buffer.pop(0)
            self._cond.notify_all()
            return item


def run_os_sync_demo(
    thread_count: int = 4,
    iterations_per_thread: int = 1000,
    use_mutex: bool = True,
) -> Dict[str, Any]:
    """
    Runs a real multi-threaded OS synchronization test using POSIX threads,
    threading.Lock (Mutex), threading.Semaphore(4), and kernel native Thread IDs.
    Set use_mutex=False to realistically reproduce Lost-Update Race Conditions across threads.
    """
    start = time.perf_counter()
    mutex = threading.Lock()
    semaphore = threading.Semaphore(thread_count)
    shared_counter = {"value": 0}
    timeline: List[Dict[str, Any]] = []
    thread_ids: List[int] = []
    timeline_lock = threading.Lock()
    barrier = threading.Barrier(thread_count)

    def elapsed_ms() -> int:
        return max(0, round((time.perf_counter() - start) * 1000))

    def _critical_increment(tid: int, role: str) -> None:
        start_val = shared_counter["value"]
        with timeline_lock:
            timeline.append(
                {
                    "threadId": tid,
                    "role": role,
                    "action": "ACQUIRED_MUTEX" if use_mutex else "UNPROTECTED_READ",
                    "counterValue": start_val,
                    "elapsedMs": elapsed_ms(),
                }
            )

        for i in range(iterations_per_thread):
            cur = shared_counter["value"]
            # Simulate realistic context switch between read and write (yields OS thread)
            if not use_mutex and i % 4 == 0:
                time.sleep(0.00001)
            shared_counter["value"] = cur + 1

        end_val = shared_counter["value"]
        with timeline_lock:
            timeline.append(
                {
                    "threadId": tid,
                    "role": role,
                    "action": "CRITICAL_SECTION",
                    "counterValue": end_val,
                    "elapsedMs": elapsed_ms(),
                }
            )
            timeline.append(
                {
                    "threadId": tid,
                    "role": role,
                    "action": "RELEASED_MUTEX" if use_mutex else "UNPROTECTED_WRITE",
                    "counterValue": end_val,
                    "elapsedMs": elapsed_ms(),
                }
            )

    def worker_task(idx: int) -> None:
        native_tid = threading.get_native_id()
        role = f"POSIX-Thread-{idx + 1}"
        with timeline_lock:
            thread_ids.append(native_tid)
            timeline.append(
                {
                    "threadId": native_tid,
                    "role": role,
                    "action": "SPAWNED",
                    "counterValue": 0,
                    "elapsedMs": elapsed_ms(),
                }
            )

        # Synchronize thread launch so all threads race at the exact same instant
        try:
            barrier.wait(timeout=2.0)
        except threading.BrokenBarrierError:
            pass

        if use_mutex:
            with semaphore:
                with mutex:
                    _critical_increment(native_tid, role)
        else:
            _critical_increment(native_tid, role)

    threads = [threading.Thread(target=worker_task, args=(i,), daemon=True) for i in range(thread_count)]
    for t in threads:
        t.start()
    for t in threads:
        t.join()

    duration_ms = max(1, round((time.perf_counter() - start) * 1000))
    expected = thread_count * iterations_per_thread
    actual = shared_counter["value"]
    race_errors = abs(expected - actual)

    timeline.sort(key=lambda e: (e["elapsedMs"], e["counterValue"]))
    indexed_timeline = [{"seq": i + 1, **ev} for i, ev in enumerate(timeline)]

    return {
        "status": "SYNCHRONIZED_OK" if race_errors == 0 else "RACE_CONDITION_LOST_UPDATES",
        "useMutex": use_mutex,
        "runtime": f"Python {os.sys.version.split()[0]} (POSIX threading.Thread + Lock + Semaphore)",
        "parentPid": os.getpid(),
        "threadCount": thread_count,
        "threadIds": sorted(thread_ids),
        "syncMechanism": (
            "POSIX threading.Lock (Mutex) + threading.Semaphore(4)"
            if use_mutex
            else "NO LOCK (Unprotected Shared Read-Modify-Write Race Condition)"
        ),
        "sharedMemoryTest": {
            "iterationsPerThread": iterations_per_thread,
            "expectedTotal": expected,
            "actualTotal": actual,
            "raceErrors": race_errors,
            "durationMs": duration_ms,
        },
        "semaphoreState": {
            "maxPermits": thread_count,
            "availablePermits": thread_count,
            "activePermits": 0,
            "waitingCount": 0,
            "totalWaits": 0,
        },
        "mutexState": {
            "locked": False,
            "lockHolder": None,
            "waitingCount": 0,
            "totalAcquisitions": thread_count if use_mutex else 0,
        },
        "timeline": indexed_timeline,
    }
