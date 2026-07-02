"use client";

import { useEffect, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ProgressBar } from "@/components/quiz/ProgressBar";
import { QuizCard } from "@/components/quiz/QuizCard";
import { QuizResult } from "@/components/quiz/QuizResult";
import { ApiRequestError, fetchQuiz } from "@/lib/api";
import type { QuizAnswer, QuizQuestion } from "@/types";

export function Quiz({ sessionId }: { sessionId: string }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadQuiz() {
    setIsLoading(true);
    setError(null);
    setSubmitted(false);
    setCurrentIndex(0);
    try {
      const res = await fetchQuiz(sessionId, 10);
      setQuestions(res.questions);
      setAnswers(new Array(res.questions.length).fill(null));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to generate quiz.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  function selectAnswer(optionIndex: number) {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIndex;
      return next;
    });
  }

  function goNext() {
    if (currentIndex < questions.length - 1) setCurrentIndex((i) => i + 1);
  }

  function goPrevious() {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  }

  function handleRetake() {
    // Re-fetch a fresh set of questions rather than replaying the same ones,
    // so "retake" feels meaningful. If you'd rather replay identical
    // questions, replace this call with a local answers-array reset instead.
    loadQuiz();
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <LoadingSpinner label="Generating your quiz..." />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="text-sm text-red-600 dark:text-red-400">
          {error}
          <Button variant="ghost" size="sm" className="ml-2" onClick={loadQuiz}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (submitted) {
    return <QuizResult questions={questions} answers={answers} onRetake={handleRetake} />;
  }

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questions.length - 1;
  const hasAnsweredCurrent = answers[currentIndex] !== null;
  const allAnswered = answers.every((a) => a !== null);

  return (
    <div>
      <ProgressBar current={currentIndex} total={questions.length} />

      <QuizCard
        question={currentQuestion}
        selectedIndex={answers[currentIndex]}
        onSelect={selectAnswer}
        mode="answering"
      />

      <div className="mt-6 flex items-center justify-between">
        <Button variant="outline" onClick={goPrevious} disabled={currentIndex === 0}>
          <FiChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        {isLastQuestion ? (
          <Button
            onClick={() => setSubmitted(true)}
            disabled={!allAnswered}
            title={!allAnswered ? "Answer every question before submitting" : undefined}
          >
            Submit Quiz
          </Button>
        ) : (
          <Button
            onClick={goNext}
            disabled={!hasAnsweredCurrent}
            title={!hasAnsweredCurrent ? "Select an answer to continue" : undefined}
          >
            Next
            <FiChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
