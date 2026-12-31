import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  CheckCircle2,
  FileText,
  Globe,
  Loader2,
  Pencil,
  Sparkles,
  Square,
  Trash2,
  X,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/shared/kbd";
import { LabeledTextarea } from "@/components/shared/labeled-textarea";
import { ToneSelector } from "@/components/cover-letter/tone-selector";
import { ResumeUpload } from "@/components/cover-letter/resume-upload";
import {
  extractJobFromActiveTab,
  type ExtractedJobResult,
} from "@/lib/page-extractor";
import {
  coverLetterSchema,
  JOB_DESCRIPTION_MAX_LENGTH,
  RESUME_MAX_LENGTH,
  type CoverLetterFormValues,
} from "@/lib/schemas";
import type { SavedResume, Tone } from "@/lib/types";

interface CoverLetterFormProps {
  savedResume: SavedResume | null;
  preferredTone: Tone;
  isSubmitting: boolean;
  onSubmit: (
    values: CoverLetterFormValues,
    meta?: { sourceTitle?: string; sourceUrl?: string }
  ) => void;
  onStop: () => void;
  onSaveResume: (text: string, fileName: string | null) => void;
  onClearResume: () => void;
  onToneChange: (tone: Tone) => void;
}

export function CoverLetterForm({
  savedResume,
  preferredTone,
  isSubmitting,
  onSubmit,
  onStop,
  onSaveResume,
  onClearResume,
  onToneChange,
}: CoverLetterFormProps) {
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CoverLetterFormValues>({
    resolver: zodResolver(coverLetterSchema),
    defaultValues: {
      jobDescription: "",
      resume: savedResume?.text ?? "",
      tone: preferredTone,
    },
  });

  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedMeta, setExtractedMeta] = useState<ExtractedJobResult | null>(
    null
  );
  const [isEditingResume, setIsEditingResume] = useState(!savedResume?.text);
  const [resumeFileName, setResumeFileName] = useState<string | null>(
    savedResume?.fileName ?? null
  );
  const saveTimerRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  const jobDescriptionValue = watch("jobDescription");
  const resumeValue = watch("resume");

  // Sync initial async storage load into form once.
  useEffect(() => {
    if (initializedRef.current) return;
    if (savedResume?.text) {
      setValue("resume", savedResume.text, { shouldValidate: false });
      setResumeFileName(savedResume.fileName);
      setIsEditingResume(false);
      initializedRef.current = true;
    }
  }, [savedResume, setValue]);

  useEffect(() => {
    setValue("tone", preferredTone, { shouldValidate: false });
  }, [preferredTone, setValue]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current !== null) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const scheduleResumeSave = (text: string, fileName: string | null) => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      onSaveResume(text, fileName);
    }, 400);
  };

  const handleExtractFromPage = async () => {
    setIsExtracting(true);
    try {
      const result = await extractJobFromActiveTab();
      setValue("jobDescription", result.text, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setExtractedMeta(result);

      const sourceNote =
        result.source === "selection"
          ? "selected text"
          : result.source === "selector"
            ? result.siteLabel
            : "page content";

      toast.success(
        result.wasTruncated
          ? `Captured from ${sourceNote} (trimmed to ${JOB_DESCRIPTION_MAX_LENGTH.toLocaleString()} chars).`
          : `Job description captured from ${sourceNote}.`
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not extract text from the active tab.";
      toast.error(message);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleClearSavedResume = () => {
    if (saveTimerRef.current !== null) {
      window.clearTimeout(saveTimerRef.current);
    }
    setValue("resume", "", { shouldValidate: false });
    setResumeFileName(null);
    setIsEditingResume(true);
    onClearResume();
    toast.success("Saved resume cleared.");
  };

  const submitForm = handleSubmit((values) => {
    onSubmit(values, {
      sourceTitle: extractedMeta?.pageTitle,
      sourceUrl: extractedMeta?.pageUrl,
    });
  });

  const hasSavedResume = Boolean(resumeValue.trim());

  return (
    <form
      onSubmit={submitForm}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isSubmitting) {
          e.preventDefault();
          void submitForm();
        }
      }}
      className="flex flex-col gap-3"
    >
      {/* Job Description Card */}
      <Card size="sm">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-0">
          <div className="flex items-center gap-1.5">
            <CardTitle>Job Description</CardTitle>
            {extractedMeta && (
              <Badge variant="secondary" className="max-w-[120px] truncate">
                {extractedMeta.source === "selection"
                  ? "Selection"
                  : extractedMeta.siteLabel}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {jobDescriptionValue.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setValue("jobDescription", "", { shouldValidate: false });
                  setExtractedMeta(null);
                }}
                aria-label="Clear job description"
                title="Clear"
              >
                <X className="size-3" />
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="xs"
              className="gap-1.5 border-accent/40 text-accent hover:bg-accent/10 hover:text-accent"
              disabled={isExtracting}
              onClick={handleExtractFromPage}
            >
              {isExtracting ? (
                <Loader2 className="size-3 animate-spin" />
              ) : (
                <Globe className="size-3" />
              )}
              {isExtracting ? "Reading..." : "Get from Page"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Controller
            name="jobDescription"
            control={control}
            render={({ field }) => (
              <LabeledTextarea
                id="jobDescription"
                label="Posting details"
                placeholder="Click 'Get from Page' on LinkedIn, Indeed, Greenhouse, Lever, Ashby, or Kariyer.net — or paste the job description here..."
                value={field.value}
                onChange={(val) => {
                  field.onChange(val);
                  if (!val.trim()) setExtractedMeta(null);
                }}
                minHeight={105}
                maxHeight={220}
                maxLength={JOB_DESCRIPTION_MAX_LENGTH}
              />
            )}
          />
          {errors.jobDescription && (
            <p className="mt-1.5 text-xs text-destructive">
              {errors.jobDescription.message}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Saved Resume Card */}
      <Card size="sm">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-0">
          <div className="flex items-center gap-1.5">
            <CardTitle>Resume</CardTitle>
            {hasSavedResume && (
              <Badge variant="success" className="gap-1">
                <CheckCircle2 className="size-3" />
                Saved
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            <ResumeUpload
              fileName={resumeFileName}
              onExtracted={(text, name) => {
                setValue("resume", text, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                setResumeFileName(name);
                setIsEditingResume(false);
                initializedRef.current = true;
                onSaveResume(text, name);
              }}
            />
            {hasSavedResume && (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => setIsEditingResume((v) => !v)}
                >
                  <Pencil className="size-3" />
                  {isEditingResume ? "Hide" : "Update"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={handleClearSavedResume}
                  aria-label="Clear saved resume"
                  title="Clear saved resume"
                >
                  <Trash2 className="size-3" />
                </Button>
              </>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {!isEditingResume && hasSavedResume ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-foreground">
                    {resumeFileName || "Saved resume text"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {resumeValue.length.toLocaleString()} characters · stored
                    locally
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <Controller
              name="resume"
              control={control}
              render={({ field }) => (
                <LabeledTextarea
                  id="resume"
                  label="Resume text"
                  placeholder="Paste your resume text here, or upload a PDF above. Saved automatically for future applications."
                  value={field.value}
                  onChange={(val) => {
                    field.onChange(val);
                    initializedRef.current = true;
                    scheduleResumeSave(val, resumeFileName);
                  }}
                  minHeight={100}
                  maxHeight={220}
                  maxLength={RESUME_MAX_LENGTH}
                />
              )}
            />
          )}
          {errors.resume && (
            <p className="mt-1.5 text-xs text-destructive">
              {errors.resume.message}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Tone & Submit Card */}
      <Card size="sm">
        <CardHeader className="pb-0">
          <CardTitle>Tone</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Controller
            name="tone"
            control={control}
            render={({ field }) => (
              <ToneSelector
                value={field.value}
                onChange={(nextTone) => {
                  field.onChange(nextTone);
                  onToneChange(nextTone);
                }}
              />
            )}
          />

          <div className="flex items-center gap-2">
            {isSubmitting ? (
              <Button
                type="button"
                variant="destructive"
                size="lg"
                className="flex-1 gap-2"
                onClick={onStop}
              >
                <Square className="size-3.5 fill-current" />
                Stop Generating
              </Button>
            ) : (
              <Button type="submit" size="lg" className="flex-1 gap-2">
                <Sparkles className="size-4" />
                Generate Cover Letter
              </Button>
            )}
            <span
              className="hidden items-center gap-1 text-[11px] text-muted-foreground min-[380px]:flex"
              title="Shortcut: Cmd/Ctrl + Enter"
            >
              <Kbd>⌘</Kbd>
              <Kbd>↵</Kbd>
            </span>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
