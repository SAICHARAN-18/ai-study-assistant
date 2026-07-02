import type {
  FlashcardsResponse,
  PodcastResponse,
  QuizResponse,
  SummaryResponse,
  UploadResponse,
} from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

/** Thrown for any non-2xx response. Carries the backend's `detail` message
 * so components can show it directly instead of a generic "Error". */
export class ApiRequestError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `Request failed with status ${res.status}`;
    try {
      const body = await res.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // response wasn't JSON — fall back to the generic message above
    }
    throw new ApiRequestError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: formData,
  });
  return handleResponse<UploadResponse>(res);
}

export async function fetchSummary(
  sessionId: string,
  regenerate = false
): Promise<SummaryResponse> {
  const res = await fetch(`${API_BASE}/api/generate/summary`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, regenerate }),
  });
  return handleResponse<SummaryResponse>(res);
}

export async function fetchFlashcards(
  sessionId: string,
  count = 15
): Promise<FlashcardsResponse> {
  const res = await fetch(`${API_BASE}/api/generate/flashcards`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, count }),
  });
  return handleResponse<FlashcardsResponse>(res);
}

export async function fetchQuiz(
  sessionId: string,
  questionCount = 10
): Promise<QuizResponse> {
  const res = await fetch(`${API_BASE}/api/generate/quiz`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, question_count: questionCount }),
  });
  return handleResponse<QuizResponse>(res);
}

export async function fetchPodcast(sessionId: string): Promise<PodcastResponse> {
  const res = await fetch(`${API_BASE}/api/generate/podcast`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId }),
  });
  return handleResponse<PodcastResponse>(res);
}

export function downloadUrl(kind: "anki" | "podcast" | "summary", sessionId: string): string {
  return `${API_BASE}/api/download/${kind}/${sessionId}`;
}
