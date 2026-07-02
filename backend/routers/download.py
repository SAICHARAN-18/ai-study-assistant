from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, PlainTextResponse

from services import storage
from services.anki_service import build_anki_deck

router = APIRouter(prefix="/api/download", tags=["download"])


@router.get("/anki/{session_id}")
async def download_anki(session_id: str) -> FileResponse:
    session = storage.get_session(session_id)
    if not session.flashcards:
        raise HTTPException(
            status_code=400, detail="Generate flashcards before downloading the deck."
        )

    deck_name = session.filename.rsplit(".", 1)[0] or "AI Study Assistant"
    file_path = build_anki_deck(session.flashcards, deck_name=deck_name)

    return FileResponse(
        path=file_path,
        filename=f"{deck_name}.apkg",
        media_type="application/octet-stream",
    )


@router.get("/podcast/{session_id}")
async def download_podcast(session_id: str) -> FileResponse:
    session = storage.get_session(session_id)
    if not session.podcast_audio_path:
        raise HTTPException(
            status_code=400, detail="Generate the podcast before downloading it."
        )

    return FileResponse(
        path=session.podcast_audio_path,
        filename=f"{session.filename.rsplit('.', 1)[0]}-podcast.mp3",
        media_type="audio/mpeg",
    )


@router.get("/summary/{session_id}", response_class=PlainTextResponse)
async def download_summary(session_id: str) -> str:
    session = storage.get_session(session_id)
    if not session.summary:
        raise HTTPException(
            status_code=400, detail="Generate the summary before downloading it."
        )
    return session.summary
