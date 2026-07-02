from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config import settings
from routers import download, generate, upload

app = FastAPI(
    title="AI Study Assistant API",
    description="Turns lecture slides into summaries, flashcards, quizzes, and podcasts.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router)
app.include_router(generate.router)
app.include_router(download.router)


@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc: HTTPException):
    # Consistent error shape for the frontend: { "detail": "human readable message" }
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})


@app.get("/api/health")
async def health_check() -> dict:
    return {"status": "ok"}
