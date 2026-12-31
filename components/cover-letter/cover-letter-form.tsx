"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/shared/kbd";
import { LabeledTextarea } from "@/components/shared/labeled-textarea";
import { ToneSelector } from "@/components/cover-letter/tone-selector";
import { ResumeUpload } from "@/components/cover-letter/resume-upload";
import {
  coverLetterSchema,
  JOB_DESCRIPTION_MAX_LENGTH,
  RESUME_MAX_LENGTH,
  type CoverLetterFormValues,
} from "@/lib/schemas";

interface CoverLetterFormProps {
  onSubmit: (values: CoverLetterFormValues) => void;
  isSubmitting: boolean;
}

export function CoverLetterForm({ onSubmit, isSubmitting }: CoverLetterFormProps) {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CoverLetterFormValues>({
    resolver: zodResolver(coverLetterSchema),
    defaultValues: { jobDescription: "", resume: "", tone: "professional" },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Details</CardTitle>
        <CardDescription>
          Paste the job you&apos;re applying to and your resume. Nothing leaves
          your browser except the request to generate your letter.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              handleSubmit(onSubmit)();
            }
          }}
          className="flex flex-col gap-5"
        >
          <div>
            <Controller
              name="jobDescription"
              control={control}
              render={({ field }) => (
                <LabeledTextarea
                  id="jobDescription"
                  label="Job Description"
                  placeholder="Paste the full job description here..."
                  value={field.value}
                  onChange={field.onChange}
                  minHeight={140}
                  maxLength={JOB_DESCRIPTION_MAX_LENGTH}
                />
              )}
            />
            {errors.jobDescription && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.jobDescription.message}
              </p>
            )}
          </div>

          <div>
            <Controller
              name="resume"
              control={control}
              render={({ field }) => (
                <LabeledTextarea
                  id="resume"
                  label="Resume"
                  placeholder="Paste your resume text here, or upload a PDF..."
                  value={field.value}
                  onChange={field.onChange}
                  minHeight={140}
                  maxLength={RESUME_MAX_LENGTH}
                  action={
                    <ResumeUpload
                      onExtracted={(text) =>
                        setValue("resume", text, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                    />
                  }
                />
              )}
            />
            {errors.resume && (
              <p className="mt-1.5 text-xs text-destructive">
                {errors.resume.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground">Tone</span>
            <Controller
              name="tone"
              control={control}
              render={({ field }) => (
                <ToneSelector value={field.value} onChange={field.onChange} />
              )}
            />
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="submit"
              size="lg"
              className="h-11 flex-1 gap-2 sm:flex-none"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {isSubmitting ? "Generating..." : "Generate"}
            </Button>
            <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
              <Kbd>⌘</Kbd>
              <Kbd>Enter</Kbd>
            </span>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
