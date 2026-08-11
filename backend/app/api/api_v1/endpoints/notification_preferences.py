from fastapi import APIRouter

from app.api.api_v1.endpoints._stub import not_implemented

router = APIRouter()


@router.get("")
def get_notification_preferences() -> None:
    not_implemented()


@router.put("")
def update_notification_preferences() -> None:
    not_implemented()
