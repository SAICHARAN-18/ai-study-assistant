"""Extracts raw text from uploaded lecture files.

Two code paths:
- .pdf            -> pdfplumber
- .ppt / .pptx    -> python-pptx (.ppt legacy binary format is NOT supported
                      by python-pptx; see note below)
"""

from __future__ import annotations

import io
from dataclasses import dataclass

import pdfplumber
from fastapi import HTTPException
from pptx import Presentation

from utils.text_utils import clean_text


@dataclass
class ExtractionResult:
    text: str
    unit_count: int  # page count for PDF, slide count for PPT/PPTX


def extract_from_pdf(file_bytes: bytes) -> ExtractionResult:
    pages_text: list[str] = []
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text() or ""
                pages_text.append(page_text)
    except Exception as exc:  # pdfplumber raises varied exception types
        raise HTTPException(
            status_code=422,
            detail="Could not read this PDF. It may be corrupted, password-protected, "
                   "or a scanned image with no extractable text.",
        ) from exc

    combined = clean_text("\n\n".join(pages_text))
    if not combined:
        raise HTTPException(
            status_code=422,
            detail="No extractable text found in this PDF. If it's a scanned "
                   "document, OCR support is on the roadmap but not yet available.",
        )
    return ExtractionResult(text=combined, unit_count=len(pages_text))


def extract_from_pptx(file_bytes: bytes) -> ExtractionResult:
    try:
        prs = Presentation(io.BytesIO(file_bytes))
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail="Could not read this PowerPoint file. Note: legacy .ppt "
                   "(pre-2007 binary format) is not supported — please save as .pptx.",
        ) from exc

    slides_text: list[str] = []
    for slide in prs.slides:
        parts: list[str] = []
        for shape in slide.shapes:
            if shape.has_text_frame:
                for paragraph in shape.text_frame.paragraphs:
                    line = "".join(run.text for run in paragraph.runs)
                    if line.strip():
                        parts.append(line)
            if shape.has_table:
                for row in shape.table.rows:
                    parts.append(" | ".join(cell.text for cell in row.cells))
        slides_text.append("\n".join(parts))

    combined = clean_text("\n\n".join(slides_text))
    if not combined:
        raise HTTPException(
            status_code=422,
            detail="No extractable text found in this presentation.",
        )
    return ExtractionResult(text=combined, unit_count=len(prs.slides))


def extract_text(filename: str, file_bytes: bytes) -> ExtractionResult:
    ext = filename.lower().rsplit(".", 1)[-1]
    if ext == "pdf":
        return extract_from_pdf(file_bytes)
    if ext in ("ppt", "pptx"):
        return extract_from_pptx(file_bytes)
    raise HTTPException(status_code=400, detail=f"Unsupported file type: .{ext}")
