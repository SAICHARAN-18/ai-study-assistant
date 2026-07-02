import { FiDownload, FiFileText, FiHeadphones, FiLayers } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { downloadUrl } from "@/lib/api";

const DOWNLOADS = [
  { kind: "summary" as const, label: "Summary", ext: ".txt", icon: FiFileText },
  { kind: "anki" as const, label: "Flashcards", ext: ".apkg", icon: FiLayers },
  { kind: "podcast" as const, label: "Podcast", ext: ".mp3", icon: FiHeadphones },
];

export function DownloadSection({ sessionId }: { sessionId: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Downloads</CardTitle>
        <CardDescription>
          Generate each section above first — its download unlocks once it's ready.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-3">
        {DOWNLOADS.map(({ kind, label, ext, icon: Icon }) => (
          <a key={kind} href={downloadUrl(kind, sessionId)} download>
            <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 p-5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-slate-800">
              <Icon className="h-6 w-6 text-indigo-500" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
              <span className="text-xs text-slate-400">{ext}</span>
              <Button variant="ghost" size="sm" className="mt-1">
                <FiDownload className="h-3.5 w-3.5" />
                Download
              </Button>
            </div>
          </a>
        ))}
      </CardContent>
    </Card>
  );
}
