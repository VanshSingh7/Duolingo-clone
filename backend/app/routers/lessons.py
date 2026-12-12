from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.deps import get_current_user
from app.models.course import Lesson, Skill
from app.models.user import User
from app.schemas.exercise import parse_exercise_payload
from app.schemas.lesson import ExerciseOut, LessonResponse

router = APIRouter(prefix="/lessons", tags=["lessons"])


@router.get("/{lesson_id}", response_model=LessonResponse)
def get_lesson(
    lesson_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LessonResponse:
    """Fetch a lesson with its ordered exercises and validated payloads."""
    lesson = db.scalar(
        select(Lesson)
        .where(Lesson.id == lesson_id)
        .options(
            selectinload(Lesson.exercises),
            selectinload(Lesson.skill).selectinload(Skill.unit),
        )
    )
    if lesson is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found",
        )

    exercises = [
        ExerciseOut(
            id=ex.id,
            position=ex.position,
            type=ex.type,
            payload=parse_exercise_payload(ex.payload),
        )
        for ex in sorted(lesson.exercises, key=lambda e: e.position)
    ]

    return LessonResponse(
        id=lesson.id,
        skill_id=lesson.skill_id,
        skill_title=lesson.skill.title,
        unit_title=lesson.skill.unit.title,
        level_index=lesson.level_index,
        levels_count=lesson.skill.levels_count,
        exercises=exercises,
    )
