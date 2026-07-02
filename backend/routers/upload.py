from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, UploadFile

from models.schemas import UploadResponse
from services import storage
from services.file_extraction import extract_text
from utils.text_utils import word_count
from utils.validators import validate_upload

router = APIRouter(prefix="/api/upload", tags=["upload"])


@router.post("", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)) -> UploadResponse:
    contents = await file.read()
    validate_upload(file, contents)

    try:
        result = extract_text(file.filename, contents)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail="Unexpected error while processing the file."
        ) from exc

    session = storage.create_session(
        filename=file.filename,
        extracted_text=result.text,
        unit_count=result.unit_count,
    )

    return UploadResponse(
        session_id=session.session_id,
        filename=session.filename,
        page_or_slide_count=result.unit_count,
        word_count=word_count(result.text),
        character_count=len(result.text),
    )
