"use client";

import { useEffect, useState } from "react";
import { FiChevronDown, FiChevronUp, FiCopy, FiDownload, FiRefreshCw } from "react-icons/fi";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { SkeletonLines } from "@/components/LoadingSpinner";
import { ApiRequestError, downloadUrl, fetchSummary } from "@/lib/api";

const COLLAPSED_HEIGHT = 320;

export function SummaryCard({ sessionId }: { sessionId: string }) {
  const [summary, setSummary] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [readingTime, setReadingTime] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  async function load(regenerate = false) {
    regenerate ? setIsRegenerating(true) : setIsLoading(true);
    setError(null);
    try {
      const res = await fetchSummary(sessionId, regenerate);
      setSummary(res.summary);
      setWordCount(res.word_count);
      setReadingTime(res.reading_time_minutes);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to generate summary.");
    } finally {
      setIsLoading(false);
      setIsRegenerating(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  function handleCopy() {
    navigator.clipboard.writeText(summary);
    toast.success("Summary copied to clipboard.");
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Study Summary</CardTitle>
          <CardDescription>
            {isLoading ? "Generating your notes..." : `${wordCount} words · ${readingTime} min read`}
          </CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => load(true)}
          isLoading={isRegenerating}
          disabled={isLoading}
        >
          <FiRefreshCw className="h-3.5 w-3.5" />
          Regenerate
        </Button>
      </CardHeader>

      <CardContent>
        {isLoading && <SkeletonLines count={6} />}

        {error && !isLoading && (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400">
            {error}
            <Button variant="ghost" size="sm" className="ml-2" onClick={() => load()}>
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !error && (
          <>
            <div
              className="prose prose-slate max-w-none overflow-hidden whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:prose-invert dark:text-slate-300"
              style={{ maxHeight: expanded ? "none" : COLLAPSED_HEIGHT }}
            >
              {summary}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              <Button variant="outline" size="sm" onClick={() => setExpanded((v) => !v)}>
                {expanded ? <FiChevronUp className="h-3.5 w-3.5" /> : <FiChevronDown className="h-3.5 w-3.5" />}
                {expanded ? "Collapse" : "Expand"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopy}>
                <FiCopy className="h-3.5 w-3.5" />
                Copy
              </Button>
              <a href={downloadUrl("summary", sessionId)} download>
                <Button variant="outline" size="sm">
                  <FiDownload className="h-3.5 w-3.5" />
                  Download .txt
                </Button>
              </a>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
