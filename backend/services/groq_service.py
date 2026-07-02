"""All LLM calls go through this module. Centralizing prompts here means:
  - one place to tune prompt wording
  - one place to handle Groq API errors consistently
  - routers stay thin and only orchestrate

Uses httpx (async) directly against Groq's OpenAI-compatible endpoint rather
than pulling in the full openai SDK, to keep the dependency footprint small.
"""

from __future__ import annotations

import json
import re
import uuid

import httpx
from fastapi import HTTPException

from config import settings
from utils.text_utils import truncate_for_llm

REQUEST_TIMEOUT = httpx.Timeout(60.0, connect=10.0)


async def _call_groq(
    system_prompt: str,
    user_prompt: str,
    *,
    json_mode: bool = False,
    temperature: float = 0.4,
) -> str:
    if not settings.GROQ_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="Server is missing GROQ_API_KEY. Add it to backend/.env and restart.",
        )

    payload: dict = {
        "model": settings.GROQ_MODEL,
        "temperature": temperature,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    headers = {
        "Authorization": f"Bearer {settings.GROQ_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
            resp = await client.post(settings.GROQ_API_URL, json=payload, headers=headers)
    except httpx.TimeoutException as exc:
        raise HTTPException(
            status_code=504, detail="The AI request timed out. Please try again."
        ) from exc
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=502, detail="Could not reach the AI provider. Check your network."
        ) from exc

    if resp.status_code == 401:
        raise HTTPException(status_code=500, detail="Invalid Groq API key.")
    if resp.status_code == 429:
        raise HTTPException(
            status_code=429, detail="Rate limit hit on the AI provider. Please wait and retry."
        )
    if resp.status_code >= 400:
        raise HTTPException(
            status_code=502,
            detail=f"AI provider returned an error ({resp.status_code}).",
        )

    data = resp.json()
    try:
        return data["choices"][0]["message"]["content"]
    except (KeyError, IndexError) as exc:
        raise HTTPException(
            status_code=502, detail="Unexpected response shape from AI provider."
        ) from exc


def _extract_json(raw: str) -> dict:
    """Groq's json_object mode is reliable, but this is a safety net in case
    the model wraps output in markdown fences despite instructions."""
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(json)?", "", cleaned).strip()
    cleaned = re.sub(r"```$", "", cleaned).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise HTTPException(
            status_code=502,
            detail="AI response was not valid JSON. Please try regenerating.",
        ) from exc


# ---------------------------------------------------------------------------
# Summary
# ---------------------------------------------------------------------------

async def generate_summary(text: str) -> str:
    system = (
        "You are an expert academic note-taker. Generate concise, well-structured "
        "educational study notes from lecture content. Use markdown headings (##) "
        "for major topics and bullet points for key facts. Be faithful to the "
        "source material — do not invent facts that aren't supported by it."
    )
    user = f"Lecture content:\n\n{truncate_for_llm(text)}\n\nGenerate the study notes now."
    return await _call_groq(system, user, temperature=0.3)


# ---------------------------------------------------------------------------
# Flashcards
# ---------------------------------------------------------------------------

async def generate_flashcards(text: str, count: int) -> list[dict]:
    system = (
        "You are an expert at creating spaced-repetition flashcards. Generate "
        "clear question-answer pairs from the given lecture content, suitable "
        "for a student reviewing for an exam. Questions should test understanding, "
        "not just recall of exact wording. Respond ONLY with a JSON object of the "
        'exact shape: {"flashcards": [{"question": "...", "answer": "..."}]}'
    )
    user = (
        f"Lecture content:\n\n{truncate_for_llm(text)}\n\n"
        f"Generate exactly {count} flashcards as JSON."
    )
    raw = await _call_groq(system, user, json_mode=True, temperature=0.5)
    parsed = _extract_json(raw)
    items = parsed.get("flashcards", [])
    if not items:
        raise HTTPException(status_code=502, detail="AI did not return any flashcards.")

    return [
        {
            "id": str(uuid.uuid4()),
            "question": item.get("question", "").strip(),
            "answer": item.get("answer", "").strip(),
        }
        for item in items
        if item.get("question") and item.get("answer")
    ]


# ---------------------------------------------------------------------------
# Quiz
# ---------------------------------------------------------------------------

async def generate_quiz(text: str, question_count: int) -> list[dict]:
    system = (
        "You are an expert exam writer. Generate multiple-choice questions from "
        "the given lecture content. Each question must have exactly 4 options "
        "with exactly one correct answer, plus a short explanation of why that "
        "answer is correct. Avoid trivial or ambiguous questions. Respond ONLY "
        "with a JSON object of the exact shape: "
        '{"questions": [{"question": "...", "options": ["...", "...", "...", "..."], '
        '"correct_answer_index": 0, "explanation": "..."}]}'
    )
    user = (
        f"Lecture content:\n\n{truncate_for_llm(text)}\n\n"
        f"Generate exactly {question_count} multiple-choice questions as JSON."
    )
    raw = await _call_groq(system, user, json_mode=True, temperature=0.5)
    parsed = _extract_json(raw)
    items = parsed.get("questions", [])
    if not items:
        raise HTTPException(status_code=502, detail="AI did not return any quiz questions.")

    questions = []
    for item in items:
        options = item.get("options", [])
        idx = item.get("correct_answer_index")
        if len(options) != 4 or not isinstance(idx, int) or not (0 <= idx <= 3):
            continue  # skip malformed questions rather than failing the whole batch
        questions.append(
            {
                "id": str(uuid.uuid4()),
                "question": item.get("question", "").strip(),
                "options": options,
                "correct_answer_index": idx,
                "explanation": item.get("explanation", "").strip(),
            }
        )

    if not questions:
        raise HTTPException(
            status_code=502, detail="AI returned malformed quiz data. Please try again."
        )
    return questions


# ---------------------------------------------------------------------------
# Podcast script
# ---------------------------------------------------------------------------

async def generate_podcast_script(text: str) -> str:
    system = (
        "You write natural, engaging educational podcast scripts. Create a "
        "conversation between two instructors — 'Host' and 'Expert' — discussing "
        "the lecture content in an accessible, conversational way, as if explaining "
        "it to students. Use a 'Host:' / 'Expert:' prefix on each line. Keep it "
        "focused and around 60-90 conversational turns total; no stage directions "
        "or sound effects, just spoken dialogue."
    )
    user = f"Lecture content:\n\n{truncate_for_llm(text)}\n\nWrite the podcast script now."
    return await _call_groq(system, user, temperature=0.6)
