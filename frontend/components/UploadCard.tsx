"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import { FiFile, FiUploadCloud } from "react-icons/fi";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ApiRequestError, uploadFile } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { UploadResponse } from "@/types";

const ACCEPTED_EXTENSIONS = [".pdf", ".ppt", ".pptx"];

interface UploadCardProps {
  onUploadComplete: (result: UploadResponse) => void;
}

export function UploadCard({ onUploadComplete }: UploadCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSetFile = useCallback((file: File) => {
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!ACCEPTED_EXTENSIONS.includes(ext)) {
      toast.error(`Unsupported file type. Please upload a PDF, PPT, or PPTX.`);
      return;
    }
    setSelectedFile(file);
  }, []);

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSetFile(file);
  }

  async function handleUpload() {
    if (!selectedFile) return;
    setIsUploading(true);
    setProgress(0);

    // Simulated progress: the fetch API has no native upload-progress event
    // without XHR. For a smoother-feeling UX without adding an XHR wrapper,
    // we animate toward 90% while the request is in flight, then snap to
    // 100% on success. Swap for a real XHR/axios `onUploadProgress` if you
    // need byte-accurate progress for very large files.
    const interval = setInterval(() => {
      setProgress((p) => (p < 90 ? p + Math.random() * 15 : p));
    }, 300);

    try {
      const result = await uploadFile(selectedFile);
      setProgress(100);
      toast.success("File uploaded and processed successfully.");
      onUploadComplete(result);
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.message : "Upload failed. Please try again.";
      toast.error(message);
    } finally {
      clearInterval(interval);
      setIsUploading(false);
    }
  }

  return (
    <Card className="p-2">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-10 text-center transition-colors sm:p-16",
          isDragging
            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30"
            : "border-slate-300 hover:border-indigo-400 dark:border-slate-700"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_EXTENSIONS.join(",")}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) validateAndSetFile(file);
          }}
        />

        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 text-indigo-600 dark:from-indigo-900/50 dark:to-violet-900/50 dark:text-indigo-400">
          <FiUploadCloud className="h-7 w-7" />
        </div>

        {selectedFile ? (
          <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm dark:bg-slate-800">
            <FiFile className="h-4 w-4 text-indigo-500" />
            <span className="font-medium text-slate-700 dark:text-slate-200">{selectedFile.name}</span>
            <span className="text-slate-400">({(selectedFile.size / 1024 / 1024).toFixed(1)} MB)</span>
          </div>
        ) : (
          <div>
            <p className="text-base font-medium text-slate-700 dark:text-slate-200">
              Drag & drop your lecture file here
            </p>
            <p className="mt-1 text-sm text-slate-400">Supports PDF, PPT, and PPTX (up to 25MB)</p>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
        >
          Browse files
        </Button>
      </div>

      {selectedFile && (
        <div className="p-4">
          {isUploading && (
            <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
          <Button className="w-full" onClick={handleUpload} isLoading={isUploading}>
            {isUploading ? "Processing..." : "Generate Study Materials"}
          </Button>
        </div>
      )}
    </Card>
  );
}
