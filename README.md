# AI Study Assistant

Turns lecture slides (PDF/PPT/PPTX) into AI-generated summaries, flashcards,
quizzes, and podcasts — built with Next.js 16 + FastAPI + Groq (Llama 3.3 70B).

## Project structure

```
ai-study-assistant/
├── backend/          FastAPI app
│   ├── main.py
│   ├── routers/      upload, generate, download
│   ├── services/      file_extraction, groq_service, tts_service, anki_service, storage
│   ├── models/        Pydantic schemas
│   └── utils/         validators, text_utils
└── frontend/         Next.js 16 App Router app
    ├── app/            pages, layout, global styles
    ├── components/     Navbar, UploadCard, SummaryCard, FlashcardCard, quiz/, PodcastCard, DownloadSection, ui/
    ├── hooks/
    ├── lib/            typed API client
    └── types/
```

## 1. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# then edit .env and paste in your real GROQ_API_KEY
# get one at https://console.groq.com

uvicorn main:app --reload --port 8000
```

Backend now runs at `http://localhost:8000`. Interactive API docs at
`http://localhost:8000/docs`.

## 2. Frontend setup

```bash
cd frontend
npm install

cp .env.local.example .env.local
# defaults to http://localhost:8000, change if your backend runs elsewhere

npm run dev
```

Frontend now runs at `http://localhost:3000`.

## 3. Try it

1. Open `http://localhost:3000`, click **Get Started**.
2. Drag in a PDF or PPTX lecture file.
3. Once processed, use the tab bar to jump between **Summary**, **Flashcards**,
   **Quiz**, **Podcast**, and **Downloads**.
4. The quiz shows one question at a time, doesn't reveal answers until you
   submit, and highlights correct (green) / incorrect (red) selections in the
   review screen afterward.

## Notes on what's real vs. what's a placeholder

- Every backend route and service is fully implemented and calls the real
  Groq chat completions endpoint, real pdfplumber/python-pptx extraction,
  real gTTS synthesis, and real genanki `.apkg` packaging.
- Session data (extracted text, generated summary/flashcards/quiz/podcast) is
  stored **in memory** (`backend/services/storage.py`), not a database — per
  the spec, a real DB (Supabase/Postgres) is listed under "Future". Swapping
  it in later only requires editing that one file.
- Auth, RAG chat with documents, analytics dashboard, and mind maps are listed
  in the spec under "Future Enhancements" and are intentionally not built —
  the codebase is structured (routers/services split, typed API client) so
  they can be added without restructuring existing code.
- I could not run `npm install` / `pip install` / hit the real Groq API in
  the sandbox this was built in (no network access), so run and test it
  locally using the steps above.

## Deployment

- **Frontend → Vercel**: point it at `frontend/`, set `NEXT_PUBLIC_API_URL`
  to your deployed backend URL in Vercel's environment variables.
- **Backend → Railway/Render**: point it at `backend/`, set `GROQ_API_KEY`
  and `FRONTEND_ORIGINS` (your Vercel URL) in the service's environment
  variables. Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`.
