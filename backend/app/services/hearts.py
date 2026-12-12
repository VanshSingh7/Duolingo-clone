from datetime import datetime, timedelta

from app.core.clock import utcnow
from app.models.user import User

MAX_HEARTS = 5
HEART_REGEN_MINUTES = 30
HEART_REGEN_SECONDS = HEART_REGEN_MINUTES * 60
REFILL_COST_GEMS = 350


def refresh_hearts(
    user: User, now: datetime | None = None
) -> tuple[int, int | None]:
    """Lazily regenerate hearts based on elapsed time and return (hearts, next_heart_in_sec)."""
    current = now or utcnow()
    if user.hearts >= MAX_HEARTS:
        user.hearts = MAX_HEARTS
        user.hearts_updated_at = current
        return user.hearts, None

    if user.hearts_updated_at is None:
        user.hearts_updated_at = current
        return user.hearts, HEART_REGEN_SECONDS

    elapsed = (current - user.hearts_updated_at).total_seconds()
    if elapsed < 0:
        user.hearts_updated_at = current
        return user.hearts, HEART_REGEN_SECONDS

    gained = int(elapsed // HEART_REGEN_SECONDS)
    if gained > 0:
        user.hearts = min(MAX_HEARTS, user.hearts + gained)
        if user.hearts >= MAX_HEARTS:
            user.hearts_updated_at = current
            return user.hearts, None
        user.hearts_updated_at = user.hearts_updated_at + timedelta(
            seconds=gained * HEART_REGEN_SECONDS
        )

    remaining = max(1, int(HEART_REGEN_SECONDS - (current - user.hearts_updated_at).total_seconds()))
    return user.hearts, remaining


def consume_hearts(user: User, count: int, now: datetime | None = None) -> int:
    """Deduct hearts after refreshing lazy regeneration and return updated heart count."""
    current = now or utcnow()
    refresh_hearts(user, current)
    if count <= 0:
        return user.hearts

    if user.hearts == MAX_HEARTS:
        user.hearts_updated_at = current
    user.hearts = max(0, user.hearts - count)
    if user.hearts == MAX_HEARTS:
        user.hearts_updated_at = current
    return user.hearts
