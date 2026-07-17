"use client";

import { AlertCircle, Download, FileText, RotateCw } from "lucide-react";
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
  onRetry: () => void;
  onRegenerate: () => void;
}

export function CoverLetterOutput({
  content,
  isStreaming,
  error,
  hasSubmitted,
  onRetry,
  onRegenerate,
}: CoverLetterOutputProps) {
  const showContent = content.length > 0;

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Cover Letter</CardTitle>
        <CardDescription>Your generated letter, ready to send.</CardDescription>
        {showContent && (
          <CardAction className="flex gap-2">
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
              disabled={isStreaming}
              onClick={onRegenerate}
            >
              <RotateCw className="size-3.5" />
              Regenerate
            </Button>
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
        ) : (
          <div className="rounded-xl border border-border bg-muted/30 p-5">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {content}
              {isStreaming && (
                <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-foreground align-middle" />
              )}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
