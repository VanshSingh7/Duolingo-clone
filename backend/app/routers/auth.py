import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import create_access_token
from app.database import get_db
from app.models.course import Course
from app.models.user import User
from app.schemas.auth import GuestAuthRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["auth"])


def _default_course_id(db: Session) -> int | None:
    spanish = db.scalar(
        select(Course.id).where(Course.to_language == "es").limit(1)
    )
    if spanish is not None:
        return spanish
    return db.scalar(select(Course.id).limit(1))


def _unique_guest_username(db: Session, requested: str | None) -> str:
    if requested:
        clean = requested.strip()[:50]
        if clean and db.scalar(select(User.id).where(User.username == clean)) is None:
            return clean
    while True:
        candidate = f"guest_{uuid.uuid4().hex[:8]}"
        if db.scalar(select(User.id).where(User.username == candidate)) is None:
            return candidate


@router.post("/guest", response_model=TokenResponse)
def guest_login(
    body: GuestAuthRequest | None = None,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """Create a fresh guest learner (or sign into demo_learner) and issue a JWT."""
    req = body or GuestAuthRequest()

    if req.demo:
        demo = db.scalar(select(User).where(User.username == "demo_learner"))
        if demo is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Demo user not seeded",
            )
        return TokenResponse(
            access_token=create_access_token(demo.id),
            user_id=demo.id,
            username=demo.username,
        )

    user = User(
        username=_unique_guest_username(db, req.username),
        auth_provider="guest",
        avatar="🦉",
        active_course_id=_default_course_id(db),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return TokenResponse(
        access_token=create_access_token(user.id),
        user_id=user.id,
        username=user.username,
    )
