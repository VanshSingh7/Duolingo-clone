from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.deps import get_current_user
from app.models.course import Course, Skill, Unit
from app.models.progress import UserSkillProgress
from app.models.user import User
from app.schemas.course import (
    CoursePathResponse,
    SkillLessonSummary,
    SkillPathItem,
    UnitPathItem,
)
from app.schemas.user import CourseSummary

router = APIRouter(prefix="/course", tags=["course"])


@router.get("/path", response_model=CoursePathResponse)
def get_course_path(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CoursePathResponse:
    """Return the active course's unit/skill tree with locked/available/done states and crowns."""
    course = None
    if current_user.active_course_id is not None:
        course = db.scalar(
            select(Course)
            .where(Course.id == current_user.active_course_id)
            .options(
                selectinload(Course.units)
                .selectinload(Unit.skills)
                .selectinload(Skill.lessons)
            )
        )
    if course is None:
        course = db.scalar(
            select(Course)
            .order_by(Course.id)
            .limit(1)
            .options(
                selectinload(Course.units)
                .selectinload(Unit.skills)
                .selectinload(Skill.lessons)
            )
        )
    if course is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No courses available",
        )

    progress_rows = db.scalars(
        select(UserSkillProgress).where(UserSkillProgress.user_id == current_user.id)
    ).all()
    progress_by_skill = {p.skill_id: p for p in progress_rows}

    previous_skill_done = True
    unit_items: list[UnitPathItem] = []

    for unit in sorted(course.units, key=lambda u: u.position):
        skill_items: list[SkillPathItem] = []
        for skill in sorted(unit.skills, key=lambda s: s.position):
            prog = progress_by_skill.get(skill.id)
            level_completed = prog.level_completed if prog else 0
            crowns = prog.crowns if prog else 0

            is_done = skill.levels_count > 0 and level_completed >= skill.levels_count
            if is_done:
                state = "done"
            elif previous_skill_done:
                state = "available"
            else:
                state = "locked"

            sorted_lessons = sorted(skill.lessons, key=lambda l: l.level_index)
            lesson_summaries = [
                SkillLessonSummary(
                    id=lesson.id,
                    level_index=lesson.level_index,
                    completed=lesson.level_index <= level_completed,
                )
                for lesson in sorted_lessons
            ]

            next_lesson_id: int | None = None
            if state != "locked" and sorted_lessons:
                uncompleted = next(
                    (l.id for l in sorted_lessons if l.level_index > level_completed),
                    None,
                )
                next_lesson_id = uncompleted if uncompleted is not None else sorted_lessons[0].id

            skill_items.append(
                SkillPathItem(
                    id=skill.id,
                    position=skill.position,
                    title=skill.title,
                    icon=skill.icon,
                    levels_count=skill.levels_count,
                    level_completed=level_completed,
                    crowns=crowns,
                    state=state,
                    next_lesson_id=next_lesson_id,
                    lessons=lesson_summaries,
                )
            )
            previous_skill_done = is_done

        unit_items.append(
            UnitPathItem(
                id=unit.id,
                position=unit.position,
                title=unit.title,
                description=unit.description,
                color=unit.color,
                skills=skill_items,
            )
        )

    return CoursePathResponse(
        course=CourseSummary.model_validate(course),
        units=unit_items,
    )
