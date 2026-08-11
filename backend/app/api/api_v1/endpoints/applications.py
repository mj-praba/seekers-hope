from fastapi import APIRouter

from app.api.api_v1.endpoints._stub import not_implemented

router = APIRouter()


@router.get("")
def list_applications() -> None:
    not_implemented()


@router.post("")
def create_application() -> None:
    not_implemented()


@router.patch("/{application_id}")
def update_application(application_id: str) -> None:
    not_implemented()


@router.delete("/{application_id}")
def delete_application(application_id: str) -> None:
    not_implemented()
