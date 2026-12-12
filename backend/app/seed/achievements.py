from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.progress import Achievement

ACHIEVEMENTS_DATA: list[dict] = [
    {
        "code": "first_lesson",
        "title": "First Steps",
        "description": "Complete your first lesson",
        "icon": "footprints",
    },
    {
        "code": "xp_100",
        "title": "Century Club",
        "description": "Earn 100 total XP",
        "icon": "zap",
    },
    {
        "code": "streak_7",
        "title": "Wildfire",
        "description": "Reach a 7-day learning streak",
        "icon": "flame",
    },
    {
        "code": "perfect_lesson",
        "title": "Perfectionist",
        "description": "Finish a lesson with zero mistakes",
        "icon": "sparkles",
    },
]


def seed_achievements(db: Session) -> dict[str, Achievement]:
    """Idempotently seed core achievements keyed by code."""
    existing = {
        ach.code: ach for ach in db.scalars(select(Achievement)).all()
    }
    for item in ACHIEVEMENTS_DATA:
        if item["code"] not in existing:
            ach = Achievement(**item)
            db.add(ach)
            db.flush()
            existing[ach.code] = ach
    return existing
