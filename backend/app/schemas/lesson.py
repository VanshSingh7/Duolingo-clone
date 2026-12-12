from pydantic import BaseModel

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
