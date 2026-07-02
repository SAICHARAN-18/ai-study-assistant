/**
 * Types mirror `backend/models/schemas.py` field-for-field.
 * If you rename a field on the backend, update it here too.
 */

export interface UploadResponse {
  session_id: string;
  filename: string;
  page_or_slide_count: number;
  word_count: number;
  character_count: number;
}

export interface SummaryResponse {
  summary: string;
  word_count: number;
  reading_time_minutes: number;
}

export interface FlashcardItem {
  id: string;
  question: string;
  answer: string;
}

export interface FlashcardsResponse {
  flashcards: FlashcardItem[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer_index: number;
  explanation?: string;
}

export interface QuizResponse {
  questions: QuizQuestion[];
}

export interface PodcastResponse {
  audio_url: string;
  duration_seconds: number;
  script: string;
}

export interface ApiError {
  detail: string;
}

/** Which pipeline stage the user is currently viewing. */
export type StudyTab = "summary" | "flashcards" | "quiz" | "podcast" | "download";

/** A single answer slot during quiz-taking. `null` = not yet answered. */
export type QuizAnswer = number | null;
