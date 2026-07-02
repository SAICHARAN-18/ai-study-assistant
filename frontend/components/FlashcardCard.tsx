"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiChevronLeft, FiChevronRight, FiDownload, FiSearch, FiShuffle } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ApiRequestError, downloadUrl, fetchFlashcards } from "@/lib/api";
import type { FlashcardItem } from "@/types";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function FlashcardCard({ sessionId }: { sessionId: string }) {
  const [cards, setCards] = useState<FlashcardItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetchFlashcards(sessionId, 15);
        setCards(res.flashcards);
      } catch (err) {
        setError(err instanceof ApiRequestError ? err.message : "Failed to generate flashcards.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [sessionId]);

  const filteredCards = useMemo(() => {
    if (!searchTerm.trim()) return cards;
    const term = searchTerm.toLowerCase();
    return cards.filter(
      (c) => c.question.toLowerCase().includes(term) || c.answer.toLowerCase().includes(term)
    );
  }, [cards, searchTerm]);

  const current = filteredCards[index];

  function goTo(newIndex: number) {
    setIsFlipped(false);
    setIndex(Math.max(0, Math.min(newIndex, filteredCards.length - 1)));
  }

  function handleShuffle() {
    setCards((prev) => shuffleArray(prev));
    setIndex(0);
    setIsFlipped(false);
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <LoadingSpinner label="Generating flashcards..." />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="text-sm text-red-600 dark:text-red-400">{error}</CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Flashcards</CardTitle>
          <CardDescription>
            {filteredCards.length > 0 ? `Card ${index + 1} of ${filteredCards.length}` : "No matches"}
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowSearch((v) => !v)}>
            <FiSearch className="h-3.5 w-3.5" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleShuffle}>
            <FiShuffle className="h-3.5 w-3.5" />
            Shuffle
          </Button>
          <a href={downloadUrl("anki", sessionId)} download>
            <Button variant="outline" size="sm">
              <FiDownload className="h-3.5 w-3.5" />
              Anki
            </Button>
          </a>
        </div>
      </CardHeader>

      <CardContent>
        {showSearch && (
          <input
            type="text"
            placeholder="Search flashcards..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setIndex(0);
            }}
            className="mb-4 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-slate-700"
          />
        )}

        {current ? (
          <>
            <div
              className="relative h-64 w-full cursor-pointer [perspective:1200px] sm:h-72"
              onClick={() => setIsFlipped((v) => !v)}
            >
              <motion.div
                className="relative h-full w-full [transform-style:preserve-3d]"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
              >
                {/* Front */}
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 p-6 text-center [backface-visibility:hidden] dark:from-indigo-950/40 dark:to-violet-950/40">
                  <span className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-500">
                    Question
                  </span>
                  <p className="text-lg font-medium text-slate-800 dark:text-slate-100">
                    {current.question}
                  </p>
                  <span className="mt-4 text-xs text-slate-400">Click to flip</span>
                </div>
                {/* Back */}
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 p-6 text-center [backface-visibility:hidden] [transform:rotateY(180deg)] dark:from-emerald-950/40 dark:to-teal-950/40">
                  <span className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-500">
                    Answer
                  </span>
                  <p className="text-lg font-medium text-slate-800 dark:text-slate-100">
                    {current.answer}
                  </p>
                </div>
              </motion.div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={() => goTo(index - 1)} disabled={index === 0}>
                <FiChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => goTo(index + 1)}
                disabled={index === filteredCards.length - 1}
              >
                Next
                <FiChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </>
        ) : (
          <p className="py-10 text-center text-sm text-slate-400">No flashcards match your search.</p>
        )}
      </CardContent>
    </Card>
  );
}
