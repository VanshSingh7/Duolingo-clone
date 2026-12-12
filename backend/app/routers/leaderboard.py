from datetime import timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.core.clock import today
from app.database import get_db
from app.deps import get_current_user
from app.models.progress import DailyXP
from app.models.user import User
from app.schemas.gamification import LeaderboardEntry, LeaderboardResponse
from app.services.streak import effective_streak

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])


@router.get("", response_model=LeaderboardResponse)
def get_leaderboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LeaderboardResponse:
    """Return users ranked by 7-day rolling DailyXP."""
    end_date = today()
    start_date = end_date - timedelta(days=6)

    weekly_xp_expr = func.coalesce(func.sum(DailyXP.xp), 0).label("weekly_xp")
    rows = db.execute(
        select(User, weekly_xp_expr)
        .outerjoin(
            DailyXP,
            and_(
                DailyXP.user_id == User.id,
                DailyXP.date >= start_date,
                DailyXP.date <= end_date,
            ),
        )
        .group_by(User.id)
        .order_by(weekly_xp_expr.desc(), User.xp_total.desc(), User.id.asc())
    ).all()

    entries: list[LeaderboardEntry] = []
    current_user_rank: int | None = None

    for idx, (user, weekly_xp) in enumerate(rows, start=1):
        is_me = user.id == current_user.id
        if is_me:
            current_user_rank = idx
        entries.append(
            LeaderboardEntry(
                rank=idx,
                user_id=user.id,
                username=user.username,
                avatar=user.avatar,
                weekly_xp=int(weekly_xp),
                xp_total=user.xp_total,
                streak_count=effective_streak(user, end_date),
                is_current_user=is_me,
            )
        )

    return LeaderboardResponse(
        period_start=start_date,
        period_end=end_date,
        current_user_rank=current_user_rank,
        entries=entries,
    )
