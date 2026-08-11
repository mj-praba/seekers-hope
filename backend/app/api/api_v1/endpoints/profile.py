from fastapi import APIRouter

from app.api.api_v1.endpoints._stub import not_implemented

router = APIRouter()


@router.get("")
def get_profile() -> None:
    not_implemented()


@router.put("")
def update_profile() -> None:
    not_implemented()
