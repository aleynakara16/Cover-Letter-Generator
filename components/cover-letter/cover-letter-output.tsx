"use client";

import { AlertCircle, Download, FileText, RotateCw, Square } from "lucide-react";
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
import { downloadTextAsPdf } from "@/lib/pdf";

interface CoverLetterOutputProps {
  content: string;
  isStreaming: boolean;
  error: string | null;
  hasSubmitted: boolean;
  onContentChange: (value: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onRegenerate: () => void;
}

export function CoverLetterOutput({
  content,
  isStreaming,
  error,
  hasSubmitted,
  onContentChange,
  onStop,
  onRetry,
  onRegenerate,
}: CoverLetterOutputProps) {
  const showContent = content.length > 0;
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Cover Letter</CardTitle>
        <CardDescription>
          {isStreaming
            ? "Generating your tailored cover letter..."
            : showContent
              ? `Ready to send · ${wordCount} words (click to edit)`
              : "Your generated letter, ready to send."}
        </CardDescription>
        {(showContent || isStreaming) && (
          <CardAction className="flex gap-2">
            {isStreaming ? (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={onStop}
              >
                <Square className="size-3.5 fill-current" />
                Stop
              </Button>
            ) : (
              <>
                <CopyButton text={content} />
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => downloadTextAsPdf(content, "cover-letter.pdf")}
                >
                  <Download className="size-3.5" />
                  PDF
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={onRegenerate}
                >
                  <RotateCw className="size-3.5" />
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
            title="Generation failed"
            description={error}
            action={
              <Button variant="outline" size="sm" onClick={onRetry} className="gap-1.5">
                <RotateCw className="size-3.5" />
                Retry
              </Button>
            }
          />
        ) : !hasSubmitted && !showContent ? (
          <EmptyState
            icon={FileText}
            title="Your cover letter will appear here"
            description="Fill in the job description and your resume, choose a tone, then hit Generate."
          />
        ) : isStreaming ? (
          <div className="rounded-xl border border-border bg-muted/30 p-5">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {content}
              <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-foreground align-middle" />
            </p>
          </div>
        ) : (
          <textarea
            aria-label="Generated cover letter"
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            rows={16}
            className="w-full resize-y rounded-xl border border-border bg-muted/30 p-5 text-sm leading-relaxed text-foreground outline-none transition-colors focus:border-ring focus:bg-background"
          />
        )}
      </CardContent>
    </Card>
  );
}
