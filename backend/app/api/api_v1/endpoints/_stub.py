from fastapi import HTTPException, status


def not_implemented() -> None:
    """Raised by every placeholder route in this scaffold milestone.

    Real handlers land in Phase 1+ (see docs/hld-lld.md §5.3-5.4); this keeps
    the full planned API surface visible in Swagger ahead of that work.
    """
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Not implemented yet — scaffold milestone only.",
    )
