from fastapi import APIRouter

from app.api.api_v1.endpoints._stub import not_implemented

router = APIRouter()


@router.get("")
def list_jobs() -> None:
    not_implemented()


@router.get("/{job_id}")
def get_job(job_id: str) -> None:
    not_implemented()
