"""Upload validation. Kept separate from routers so the rules are testable
in isolation and reusable if a second upload endpoint is added later."""

from __future__ import annotations

from pathlib import Path

from fastapi import HTTPException, UploadFile

from config import settings


def validate_upload(file: UploadFile, contents: bytes) -> None:
    """Raises HTTPException with a friendly message on any validation failure."""

    if not file.filename:
        raise HTTPException(status_code=400, detail="No file was selected.")

    ext = Path(file.filename).suffix.lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Unsupported file type '{ext}'. "
                f"Please upload one of: {', '.join(sorted(settings.ALLOWED_EXTENSIONS))}"
            ),
        )

    size_mb = len(contents) / (1024 * 1024)
    if size_mb > settings.MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=400,
            detail=(
                f"File is {size_mb:.1f}MB, which exceeds the "
                f"{settings.MAX_FILE_SIZE_MB}MB limit."
            ),
        )

    if size_mb == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
