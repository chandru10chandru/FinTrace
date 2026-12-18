from dataclasses import dataclass
from typing import Any, Dict, List


@dataclass
class IpcEnvelope:
    type: str
    job_id: int | None = None
    payload: Dict[str, Any] | None = None
    sections: List[Dict[str, Any]] | None = None
