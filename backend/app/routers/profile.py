from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.clock import today
from app.database import get_db
from app.deps import get_current_user
from app.models.course import Course
from app.models.progress import (
    Achievement,
    DailyXP,
    UserAchievement,
    UserLessonAttempt,
    UserSkillProgress,
)
from app.models.user import User
from app.schemas.gamification import ProfileAchievement, ProfileResponse
from app.schemas.user import CourseSummary
from app.services.hearts import MAX_HEARTS, refresh_hearts
from app.services.streak import effective_streak

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("", response_model=ProfileResponse)
def get_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ProfileResponse:
    """Return detailed learner profile stats and achievement unlock status."""
    hearts, _ = refresh_hearts(current_user)
    today_xp = (
        db.scalar(
            select(DailyXP.xp).where(
                DailyXP.user_id == current_user.id,
                DailyXP.date == today(),
            )
        )
        or 0
    )
    lessons_completed = (
        db.scalar(
            select(func.count(UserLessonAttempt.id)).where(
                UserLessonAttempt.user_id == current_user.id
            )
        )
        or 0
    )
    total_crowns = (
        db.scalar(
            select(func.coalesce(func.sum(UserSkillProgress.crowns), 0)).where(
                UserSkillProgress.user_id == current_user.id
            )
        )
        or 0
    )

    active_course = (
        db.get(Course, current_user.active_course_id)
        if current_user.active_course_id is not None
        else None
    )

    all_achievements = db.scalars(
        select(Achievement).order_by(Achievement.id)
    ).all()
    unlocked_rows = db.scalars(
        select(UserAchievement).where(UserAchievement.user_id == current_user.id)
    ).all()
    unlocked_by_id = {ua.achievement_id: ua.unlocked_at for ua in unlocked_rows}

    achievements = [
        ProfileAchievement(
            code=ach.code,
            title=ach.title,
            description=ach.description,
            icon=ach.icon,
            unlocked=ach.id in unlocked_by_id,
            unlocked_at=unlocked_by_id.get(ach.id),
        )
        for ach in all_achievements
    ]

    return ProfileResponse(
        user_id=current_user.id,
        username=current_user.username,
        email=current_user.email,
        auth_provider=current_user.auth_provider,
        avatar=current_user.avatar,
        created_at=current_user.created_at,
        xp_total=current_user.xp_total,
        today_xp=today_xp,
        gems=current_user.gems,
        daily_goal_xp=current_user.daily_goal_xp,
        streak_count=effective_streak(current_user),
        hearts=hearts,
        max_hearts=MAX_HEARTS,
        lessons_completed=lessons_completed,
        total_crowns=int(total_crowns),
        active_course=(
            CourseSummary.model_validate(active_course) if active_course else None
        ),
        achievements=achievements,
    )
