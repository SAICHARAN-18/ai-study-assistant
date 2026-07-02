from __future__ import annotations

from fastapi import APIRouter

from config import settings
from models.schemas import (
    FlashcardItem,
    FlashcardsRequest,
    FlashcardsResponse,
    PodcastRequest,
    PodcastResponse,
    QuizQuestionItem,
    QuizRequest,
    QuizResponse,
    SummaryRequest,
    SummaryResponse,
)
from services import groq_service, storage, tts_service
from utils.text_utils import estimate_reading_minutes, word_count

router = APIRouter(prefix="/api/generate", tags=["generate"])


@router.post("/summary", response_model=SummaryResponse)
async def generate_summary(payload: SummaryRequest) -> SummaryResponse:
    session = storage.get_session(payload.session_id)

    if session.summary and not payload.regenerate:
        summary = session.summary
    else:
        summary = await groq_service.generate_summary(session.extracted_text)
        storage.update_session(session.session_id, summary=summary)

    return SummaryResponse(
        summary=summary,
        word_count=word_count(summary),
        reading_time_minutes=estimate_reading_minutes(summary),
    )


@router.post("/flashcards", response_model=FlashcardsResponse)
async def generate_flashcards(payload: FlashcardsRequest) -> FlashcardsResponse:
    session = storage.get_session(payload.session_id)

    cards = await groq_service.generate_flashcards(session.extracted_text, payload.count)
    storage.update_session(session.session_id, flashcards=cards)

    return FlashcardsResponse(flashcards=[FlashcardItem(**c) for c in cards])


@router.post("/quiz", response_model=QuizResponse)
async def generate_quiz(payload: QuizRequest) -> QuizResponse:
    session = storage.get_session(payload.session_id)

    questions = await groq_service.generate_quiz(
        session.extracted_text, payload.question_count
    )
    storage.update_session(session.session_id, quiz=questions)

    return QuizResponse(questions=[QuizQuestionItem(**q) for q in questions])


@router.post("/podcast", response_model=PodcastResponse)
async def generate_podcast(payload: PodcastRequest) -> PodcastResponse:
    session = storage.get_session(payload.session_id)

    script = await groq_service.generate_podcast_script(session.extracted_text)
    speech = tts_service.synthesize_speech(script)

    storage.update_session(
        session.session_id,
        podcast_script=script,
        podcast_audio_path=speech.file_path,
    )

    return PodcastResponse(
        audio_url=f"/api/download/podcast/{session.session_id}",
        duration_seconds=speech.duration_seconds,
        script=script,
    )
