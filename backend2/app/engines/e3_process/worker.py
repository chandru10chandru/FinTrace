import os
import time
from multiprocessing.connection import Connection
from app.engines.e1_search import DocumentMetadata, InvertedIndex


def worker_main(conn: Connection) -> None:
    """Isolated Child OS Process target communicating over Unix multiprocessing.Pipe."""
    pid = os.getpid()
    conn.send({"type": "WORKER_READY", "pid": pid})

    while True:
        try:
            msg = conn.recv()
        except EOFError:
            break

        msg_type = msg.get("type")
        if msg_type == "SHUTDOWN":
            break

        if msg_type == "START_INDEXING":
            job_id = msg["jobId"]
            sections = msg.get("sections", [])
            start = time.perf_counter()
            try:
                index = InvertedIndex()
                total_tokens = 0
                total = max(1, len(sections))
                for i, sec in enumerate(sections):
                    content = sec.get("content", "")
                    total_tokens += len(InvertedIndex.tokenize(content))
                    index.add_document(
                        DocumentMetadata(
                            id=int(sec.get("id", i + 1)),
                            companySymbol=sec.get("companySymbol", "UNKNOWN"),
                            companyName=sec.get("companyName", "Unknown"),
                            filingTitle=sec.get("filingTitle", "Filing"),
                            fiscalYear=sec.get("fiscalYear", "FY24"),
                            publicationDate=sec.get("publicationDate", "2024-05-15"),
                            sectionNumber=int(sec.get("sectionNumber", 1)),
                            sectionTitle=sec.get("sectionTitle", "Section"),
                            content=content,
                            sha256Hash=sec.get("sha256Hash", ""),
                        )
                    )
                    progress = round(((i + 1) / total) * 100)
                    conn.send({"type": "PROGRESS", "jobId": job_id, "progress": progress})
                    time.sleep(0.015)

                duration_ms = round((time.perf_counter() - start) * 1000)
                avg_tokens = round(total_tokens / total) if sections else 0
                conn.send(
                    {
                        "type": "COMPLETED",
                        "jobId": job_id,
                        "result": {
                            "totalIndexed": len(sections),
                            "durationMs": duration_ms,
                            "avgTokensPerDoc": avg_tokens,
                            "workerPid": pid,
                        },
                    }
                )
            except Exception as exc:
                conn.send({"type": "ERROR", "jobId": job_id, "error": str(exc)})
