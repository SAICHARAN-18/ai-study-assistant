import { FiCheckCircle, FiXCircle } from "react-icons/fi";
import { cn } from "@/lib/utils";
import type { QuizAnswer, QuizQuestion } from "@/types";

interface QuizCardProps {
  question: QuizQuestion;
  selectedIndex: QuizAnswer;
  onSelect?: (index: number) => void;
  /** "answering" = interactive, no reveal. "review" = read-only with correctness shown. */
  mode: "answering" | "review";
  questionNumber?: number;
}

export function QuizCard({ question, selectedIndex, onSelect, mode, questionNumber }: QuizCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="mb-5 text-base font-semibold leading-relaxed text-slate-800 dark:text-slate-100">
        {questionNumber != null && (
          <span className="mr-2 text-indigo-500">{questionNumber}.</span>
        )}
        {question.question}
      </p>

      <div className="space-y-3">
        {question.options.map((option, i) => {
          const isSelected = selectedIndex === i;
          const isCorrectOption = i === question.correct_answer_index;

          let stateClasses =
            "border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-700 dark:hover:bg-indigo-950/20";

          if (mode === "review") {
            if (isCorrectOption) {
              stateClasses = "border-emerald-400 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/30";
            } else if (isSelected && !isCorrectOption) {
              stateClasses = "border-red-400 bg-red-50 dark:border-red-600 dark:bg-red-950/30";
            } else {
              stateClasses = "border-slate-200 opacity-60 dark:border-slate-800";
            }
          } else if (isSelected) {
            stateClasses = "border-indigo-500 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/30";
          }

          return (
            <label
              key={i}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-sm transition-all duration-150",
                mode === "review" && "cursor-default",
                stateClasses
              )}
            >
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name={question.id}
                  checked={isSelected}
                  disabled={mode === "review"}
                  onChange={() => onSelect?.(i)}
                  className="h-4 w-4 accent-indigo-600"
                />
                <span className="text-slate-700 dark:text-slate-200">{option}</span>
              </span>

              {mode === "review" && isCorrectOption && (
                <FiCheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
              )}
              {mode === "review" && isSelected && !isCorrectOption && (
                <FiXCircle className="h-4 w-4 shrink-0 text-red-500" />
              )}
            </label>
          );
        })}
      </div>

      {mode === "review" && question.explanation && (
        <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
          <span className="font-semibold text-slate-600 dark:text-slate-300">Why: </span>
          {question.explanation}
        </p>
      )}
    </div>
  );
}
