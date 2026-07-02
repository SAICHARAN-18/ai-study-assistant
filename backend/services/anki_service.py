"""Builds a downloadable .apkg Anki deck from generated flashcards."""

from __future__ import annotations

import random
import uuid

import genanki
from fastapi import HTTPException

from config import ANKI_DIR

# Fixed model ID so cards regenerated later still map to the same Anki note
# type on the user's machine (avoids duplicate note types on re-import).
_MODEL_ID = 1607392319
_BASIC_MODEL = genanki.Model(
    _MODEL_ID,
    "AI Study Assistant Basic",
    fields=[{"name": "Question"}, {"name": "Answer"}],
    templates=[
        {
            "name": "Card 1",
            "qfmt": "{{Question}}",
            "afmt": '{{FrontSide}}<hr id="answer">{{Answer}}',
        }
    ],
)


def build_anki_deck(flashcards: list[dict], deck_name: str = "AI Study Assistant") -> str:
    if not flashcards:
        raise HTTPException(status_code=400, detail="No flashcards to export.")

    deck_id = random.randrange(1 << 30, 1 << 31)
    deck = genanki.Deck(deck_id, deck_name)

    for card in flashcards:
        note = genanki.Note(
            model=_BASIC_MODEL,
            fields=[card["question"], card["answer"]],
        )
        deck.add_note(note)

    filename = f"{uuid.uuid4()}.apkg"
    file_path = ANKI_DIR / filename

    try:
        genanki.Package(deck).write_to_file(str(file_path))
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Failed to build Anki deck.") from exc

    return str(file_path)
