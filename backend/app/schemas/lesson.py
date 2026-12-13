from typing import Any

from pydantic import BaseModel, Field

from app.schemas.exercise import ExercisePayload


class ExerciseOut(BaseModel):
    id: int
    position: int
    type: str
    payload: ExercisePayload


class LessonResponse(BaseModel):
    id: int
    skill_id: int
    skill_title: str
    unit_title: str
    level_index: int
    levels_count: int
    exercises: list[ExerciseOut]


class AnswerSubmission(BaseModel):
    exercise_id: int
    answer: Any
    pre_refill: bool = False


class LessonCompleteRequest(BaseModel):
    answers: list[AnswerSubmission] = Field(min_length=1)
    duration_sec: int = Field(default=0, ge=0)
    practice: bool = False


class AchievementOut(BaseModel):
    code: str
    title: str
    description: str
    icon: str


class LessonCompleteResponse(BaseModel):
    lesson_id: int
    xp_earned: int
    base_xp: int
    bonus_xp: int
    gems_earned: int
    mistakes: int
    correct_count: int
    total_attempts: int
    accuracy: int
    hearts: int
    hearts_lost: int
    streak_count: int
    xp_total: int
    today_xp: int
    gems: int
    level_completed: int
    crowns: int
    newly_unlocked_achievements: list[AchievementOut] = Field(default_factory=list)
