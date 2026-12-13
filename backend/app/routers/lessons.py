from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.clock import today
from app.database import get_db
from app.deps import get_current_user
from app.models.course import Lesson, Skill
from app.models.progress import DailyXP, UserLessonAttempt, UserSkillProgress
from app.models.user import User
from app.schemas.exercise import parse_exercise_payload
from app.schemas.lesson import (
    AchievementOut,
    ExerciseOut,
    LessonCompleteRequest,
    LessonCompleteResponse,
    LessonResponse,
)
from app.services.achievements import evaluate_achievements
from app.services.grading import grade_exercise
from app.services.hearts import MAX_HEARTS, consume_hearts, refresh_hearts
from app.services.streak import update_streak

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


@router.post("/{lesson_id}/complete", response_model=LessonCompleteResponse)
def complete_lesson(
    lesson_id: int,
    body: LessonCompleteRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> LessonCompleteResponse:
    """Server-side regrade answers and update XP, streak, daily_xp, hearts, and progress atomically."""
    lesson = db.scalar(
        select(Lesson)
        .where(Lesson.id == lesson_id)
        .options(selectinload(Lesson.exercises), selectinload(Lesson.skill))
    )
    if lesson is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lesson not found",
        )

    payload_by_ex_id = {
        ex.id: parse_exercise_payload(ex.payload) for ex in lesson.exercises
    }

    correct_count = 0
    mistakes = 0
    mistakes_after_refill = 0
    for item in body.answers:
        payload = payload_by_ex_id.get(item.exercise_id)
        if payload is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Exercise {item.exercise_id} does not belong to lesson {lesson_id}",
            )
        if grade_exercise(payload, item.answer):
            correct_count += 1
        else:
            mistakes += 1
            if not item.pre_refill:
                mistakes_after_refill += 1

    total_attempts = len(body.answers)
    accuracy = round((correct_count / total_attempts) * 100) if total_attempts else 100

    refresh_hearts(current_user)
    if body.practice:
        hearts_lost = 0
        if current_user.hearts < MAX_HEARTS:
            current_user.hearts += 1
        base_xp = 5
        bonus_xp = 0
        gems_earned = 5
    else:
        hearts_lost = min(current_user.hearts, mistakes_after_refill)
        consume_hearts(current_user, mistakes_after_refill)
        base_xp = 15
        bonus_xp = 5 if mistakes == 0 else 0
        gems_earned = 10 if mistakes == 0 else 5

    xp_earned = base_xp + bonus_xp
    current_user.xp_total += xp_earned
    current_user.gems += gems_earned
    streak_count = update_streak(current_user)

    current_day = today()
    daily = db.scalar(
        select(DailyXP).where(
            DailyXP.user_id == current_user.id,
            DailyXP.date == current_day,
        )
    )
    if daily is None:
        daily = DailyXP(user_id=current_user.id, date=current_day, xp=xp_earned)
        db.add(daily)
    else:
        daily.xp += xp_earned

    progress = db.scalar(
        select(UserSkillProgress).where(
            UserSkillProgress.user_id == current_user.id,
            UserSkillProgress.skill_id == lesson.skill_id,
        )
    )
    if progress is None:
        progress = UserSkillProgress(
            user_id=current_user.id,
            skill_id=lesson.skill_id,
            level_completed=0,
            crowns=0,
        )
        db.add(progress)

    if not body.practice:
        progress.level_completed = max(progress.level_completed, lesson.level_index)
        progress.crowns = min(lesson.skill.levels_count, progress.level_completed)

    db.add(
        UserLessonAttempt(
            user_id=current_user.id,
            lesson_id=lesson.id,
            xp_earned=xp_earned,
            mistakes=mistakes,
            hearts_lost=hearts_lost,
            duration_sec=body.duration_sec,
        )
    )
    db.flush()

    unlocked = evaluate_achievements(
        db, current_user, last_lesson_mistakes=mistakes
    )

    db.commit()
    db.refresh(current_user)

    return LessonCompleteResponse(
        lesson_id=lesson.id,
        xp_earned=xp_earned,
        base_xp=base_xp,
        bonus_xp=bonus_xp,
        gems_earned=gems_earned,
        mistakes=mistakes,
        correct_count=correct_count,
        total_attempts=total_attempts,
        accuracy=accuracy,
        hearts=current_user.hearts,
        hearts_lost=hearts_lost,
        streak_count=streak_count,
        xp_total=current_user.xp_total,
        today_xp=daily.xp,
        gems=current_user.gems,
        level_completed=progress.level_completed,
        crowns=progress.crowns,
        newly_unlocked_achievements=[
            AchievementOut(
                code=ach.code,
                title=ach.title,
                description=ach.description,
                icon=ach.icon,
            )
            for ach in unlocked
        ],
    )
