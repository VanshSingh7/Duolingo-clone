from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.clock import today
from app.database import get_db
from app.deps import get_current_user
from app.models.course import Course
from app.models.progress import DailyXP
from app.models.user import User
from app.schemas.user import CourseSummary, MeResponse, SwitchCourseRequest
from app.services.hearts import MAX_HEARTS, refresh_hearts
from app.services.streak import effective_streak

router = APIRouter(prefix="/me", tags=["me"])


def build_me_response(db: Session, user: User) -> MeResponse:
    hearts, next_heart_in_sec = refresh_hearts(user)
    courses = list(db.scalars(select(Course).order_by(Course.id)).all())
    course_map = {c.id: c for c in courses}

    active_course = course_map.get(user.active_course_id) if user.active_course_id else None
    if active_course is None and courses:
        active_course = courses[0]
        user.active_course_id = active_course.id
        db.commit()
        db.refresh(user)

    today_xp = (
        db.scalar(
            select(DailyXP.xp).where(
                DailyXP.user_id == user.id, DailyXP.date == today()
            )
        )
        or 0
    )

    return MeResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        auth_provider=user.auth_provider,
        avatar=user.avatar,
        active_course_id=user.active_course_id,
        active_course=(
            CourseSummary.model_validate(active_course) if active_course else None
        ),
        courses=[CourseSummary.model_validate(c) for c in courses],
        xp_total=user.xp_total,
        today_xp=today_xp,
        gems=user.gems,
        daily_goal_xp=user.daily_goal_xp,
        streak_count=effective_streak(user),
        hearts=hearts,
        max_hearts=MAX_HEARTS,
        next_heart_in_sec=next_heart_in_sec,
    )


@router.get("", response_model=MeResponse)
def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MeResponse:
    """Return the authenticated user's live stats, active course, and available courses."""
    return build_me_response(db, current_user)


@router.post("/course", response_model=MeResponse)
def switch_course(
    body: SwitchCourseRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> MeResponse:
    """Switch the authenticated user's active course."""
    course = db.get(Course, body.course_id)
    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Course not found",
        )

    current_user.active_course_id = course.id
    db.commit()
    db.refresh(current_user)
    return build_me_response(db, current_user)
