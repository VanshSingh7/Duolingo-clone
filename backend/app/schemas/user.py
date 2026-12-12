from pydantic import BaseModel, ConfigDict


class CourseSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    from_language: str
    to_language: str
    title: str
    flag: str


class MeResponse(BaseModel):
    id: int
    username: str
    email: str | None
    auth_provider: str
    avatar: str | None
    active_course_id: int | None
    active_course: CourseSummary | None
    courses: list[CourseSummary]
    xp_total: int
    today_xp: int
    gems: int
    daily_goal_xp: int
    streak_count: int
    hearts: int
    max_hearts: int
    next_heart_in_sec: int | None


class SwitchCourseRequest(BaseModel):
    course_id: int
