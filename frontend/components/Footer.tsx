export function Footer() {
  return (
    <footer id="about" className="border-t border-slate-200 py-10 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 text-center sm:px-6">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          AI Study Assistant — turn lecture slides into summaries, flashcards, quizzes, and podcasts.
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Built with Next.js, FastAPI, and Groq (Llama 3.3 70B). &copy; {new Date().getFullYear()}
        </p>
      </div>
    </footer>
  );
}
