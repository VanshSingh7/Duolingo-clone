from datetime import date, timedelta

from app.core.clock import today
from app.models.user import User


def update_streak(user: User, active_date: date | None = None) -> int:
    """Update a user's daily streak for completing activity on active_date."""
    current_date = active_date or today()
    last = user.streak_last_date

    if last is None:
        user.streak_count = 1
        user.streak_last_date = current_date
    elif last == current_date:
        user.streak_count = max(1, user.streak_count)
    elif last == current_date - timedelta(days=1):
        user.streak_count += 1
        user.streak_last_date = current_date
    elif last < current_date:
        user.streak_count = 1
        user.streak_last_date = current_date

    return user.streak_count


def effective_streak(user: User, current_date: date | None = None) -> int:
    """Return the active streak count accounting for missed days."""
    ref_date = current_date or today()
    if user.streak_last_date is None:
        return 0
    if (ref_date - user.streak_last_date).days > 1:
        return 0
    return user.streak_count
