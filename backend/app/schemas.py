from enum import Enum

from pydantic import BaseModel, Field, field_validator


class Occasion(str, Enum):
    WORK = "work"
    WEEKEND = "weekend"
    EVENT = "event"
    DATE = "date"


class StyleDirection(str, Enum):
    POLISHED = "polished"
    RELAXED = "relaxed"
    CREATIVE = "creative"
    MINIMAL = "minimal"


class StyleRequest(BaseModel):
    occasion: Occasion
    direction: StyleDirection
    notes: str | None = Field(default=None, max_length=300)

    @field_validator("notes", mode="before")
    @classmethod
    def trim_notes(cls, value: object) -> object:
        if isinstance(value, str):
            trimmed = value.strip()
            return trimmed or None
        return value


class PaletteColor(BaseModel):
    name: str
    hex: str


class StylePlan(BaseModel):
    title: str
    summary: str
    basis: str
    palette: list[PaletteColor]
    outfit: list[str]
    hair: str
    eyewear: str
    next_step: str
