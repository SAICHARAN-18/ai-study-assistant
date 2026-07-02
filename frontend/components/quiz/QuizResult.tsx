import { FiAward, FiRotateCcw } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { QuizCard } from "@/components/quiz/QuizCard";
import type { QuizAnswer, QuizQuestion } from "@/types";

interface QuizResultProps {
  questions: QuizQuestion[];
  answers: QuizAnswer[];
  onRetake: () => void;
}

export function QuizResult({ questions, answers, onRetake }: QuizResultProps) {
  const score = questions.reduce(
    (acc, q, i) => acc + (answers[i] === q.correct_answer_index ? 1 : 0),
    0
  );
  const total = questions.length;
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;

  const scoreColor =
    percent >= 80 ? "text-emerald-500" : percent >= 50 ? "text-amber-500" : "text-red-500";

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-violet-50 p-8 text-center shadow-sm dark:border-slate-800 dark:from-indigo-950/30 dark:to-violet-950/30">
        <FiAward className={`mb-3 h-10 w-10 ${scoreColor}`} />
        <h3 className="text-2xl font-bold text-slate-800 dark:text-white">
          You scored {score}/{total}
        </h3>
        <p className={`mt-1 text-sm font-medium ${scoreColor}`}>{percent}% correct</p>
        <Button className="mt-5" onClick={onRetake}>
          <FiRotateCcw className="h-3.5 w-3.5" />
          Retake Quiz
        </Button>
      </div>

      <div className="space-y-4">
        {questions.map((q, i) => (
          <QuizCard
            key={q.id}
            question={q}
            selectedIndex={answers[i]}
            mode="review"
            questionNumber={i + 1}
          />
        ))}
      </div>
    </div>
  );
}
