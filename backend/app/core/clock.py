from datetime import date, datetime, timezone

_date_override: date | None = None


def utcnow() -> datetime:
    # naive UTC, since SQLite drops tzinfo anyway
    return datetime.now(timezone.utc).replace(tzinfo=None)


def today() -> date:
    return _date_override or utcnow().date()


def set_today(d: date | None) -> None:
    global _date_override
    _date_override = d