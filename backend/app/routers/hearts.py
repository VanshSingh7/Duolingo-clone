from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.clock import utcnow
from app.database import get_db
from app.deps import get_current_user
from app.models.user import User
from app.schemas.gamification import HeartRefillRequest, HeartRefillResponse
from app.services.hearts import MAX_HEARTS, REFILL_COST_GEMS, refresh_hearts

router = APIRouter(prefix="/hearts", tags=["hearts"])


@router.post("/refill", response_model=HeartRefillResponse)
def refill_hearts(
    body: HeartRefillRequest | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> HeartRefillResponse:
    """Refill hearts to full in exchange for gems."""
    req = body or HeartRefillRequest()
    refresh_hearts(current_user)
    if not req.mid_lesson and current_user.hearts >= MAX_HEARTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Hearts are already full",
        )
    if current_user.gems < REFILL_COST_GEMS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Not enough gems (need {REFILL_COST_GEMS})",
        )

    current_user.gems -= REFILL_COST_GEMS
    current_user.hearts = MAX_HEARTS
    current_user.hearts_updated_at = utcnow()
    db.commit()
    db.refresh(current_user)

    return HeartRefillResponse(
        hearts=current_user.hearts,
        max_hearts=MAX_HEARTS,
        gems=current_user.gems,
        gems_spent=REFILL_COST_GEMS,
    )
