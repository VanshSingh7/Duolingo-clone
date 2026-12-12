from fastapi import APIRouter

from app.core.clock import set_today, today
from app.schemas.gamification import DevDateResponse, SetDateRequest

router = APIRouter(prefix="/dev", tags=["dev"])


@router.post("/set-date", response_model=DevDateResponse)
def dev_set_date(body: SetDateRequest) -> DevDateResponse:
    """Override the logical current date for streak/daily XP testing (None resets)."""
    set_today(body.date)
    return DevDateResponse(
        date=today(),
        override_active=body.date is not None,
    )
