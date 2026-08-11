from fastapi import APIRouter

from app.api.api_v1.endpoints import (
    applications,
    auth,
    jobs,
    matches,
    notification_preferences,
    profile,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(profile.router, prefix="/profile", tags=["profile"])
api_router.include_router(jobs.router, prefix="/jobs", tags=["jobs"])
api_router.include_router(matches.router, prefix="/matches", tags=["matches"])
api_router.include_router(applications.router, prefix="/applications", tags=["applications"])
api_router.include_router(
    notification_preferences.router,
    prefix="/notification-preferences",
    tags=["notification-preferences"],
)
