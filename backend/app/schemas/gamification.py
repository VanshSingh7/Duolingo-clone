from datetime import date as DateType, datetime

from pydantic import BaseModel

from app.schemas.user import CourseSummary


class LeaderboardEntry(BaseModel):
    rank: int
    user_id: int
    username: str
    avatar: str | None
    weekly_xp: int
    xp_total: int
    streak_count: int
    is_current_user: bool


class LeaderboardResponse(BaseModel):
    league: str = "Sapphire League"
    period_start: DateType
    period_end: DateType
    current_user_rank: int | None
    entries: list[LeaderboardEntry]


class ProfileAchievement(BaseModel):
    code: str
    title: str
    description: str
    icon: str
    unlocked: bool
    unlocked_at: datetime | None = None


class ProfileResponse(BaseModel):
    user_id: int
    username: str
    email: str | None
    auth_provider: str
    avatar: str | None
    created_at: datetime
    xp_total: int
    today_xp: int
    gems: int
    daily_goal_xp: int
    streak_count: int
    hearts: int
    max_hearts: int
    lessons_completed: int
    total_crowns: int
    active_course: CourseSummary | None
    achievements: list[ProfileAchievement]


class HeartRefillRequest(BaseModel):
    mid_lesson: bool = False


class HeartRefillResponse(BaseModel):
    hearts: int
    max_hearts: int
    gems: int
    gems_spent: int


class SetDateRequest(BaseModel):
    date: DateType | None = None


class DevDateResponse(BaseModel):
    date: DateType
    override_active: bool
