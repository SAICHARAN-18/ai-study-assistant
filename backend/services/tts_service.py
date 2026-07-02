"""Converts a podcast script to an MP3 file.

Architecture note (per spec: "support replacing gTTS with ElevenLabs later"):
This module exposes a single function, `synthesize_speech`, with a stable
signature (script text in, file path + duration out). To swap providers,
only this file changes — routers/services calling it stay identical. When
you add ElevenLabs, branch on a `TTS_PROVIDER` env var here rather than
scattering provider checks elsewhere.
"""

from __future__ import annotations

import re
import uuid
from dataclasses import dataclass

from fastapi import HTTPException
from gtts import gTTS
from mutagen.mp3 import MP3

from config import AUDIO_DIR


@dataclass
class SpeechResult:
    file_path: str
    duration_seconds: float


def _script_to_plain_speech(script: str) -> str:
    """Strip 'Host:' / 'Expert:' speaker labels — gTTS is single-voice, so we
    flatten to plain narration text rather than reading labels aloud."""
    lines = script.splitlines()
    spoken = []
    for line in lines:
        cleaned = re.sub(r"^\s*(Host|Expert)\s*:\s*", "", line, flags=re.IGNORECASE)
        if cleaned.strip():
            spoken.append(cleaned.strip())
    return " ".join(spoken)


def synthesize_speech(script: str) -> SpeechResult:
    plain_text = _script_to_plain_speech(script)
    if not plain_text:
        raise HTTPException(status_code=422, detail="Podcast script was empty after processing.")

    filename = f"{uuid.uuid4()}.mp3"
    file_path = AUDIO_DIR / filename

    try:
        tts = gTTS(text=plain_text, lang="en", slow=False)
        tts.save(str(file_path))
    except Exception as exc:
        raise HTTPException(
            status_code=502, detail="Failed to generate podcast audio."
        ) from exc

    try:
        duration = MP3(str(file_path)).info.length
    except Exception:
        duration = 0.0

    return SpeechResult(file_path=str(file_path), duration_seconds=round(duration, 1))
