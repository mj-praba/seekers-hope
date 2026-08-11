from fastapi import APIRouter

from app.api.api_v1.endpoints._stub import not_implemented

router = APIRouter()


@router.post("/signup")
def signup() -> None:
    not_implemented()


@router.post("/login")
def login() -> None:
    not_implemented()


@router.post("/refresh")
def refresh() -> None:
    not_implemented()
