"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { CoverLetterForm } from "@/components/cover-letter/cover-letter-form";
import { CoverLetterOutput } from "@/components/cover-letter/cover-letter-output";
import { useStreamingCompletion } from "@/hooks/use-streaming-completion";
import type { CoverLetterFormValues } from "@/lib/schemas";

export default function DashboardPage() {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const { content, setContent, isStreaming, error, run, stop, retry } =
    useStreamingCompletion({
      endpoint: "/api/cover-letter",
      onComplete: () => toast.success("Cover letter generated"),
    });

  const handleSubmit = (values: CoverLetterFormValues) => {
    setHasSubmitted(true);
    run(values);
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Cover Letter Generator"
        description="Paste a job description and your resume to generate a tailored, ready-to-send cover letter."
      />

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <CoverLetterForm onSubmit={handleSubmit} isSubmitting={isStreaming} />
        <CoverLetterOutput
          content={content}
          isStreaming={isStreaming}
          error={error}
          hasSubmitted={hasSubmitted}
          onContentChange={setContent}
          onStop={stop}
          onRetry={retry}
          onRegenerate={retry}
        />
      </div>
    </div>
  );
}
