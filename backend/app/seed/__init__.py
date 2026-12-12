from sqlalchemy.orm import Session

from app.seed.achievements import seed_achievements
from app.seed.courses import seed_courses
from app.seed.users import seed_users


def run_seed(db: Session) -> None:
    """Run all idempotent database seeds inside the given session."""
    courses = seed_courses(db)
    achievements = seed_achievements(db)
    seed_users(db, courses, achievements)
    db.commit()
