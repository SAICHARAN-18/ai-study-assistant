"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { FiDownload, FiPause, FiPlay } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ApiRequestError, downloadUrl, fetchPodcast } from "@/lib/api";
import { formatDuration } from "@/lib/utils";

export function PodcastCard({ sessionId }: { sessionId: string }) {
  const [audioUrl, setAudioUrl] = useState("");
  const [script, setScript] = useState("");
  const [duration, setDuration] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetchPodcast(sessionId);
        setAudioUrl(res.audio_url.startsWith("http") ? res.audio_url : downloadUrl("podcast", sessionId));
        setScript(res.script);
        setDuration(res.duration_seconds);
      } catch (err) {
        setError(err instanceof ApiRequestError ? err.message : "Failed to generate podcast.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [sessionId]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  }

  function handleSeek(e: ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio) return;
    const newTime = (Number(e.target.value) / 100) * duration;
    audio.currentTime = newTime;
    setProgress(Number(e.target.value));
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent>
          <LoadingSpinner label="Writing script & synthesizing audio..." />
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
      <CardHeader>
        <CardTitle>Podcast</CardTitle>
        <CardDescription>Estimated duration: {formatDuration(duration)}</CardDescription>
      </CardHeader>
      <CardContent>
        <audio
          ref={audioRef}
          src={audioUrl}
          onEnded={() => setIsPlaying(false)}
          onTimeUpdate={(e) => {
            const audio = e.currentTarget;
            if (audio.duration) setProgress((audio.currentTime / audio.duration) * 100);
          }}
          className="hidden"
        />

        <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
          <Button size="md" onClick={togglePlay} className="h-11 w-11 shrink-0 rounded-full p-0">
            {isPlaying ? <FiPause className="h-4 w-4" /> : <FiPlay className="h-4 w-4" />}
          </Button>
          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={handleSeek}
            className="h-1.5 flex-1 cursor-pointer accent-indigo-600"
          />
          <a href={downloadUrl("podcast", sessionId)} download>
            <Button variant="outline" size="sm">
              <FiDownload className="h-3.5 w-3.5" />
            </Button>
          </a>
        </div>

        <details className="mt-4 text-sm">
          <summary className="cursor-pointer font-medium text-slate-600 dark:text-slate-300">
            View script
          </summary>
          <p className="mt-2 whitespace-pre-wrap text-slate-500 dark:text-slate-400">{script}</p>
        </details>
      </CardContent>
    </Card>
  );
}
