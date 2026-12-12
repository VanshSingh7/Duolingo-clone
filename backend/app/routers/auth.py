import re
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.core.security import create_access_token
from app.database import get_db
from app.models.course import Course
from app.models.user import User
from app.schemas.auth import GoogleAuthRequest, GuestAuthRequest, TokenResponse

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


def _verify_google_id_token(token: str) -> dict:
    if not settings.google_client_id:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google OAuth is not configured",
        )
    try:
        idinfo = google_id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            audience=settings.google_client_id,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google ID token",
        ) from exc

    if not idinfo.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Google token missing subject",
        )
    return idinfo


def _unique_google_username(db: Session, name: str | None, email: str | None) -> str:
    raw = (name or (email.split("@")[0] if email else "learner")).lower()
    base = re.sub(r"[^a-z0-9_]+", "_", raw).strip("_")[:35] or "learner"
    if db.scalar(select(User.id).where(User.username == base)) is None:
        return base
    while True:
        candidate = f"{base}_{uuid.uuid4().hex[:4]}"
        if db.scalar(select(User.id).where(User.username == candidate)) is None:
            return candidate


@router.post("/google", response_model=TokenResponse)
def google_login(
    body: GoogleAuthRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """Verify a Google ID token, upsert the user by google_sub, and issue a JWT."""
    idinfo = _verify_google_id_token(body.id_token)
    google_sub: str = idinfo["sub"]
    email: str | None = idinfo.get("email")
    picture: str | None = idinfo.get("picture")
    name: str | None = idinfo.get("name")

    user = db.scalar(select(User).where(User.google_sub == google_sub))
    if user is None and email:
        user = db.scalar(select(User).where(User.email == email))

    if user is None:
        user = User(
            username=_unique_google_username(db, name, email),
            email=email,
            google_sub=google_sub,
            auth_provider="google",
            avatar=picture or "🦉",
            active_course_id=_default_course_id(db),
        )
        db.add(user)
    else:
        user.google_sub = google_sub
        user.auth_provider = "google"
        if email:
            user.email = email
        if picture:
            user.avatar = picture
        if user.active_course_id is None:
            user.active_course_id = _default_course_id(db)

    db.commit()
    db.refresh(user)

    return TokenResponse(
        access_token=create_access_token(user.id),
        user_id=user.id,
        username=user.username,
    )
