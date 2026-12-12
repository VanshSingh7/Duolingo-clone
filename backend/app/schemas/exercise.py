from collections import Counter
from typing import Annotated, Literal, Union

from pydantic import BaseModel, Field, TypeAdapter, model_validator


class MultipleChoicePayload(BaseModel):
    type: Literal["multiple_choice"] = "multiple_choice"
    prompt: str = Field(min_length=1)
    prompt_lang: str | None = None
    choices: list[str] = Field(min_length=2)
    correct_index: int = Field(ge=0)
    hint: str | None = None

    @model_validator(mode="after")
    def validate_choices(self) -> "MultipleChoicePayload":
        if any(not c.strip() for c in self.choices):
            raise ValueError("choices must be non-empty strings")
        if self.correct_index >= len(self.choices):
            raise ValueError("correct_index out of range for choices")
        return self


class TranslateBankPayload(BaseModel):
    type: Literal["translate_bank"] = "translate_bank"
    prompt: str = Field(min_length=1)
    prompt_lang: str | None = None
    target_lang: str | None = None
    word_bank: list[str] = Field(min_length=1)
    correct_tokens: list[str] = Field(min_length=1)
    accepted_answers: list[str] = Field(default_factory=list)
    hint: str | None = None

    @model_validator(mode="after")
    def validate_bank_contains_tokens(self) -> "TranslateBankPayload":
        needed = Counter(self.correct_tokens)
        available = Counter(self.word_bank)
        missing = [tok for tok, count in needed.items() if available[tok] < count]
        if missing:
            raise ValueError(f"word_bank missing required tokens: {missing}")
        return self


class MatchPair(BaseModel):
    left: str = Field(min_length=1)
    right: str = Field(min_length=1)


class MatchPairsPayload(BaseModel):
    type: Literal["match_pairs"] = "match_pairs"
    prompt: str = "Tap the matching pairs"
    left_lang: str | None = None
    right_lang: str | None = None
    pairs: list[MatchPair] = Field(min_length=2)

    @model_validator(mode="after")
    def validate_unique_pairs(self) -> "MatchPairsPayload":
        lefts = [p.left for p in self.pairs]
        rights = [p.right for p in self.pairs]
        if len(set(lefts)) != len(lefts) or len(set(rights)) != len(rights):
            raise ValueError("match_pairs entries must have unique left and right values")
        return self


class FillBlankPayload(BaseModel):
    type: Literal["fill_blank"] = "fill_blank"
    prompt: str = "Fill in the blank"
    sentence: str = Field(min_length=3)
    sentence_lang: str | None = None
    translation: str | None = None
    choices: list[str] = Field(default_factory=list)
    correct_answer: str = Field(min_length=1)
    hint: str | None = None

    @model_validator(mode="after")
    def validate_blank_and_choices(self) -> "FillBlankPayload":
        if "___" not in self.sentence:
            raise ValueError("sentence must contain '___' placeholder")
        if self.choices and self.correct_answer not in self.choices:
            raise ValueError("correct_answer must be present in choices")
        return self


class TypeAnswerPayload(BaseModel):
    type: Literal["type_answer"] = "type_answer"
    prompt: str = Field(min_length=1)
    prompt_lang: str | None = None
    target_lang: str | None = None
    accepted_answers: list[str] = Field(min_length=1)
    hint: str | None = None

    @model_validator(mode="after")
    def validate_answers(self) -> "TypeAnswerPayload":
        if any(not ans.strip() for ans in self.accepted_answers):
            raise ValueError("accepted_answers must contain non-empty strings")
        return self


ExercisePayload = Annotated[
    Union[
        MultipleChoicePayload,
        TranslateBankPayload,
        MatchPairsPayload,
        FillBlankPayload,
        TypeAnswerPayload,
    ],
    Field(discriminator="type"),
]

ExercisePayloadAdapter: TypeAdapter[ExercisePayload] = TypeAdapter(ExercisePayload)


def parse_exercise_payload(payload: dict) -> ExercisePayload:
    """Validate and parse a raw exercise payload dict into its typed model."""
    return ExercisePayloadAdapter.validate_python(payload)
