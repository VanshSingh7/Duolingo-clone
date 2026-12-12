from datetime import timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.clock import today, utcnow
from app.models.course import Course, Lesson, Skill, Unit
from app.models.progress import (
    Achievement,
    DailyXP,
    UserAchievement,
    UserLessonAttempt,
    UserSkillProgress,
)
from app.models.user import User

# (username, avatar_emoji, course_lang, streak_count, daily_xp_last_7_days)
LEADERBOARD_USERS: list[tuple[str, str, str, int, list[int]]] = [
    ("aarav_sharma", "🦊", "es", 14, [60, 50, 55, 45, 70, 50, 55]),
    ("haruka_sato", "🦁", "fr", 11, [45, 55, 40, 60, 50, 45, 50]),
    ("aria_chen", "🐼", "es", 9, [50, 40, 45, 50, 40, 55, 35]),
    ("minjun_kim", "🦉", "es", 12, [35, 45, 50, 40, 45, 35, 40]),
    ("ananya_iyer", "🐰", "fr", 7, [40, 35, 30, 45, 40, 35, 35]),
    ("kenji_tanaka", "🐯", "es", 8, [30, 40, 35, 30, 40, 30, 35]),
    ("mei_lin", "🦋", "fr", 6, [25, 35, 40, 30, 35, 25, 30]),
    ("rohan_patel", "🐻", "es", 5, [30, 25, 30, 35, 25, 30, 25]),
    ("seoyeon_park", "🐝", "es", 6, [20, 30, 25, 30, 25, 25, 25]),
    ("thao_nguyen", "🐸", "fr", 4, [25, 20, 25, 20, 30, 20, 20]),
    ("priya_nair", "🦄", "es", 5, [20, 25, 20, 25, 20, 20, 20]),
    ("wei_zhang", "🐨", "fr", 3, [15, 20, 25, 15, 25, 20, 15]),
    ("hana_suzuki", "🐙", "es", 4, [20, 15, 20, 15, 20, 15, 20]),
    ("arjun_verma", "🐢", "es", 3, [15, 15, 20, 20, 15, 15, 15]),
    ("jihye_lee", "🐧", "fr", 2, [10, 20, 15, 15, 15, 15, 10]),
    ("kabir_mehta", "🐶", "es", 2, [15, 10, 15, 10, 15, 15, 10]),
    ("siti_rahman", "🐱", "fr", 3, [10, 15, 10, 15, 10, 10, 10]),
    ("yuto_nakamura", "🐵", "es", 1, [5, 5, 5, 0, 5, 0, 5]),
    ("diya_kapoor", "🐥", "fr", 1, [0, 5, 0, 5, 0, 0, 0]),
    ("samir_ali", "🐳", "es", 1, [0, 0, 5, 0, 0, 0, 0]),
]


def _seed_demo_learner(
    db: Session,
    spanish: Course,
    achievements: dict[str, Achievement],
) -> None:
    if db.scalar(select(User.id).where(User.username == "demo_learner")) is not None:
        return

    current_day = today()
    now = utcnow()
    demo_daily = [25, 30, 35, 20, 35]  # 5-day streak summing to 145 XP
    total_xp = sum(demo_daily)

    user = User(
        username="demo_learner",
        auth_provider="guest",
        avatar="🦉",
        active_course_id=spanish.id,
        xp_total=total_xp,
        gems=650,
        daily_goal_xp=20,
        streak_count=len(demo_daily),
        streak_last_date=current_day,
        hearts=5,
        hearts_updated_at=now,
    )
    db.add(user)
    db.flush()

    for offset, xp in enumerate(reversed(demo_daily)):
        db.add(DailyXP(user_id=user.id, date=current_day - timedelta(days=offset), xp=xp))

    unit_1 = db.scalar(
        select(Unit).where(Unit.course_id == spanish.id, Unit.position == 1)
    )
    if unit_1 is not None:
        skills = list(
            db.scalars(
                select(Skill).where(Skill.unit_id == unit_1.id).order_by(Skill.position)
            ).all()
        )
        # Complete Skill 1 (2 levels) and Skill 2 level 1
        progress_plan = [(0, 2), (1, 1)]
        for skill_idx, levels_done in progress_plan:
            if skill_idx >= len(skills):
                continue
            skill = skills[skill_idx]
            db.add(
                UserSkillProgress(
                    user_id=user.id,
                    skill_id=skill.id,
                    level_completed=levels_done,
                    crowns=levels_done,
                )
            )
            lessons = list(
                db.scalars(
                    select(Lesson)
                    .where(Lesson.skill_id == skill.id, Lesson.level_index <= levels_done)
                    .order_by(Lesson.level_index)
                ).all()
            )
            for lesson in lessons:
                db.add(
                    UserLessonAttempt(
                        user_id=user.id,
                        lesson_id=lesson.id,
                        xp_earned=25,
                        mistakes=0 if lesson.level_index == 1 else 1,
                        hearts_lost=0 if lesson.level_index == 1 else 1,
                        duration_sec=75,
                    )
                )

    for code in ("first_lesson", "xp_100", "perfect_lesson"):
        ach = achievements.get(code)
        if ach is not None:
            db.add(UserAchievement(user_id=user.id, achievement_id=ach.id))


def _seed_leaderboard_users(db: Session, courses: dict[str, Course]) -> None:
    current_day = today()
    now = utcnow()

    for username, avatar, lang, streak_count, week_xp in LEADERBOARD_USERS:
        if db.scalar(select(User.id).where(User.username == username)) is not None:
            continue

        course = courses.get(lang) or next(iter(courses.values()))
        total_xp = sum(week_xp) + streak_count * 25
        user = User(
            username=username,
            auth_provider="guest",
            avatar=avatar,
            active_course_id=course.id,
            xp_total=total_xp,
            gems=500,
            daily_goal_xp=20,
            streak_count=streak_count,
            streak_last_date=current_day,
            hearts=5,
            hearts_updated_at=now,
        )
        db.add(user)
        db.flush()

        for offset, xp in enumerate(reversed(week_xp)):
            if xp > 0:
                db.add(
                    DailyXP(
                        user_id=user.id,
                        date=current_day - timedelta(days=offset),
                        xp=xp,
                    )
                )


def seed_users(
    db: Session,
    courses: dict[str, Course],
    achievements: dict[str, Achievement],
) -> None:
    """Idempotently seed demo learner and ~20 leaderboard users."""
    spanish = courses.get("es") or next(iter(courses.values()))
    _seed_demo_learner(db, spanish, achievements)
    _seed_leaderboard_users(db, courses)
    db.flush()
