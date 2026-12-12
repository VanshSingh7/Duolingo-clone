from datetime import date, datetime

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.clock import utcnow
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(50), unique=True)
    email: Mapped[str | None] = mapped_column(String(255), unique=True)
    google_sub: Mapped[str | None] = mapped_column(String(255), unique=True)
    auth_provider: Mapped[str] = mapped_column(String(10), default="guest")  # guest | google
    avatar: Mapped[str | None] = mapped_column(String(255))
    active_course_id: Mapped[int | None] = mapped_column(ForeignKey("courses.id"))

    xp_total: Mapped[int] = mapped_column(default=0)
    gems: Mapped[int] = mapped_column(default=500)
    daily_goal_xp: Mapped[int] = mapped_column(default=20)

    streak_count: Mapped[int] = mapped_column(default=0)
    streak_last_date: Mapped[date | None]

    hearts: Mapped[int] = mapped_column(default=5)
    hearts_updated_at: Mapped[datetime] = mapped_column(default=utcnow)

    created_at: Mapped[datetime] = mapped_column(default=utcnow)