"""Text preprocessing shared by every generation service.

Lecture PDFs/PPTs often extract with excess whitespace, repeated slide
numbers, and stray control characters. We clean once, here, rather than
duplicating cleanup logic inside each Groq prompt-builder.
"""

from __future__ import annotations

import re

# Groq's 70B model has a large context window, but we still cap input to
# keep latency and cost predictable, and to leave room for the completion.
MAX_INPUT_CHARS = 45_000


def clean_text(raw: str) -> str:
    text = raw.replace("\x00", " ")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Drop common slide-number artifacts like "Slide 4 of 20" on their own line
    text = re.sub(r"^\s*(slide|page)\s*\d+(\s*(of|/)\s*\d+)?\s*$", "", text,
                   flags=re.IGNORECASE | re.MULTILINE)
    return text.strip()


def truncate_for_llm(text: str, max_chars: int = MAX_INPUT_CHARS) -> str:
    if len(text) <= max_chars:
        return text
    # Truncate on a sentence boundary where possible so we don't cut mid-thought.
    truncated = text[:max_chars]
    last_period = truncated.rfind(". ")
    if last_period > max_chars * 0.8:
        truncated = truncated[: last_period + 1]
    return truncated + "\n\n[Content truncated for length]"


def word_count(text: str) -> int:
    return len(text.split())


def estimate_reading_minutes(text: str, wpm: int = 200) -> float:
    return round(word_count(text) / wpm, 1)
