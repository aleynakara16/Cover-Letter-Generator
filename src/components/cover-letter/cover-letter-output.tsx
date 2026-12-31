import {
  AlertCircle,
  Download,
  FileText,
  RotateCw,
  Settings,
  Square,
} from "lucide-react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/shared/copy-button";
import { EmptyState } from "@/components/shared/empty-state";
import type { GeminiErrorCode } from "@/lib/gemini";
import { downloadTextAsPdf } from "@/lib/pdf";

interface CoverLetterOutputProps {
  content: string;
  isStreaming: boolean;
  error: string | null;
  errorCode: GeminiErrorCode | null;
  hasSubmitted: boolean;
  onContentChange: (value: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onRegenerate: () => void;
  onOpenSettings: () => void;
}

export function CoverLetterOutput({
  content,
  isStreaming,
  error,
  errorCode,
  hasSubmitted,
  onContentChange,
  onStop,
  onRetry,
  onRegenerate,
  onOpenSettings,
}: CoverLetterOutputProps) {
  const showContent = content.length > 0;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const isKeyError = errorCode === "missing_key" || errorCode === "invalid_key";

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Cover Letter</CardTitle>
        <CardDescription>
          {isStreaming
            ? "Generating your tailored cover letter..."
            : showContent
              ? `Ready to send · ${wordCount} words (click to edit)`
              : "Your generated letter will appear here."}
        </CardDescription>
        {(showContent || isStreaming) && (
          <CardAction className="flex flex-wrap justify-end gap-1.5">
            {isStreaming ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="gap-1"
                onClick={onStop}
              >
                <Square className="size-3 fill-current" />
                Stop
              </Button>
            ) : (
              <>
                <CopyButton text={content} size="xs" />
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="gap-1"
                  onClick={() => downloadTextAsPdf(content, "cover-letter.pdf")}
                >
                  <Download className="size-3" />
                  PDF
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  className="gap-1"
                  onClick={onRegenerate}
                >
                  <RotateCw className="size-3" />
                  Regenerate
                </Button>
              </>
            )}
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {error ? (
          <EmptyState
            icon={AlertCircle}
            title={
              errorCode === "invalid_key"
                ? "Invalid Gemini API key"
                : isKeyError
                  ? "Gemini API key required"
                  : "Generation failed"
            }
            description={error}
            action={
              <div className="flex items-center gap-2">
                {isKeyError && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={onOpenSettings}
                    className="gap-1.5"
                  >
                    <Settings className="size-3.5" />
                    Open Settings
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                  className="gap-1.5"
                >
                  <RotateCw className="size-3.5" />
                  Retry
                </Button>
              </div>
            }
          />
        ) : !hasSubmitted && !showContent ? (
          <EmptyState
            icon={FileText}
            title="Ready when you are"
            description="Capture a job posting from your active tab, make sure your resume is loaded, pick a tone, and hit Generate."
          />
        ) : isStreaming ? (
          <div className="rounded-lg border border-border bg-muted/30 p-3.5">
            <p className="whitespace-pre-wrap text-xs leading-relaxed text-foreground">
              {content}
              <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-foreground align-middle" />
            </p>
          </div>
        ) : (
          <textarea
            aria-label="Generated cover letter"
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            rows={15}
            className="w-full resize-y rounded-lg border border-border bg-muted/30 p-3.5 text-xs leading-relaxed text-foreground outline-none transition-colors focus:border-ring focus:bg-background"
          />
        )}
      </CardContent>
    </Card>
  );
}
