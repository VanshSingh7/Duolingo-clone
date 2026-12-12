import re
import unicodedata
from typing import Any

from app.schemas.exercise import (
    ExercisePayload,
    FillBlankPayload,
    MatchPairsPayload,
    MultipleChoicePayload,
    TranslateBankPayload,
    TypeAnswerPayload,
)

_SPACE_RE = re.compile(r"\s+")
_EDGE_PUNCT_RE = re.compile(r"^[\s\.\,\!\?\¡\¿]+|[\s\.\,\!\?\¡\¿]+$")


def normalize_text(value: str) -> str:
    """Normalize text for forgiving answer comparison (case, spacing, edge punctuation)."""
    cleaned = unicodedata.normalize("NFKC", value).strip().lower()
    cleaned = _EDGE_PUNCT_RE.sub("", cleaned)
    return _SPACE_RE.sub(" ", cleaned)


def grade_exercise(payload: ExercisePayload, answer: Any) -> bool:
    """Re-grade a single exercise answer against its typed payload."""
    if isinstance(payload, MultipleChoicePayload):
        if isinstance(answer, bool):
            return False
        if isinstance(answer, int):
            return answer == payload.correct_index
        if isinstance(answer, str):
            stripped = answer.strip()
            if stripped.isdigit():
                return int(stripped) == payload.correct_index
            expected = normalize_text(payload.choices[payload.correct_index])
            return normalize_text(stripped) == expected
        return False

    if isinstance(payload, TranslateBankPayload):
        accepted = {normalize_text(" ".join(payload.correct_tokens))}
        accepted.update(normalize_text(a) for a in payload.accepted_answers)
        if isinstance(answer, list):
            tokens = [str(t) for t in answer]
            if [normalize_text(t) for t in tokens] == [
                normalize_text(t) for t in payload.correct_tokens
            ]:
                return True
            return normalize_text(" ".join(tokens)) in accepted
        if isinstance(answer, str):
            return normalize_text(answer) in accepted
        return False

    if isinstance(payload, MatchPairsPayload):
        expected_map = {
            normalize_text(p.left): normalize_text(p.right) for p in payload.pairs
        }
        if isinstance(answer, dict):
            if "pairs" in answer and isinstance(answer["pairs"], list):
                answer = answer["pairs"]
            else:
                submitted = {
                    normalize_text(str(k)): normalize_text(str(v))
                    for k, v in answer.items()
                }
                return submitted == expected_map

        if isinstance(answer, list):
            if len(answer) != len(expected_map):
                return False
            submitted_map: dict[str, str] = {}
            for item in answer:
                if isinstance(item, dict) and "left" in item and "right" in item:
                    submitted_map[normalize_text(str(item["left"]))] = normalize_text(
                        str(item["right"])
                    )
                elif isinstance(item, (list, tuple)) and len(item) == 2:
                    submitted_map[normalize_text(str(item[0]))] = normalize_text(
                        str(item[1])
                    )
                else:
                    return False
            return submitted_map == expected_map
        return False

    if isinstance(payload, FillBlankPayload):
        if not isinstance(answer, str):
            return False
        return normalize_text(answer) == normalize_text(payload.correct_answer)

    if isinstance(payload, TypeAnswerPayload):
        if not isinstance(answer, str):
            return False
        accepted = {normalize_text(a) for a in payload.accepted_answers}
        return normalize_text(answer) in accepted

    return False
