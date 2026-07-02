"""
Pydantic schemas — the contract between frontend and backend.

Keep these in sync with `frontend/types/index.ts`. If you change a field
name here, update the TS type too, or the frontend will silently receive
`undefined` for that field.
"""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


# ---------- Upload ----------

class UploadResponse(BaseModel):
    session_id: str
    filename: str
    page_or_slide_count: int
    word_count: int
    character_count: int


# ---------- Summary ----------

class SummaryRequest(BaseModel):
    session_id: str
    regenerate: bool = False


class SummaryResponse(BaseModel):
    summary: str
    word_count: int
    reading_time_minutes: float


# ---------- Flashcards ----------

class FlashcardItem(BaseModel):
    id: str
    question: str
    answer: str


class FlashcardsRequest(BaseModel):
    session_id: str
    count: int = Field(default=15, ge=10, le=20)


class FlashcardsResponse(BaseModel):
    flashcards: list[FlashcardItem]


# ---------- Quiz ----------

class QuizQuestionItem(BaseModel):
    id: str
    question: str
    options: list[str] = Field(min_length=4, max_length=4)
    correct_answer_index: int = Field(ge=0, le=3)
    explanation: Optional[str] = None


class QuizRequest(BaseModel):
    session_id: str
    question_count: int = Field(default=10, ge=5, le=20)


class QuizResponse(BaseModel):
    questions: list[QuizQuestionItem]


# ---------- Podcast ----------

class PodcastRequest(BaseModel):
    session_id: str


class PodcastResponse(BaseModel):
    audio_url: str
    duration_seconds: float
    script: str


# ---------- Errors ----------

class ErrorResponse(BaseModel):
    detail: str
