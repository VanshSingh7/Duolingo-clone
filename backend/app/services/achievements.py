from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.progress import Achievement, UserAchievement, UserLessonAttempt
from app.models.user import User


def evaluate_achievements(
    db: Session,
    user: User,
    *,
    last_lesson_mistakes: int | None = None,
) -> list[Achievement]:
    """Check achievement rules for user, insert any newly unlocked ones, and return them."""
    unlocked_ids = set(
        db.scalars(
            select(UserAchievement.achievement_id).where(
                UserAchievement.user_id == user.id
            )
        ).all()
    )

    achievements_by_code = {
        ach.code: ach for ach in db.scalars(select(Achievement)).all()
    }
    if not achievements_by_code:
        return []

    attempts_count = (
        db.scalar(
            select(func.count(UserLessonAttempt.id)).where(
                UserLessonAttempt.user_id == user.id
            )
        )
        or 0
    )
    has_perfect = (
        last_lesson_mistakes == 0
        or db.scalar(
            select(UserLessonAttempt.id)
            .where(
                UserLessonAttempt.user_id == user.id,
                UserLessonAttempt.mistakes == 0,
            )
            .limit(1)
        )
        is not None
    )

    rules: dict[str, bool] = {
        "first_lesson": attempts_count >= 1,
        "xp_100": user.xp_total >= 100,
        "streak_7": user.streak_count >= 7,
        "perfect_lesson": has_perfect,
    }

    newly_unlocked: list[Achievement] = []
    for code, satisfied in rules.items():
        if not satisfied:
            continue
        ach = achievements_by_code.get(code)
        if ach is None or ach.id in unlocked_ids:
            continue
        db.add(UserAchievement(user_id=user.id, achievement_id=ach.id))
        unlocked_ids.add(ach.id)
        newly_unlocked.append(ach)

    return newly_unlocked
