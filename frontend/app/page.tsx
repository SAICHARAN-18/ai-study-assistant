"use client";

import { FiBookOpen, FiFileText, FiHeadphones, FiLayers, FiZap } from "react-icons/fi";
import { UploadCard } from "@/components/UploadCard";
import { SummaryCard } from "@/components/SummaryCard";
import { FlashcardCard } from "@/components/FlashcardCard";
import { Quiz } from "@/components/quiz/Quiz";
import { PodcastCard } from "@/components/PodcastCard";
import { DownloadSection } from "@/components/DownloadSection";
import { Button } from "@/components/ui/Button";
import { useStudySession } from "@/hooks/useStudySession";
import { cn } from "@/lib/utils";
import type { StudyTab } from "@/types";

const TABS: { id: StudyTab; label: string; icon: typeof FiFileText }[] = [
  { id: "summary", label: "Summary", icon: FiFileText },
  { id: "flashcards", label: "Flashcards", icon: FiLayers },
  { id: "quiz", label: "Quiz", icon: FiBookOpen },
  { id: "podcast", label: "Podcast", icon: FiHeadphones },
  { id: "download", label: "Downloads", icon: FiZap },
];

const FEATURES = [
  { title: "Smart Summaries", desc: "Structured notes with headings and key points, generated in seconds.", icon: FiFileText },
  { title: "Spaced-Repetition Flashcards", desc: "10-20 question/answer pairs, exportable straight to Anki.", icon: FiLayers },
  { title: "Interactive Quizzes", desc: "One question at a time, real scoring, no answers revealed early.", icon: FiBookOpen },
  { title: "AI Podcasts", desc: "A two-host conversation walking through your lecture, as audio.", icon: FiHeadphones },
];

export default function Home() {
  const { session, activeTab, setActiveTab, startSession, reset } = useStudySession();

  return (
    <div className="hero-gradient">
      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 pb-12 pt-16 text-center sm:px-6 sm:pt-24">
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
          <FiZap className="h-3 w-3" /> Powered by Llama 3.3 70B on Groq
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          AI Study Assistant
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-500 dark:text-slate-400">
          Convert lecture slides into summaries, flashcards, quizzes and podcasts using AI.
        </p>
        {!session && (
          <div className="mt-8 flex items-center justify-center gap-3">
            <a href="#upload">
              <Button size="lg">Get Started</Button>
            </a>
            <a href="#features">
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </a>
          </div>
        )}
      </section>

      {/* Upload / Study area */}
      <section id="upload" className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        {!session ? (
          <UploadCard onUploadComplete={startSession} />
        ) : (
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{session.filename}</p>
                <p className="text-xs text-slate-400">
                  {session.page_or_slide_count} pages/slides · {session.word_count} words extracted
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={reset}>
                Upload a different file
              </Button>
            </div>

            <div className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors sm:flex-none sm:px-4",
                      isActive
                        ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm"
                        : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTab === "summary" && <SummaryCard sessionId={session.session_id} />}
            {activeTab === "flashcards" && <FlashcardCard sessionId={session.session_id} />}
            {activeTab === "quiz" && <Quiz sessionId={session.session_id} />}
            {activeTab === "podcast" && <PodcastCard sessionId={session.session_id} />}
            {activeTab === "download" && <DownloadSection sessionId={session.session_id} />}
          </div>
        )}
      </section>

      {/* Features */}
      {!session && (
        <section id="features" className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-600 dark:from-indigo-900/50 dark:to-violet-900/50 dark:text-indigo-400">
                  <f.icon className="h-5 w-5" />
                </div>
                <h3 className="mb-1 font-semibold text-slate-800 dark:text-slate-100">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
