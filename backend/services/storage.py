"""In-memory session store.

The spec lists Supabase/PostgreSQL under "Database (Future)" — this keeps
the MVP dependency-free. Swapping this for a real DB later only requires
changing the functions below; nothing in routers/ needs to change since
they only call `get_session` / `create_session` / `update_session`.

NOTE: This resets on server restart and does not scale across multiple
backend processes/workers. Fine for local dev and single-instance deploys;
not fine for production at scale.
"""

from __future__ import annotations

import uuid
from dataclasses import dataclass, field
from threading import Lock
from typing import Optional


@dataclass
class StudySession:
    session_id: str
    filename: str
    extracted_text: str
    unit_count: int
    summary: Optional[str] = None
    flashcards: Optional[list[dict]] = None
    quiz: Optional[list[dict]] = None
    podcast_script: Optional[str] = None
    podcast_audio_path: Optional[str] = None


_sessions: dict[str, StudySession] = {}
_lock = Lock()


def create_session(filename: str, extracted_text: str, unit_count: int) -> StudySession:
    session_id = str(uuid.uuid4())
    session = StudySession(
        session_id=session_id,
        filename=filename,
        extracted_text=extracted_text,
        unit_count=unit_count,
    )
    with _lock:
        _sessions[session_id] = session
    return session


def get_session(session_id: str) -> StudySession:
    with _lock:
        session = _sessions.get(session_id)
    if session is None:
        from fastapi import HTTPException

        raise HTTPException(
            status_code=404,
            detail="Session not found or has expired. Please upload the file again.",
        )
    return session


def update_session(session_id: str, **fields) -> StudySession:
    session = get_session(session_id)
    with _lock:
        for key, value in fields.items():
            setattr(session, key, value)
    return session
