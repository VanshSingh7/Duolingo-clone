from typing import Literal

from pydantic import BaseModel

from app.schemas.user import CourseSummary


class SkillLessonSummary(BaseModel):
    id: int
    level_index: int
    completed: bool


class SkillPathItem(BaseModel):
    id: int
    position: int
    title: str
    icon: str
    levels_count: int
    level_completed: int
    crowns: int
    state: Literal["locked", "available", "done"]
    next_lesson_id: int | None
    lessons: list[SkillLessonSummary]


class UnitPathItem(BaseModel):
    id: int
    position: int
    title: str
    description: str
    color: str
    skills: list[SkillPathItem]


class CoursePathResponse(BaseModel):
    course: CourseSummary
    units: list[UnitPathItem]
