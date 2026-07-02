"use client";

import { useState } from "react";
import type { StudyTab, UploadResponse } from "@/types";

/** Centralizes the "which file is loaded / which tab is active" state so
 * `page.tsx` stays a thin layout shell rather than a state dumping ground. */
export function useStudySession() {
  const [session, setSession] = useState<UploadResponse | null>(null);
  const [activeTab, setActiveTab] = useState<StudyTab>("summary");

  function startSession(result: UploadResponse) {
    setSession(result);
    setActiveTab("summary");
  }

  function reset() {
    setSession(null);
    setActiveTab("summary");
  }

  return { session, activeTab, setActiveTab, startSession, reset };
}
