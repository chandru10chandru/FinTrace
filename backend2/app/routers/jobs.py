from datetime import datetime, timezone
from fastapi import APIRouter, Body, HTTPException
from app.engines.e2_data.repositories import JobRepository
from app.engines.e3_process import ProcessManager
from app.services.search_service import SearchEngineService

router = APIRouter()


@router.post("/jobs/reindex", status_code=202)
def trigger_reindex(payload: dict = Body(default={})):
    job = JobRepository.create(
        "REINDEX_SEARCH",
        {
            "triggeredAt": datetime.now(timezone.utc).isoformat(),
            "source": payload.get("source", "api_manual_trigger"),
        },
    )
    sections = SearchEngineService.get_loaded_sections()[:25]
    pm = ProcessManager.get_instance()
    pm.dispatch_indexing_task(job["id"], sections)
    worker = pm.get_status()
    return {
        "success": True,
        "message": "Indexing task accepted and dispatched to background OS worker process via Pipe IPC.",
        "data": {
            "jobId": job["id"],
            "status": "PENDING",
            "workerPid": worker["pid"],
            "totalSections": len(sections),
        },
    }


@router.get("/jobs/{job_id}")
def get_job_by_id(job_id: int):
    job = JobRepository.find_by_id(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job with ID {job_id} not found")
    return {"success": True, "data": job}
