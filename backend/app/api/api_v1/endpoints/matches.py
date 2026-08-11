from fastapi import APIRouter

from app.api.api_v1.endpoints._stub import not_implemented

router = APIRouter()


@router.get("")
def list_matches() -> None:
    not_implemented()


@router.get("/{match_id}")
def get_match(match_id: str) -> None:
    not_implemented()
