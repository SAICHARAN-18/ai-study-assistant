"""
Centralized app configuration.

Reads secrets from environment variables ONLY (never hardcode keys).
Copy `.env.example` to `.env` and fill in your GROQ_API_KEY before running.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
STORAGE_DIR = BASE_DIR / "storage"
AUDIO_DIR = STORAGE_DIR / "audio"
ANKI_DIR = STORAGE_DIR / "anki"

for d in (STORAGE_DIR, AUDIO_DIR, ANKI_DIR):
    d.mkdir(parents=True, exist_ok=True)


class Settings:
    # --- Groq / LLM ---
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    GROQ_API_URL: str = "https://api.groq.com/openai/v1/chat/completions"

    # --- Uploads ---
    MAX_FILE_SIZE_MB: int = int(os.getenv("MAX_FILE_SIZE_MB", "25"))
    ALLOWED_EXTENSIONS: set[str] = {".pdf", ".ppt", ".pptx"}

    # --- CORS ---
    FRONTEND_ORIGINS: list[str] = os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:3000"
    ).split(",")

    # --- Quiz generation ---
    QUIZ_QUESTION_COUNT: int = 10

    # --- Flashcards ---
    FLASHCARD_MIN: int = 10
    FLASHCARD_MAX: int = 20


settings = Settings()

if not settings.GROQ_API_KEY:
    # Don't crash on import (e.g. during tests) — routers check this and
    # return a clean 500 with a helpful message instead of a stack trace.
    import warnings

    warnings.warn(
        "GROQ_API_KEY is not set. Set it in backend/.env before generating content."
    )
