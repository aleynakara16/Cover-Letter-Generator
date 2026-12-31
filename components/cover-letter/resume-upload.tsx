"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { FileUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { extractTextFromPdf } from "@/lib/pdf-extract";
import { RESUME_MAX_LENGTH } from "@/lib/schemas";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

interface ResumeUploadProps {
  onExtracted: (text: string) => void;
}

export function ResumeUpload({ onExtracted }: ResumeUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      toast.error("Please upload a PDF file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error("That PDF is too large — max 10MB.");
      return;
    }

    setIsParsing(true);
    try {
      const rawText = await extractTextFromPdf(file);
      if (!rawText) {
        toast.error(
          "Couldn't find readable text in that PDF. It may be a scanned image — try pasting your resume text instead."
        );
        return;
      }

      const wasTruncated = rawText.length > RESUME_MAX_LENGTH;
      const text = wasTruncated
        ? rawText.slice(0, RESUME_MAX_LENGTH).trim()
        : rawText;

      onExtracted(text);
      setFileName(file.name);
      toast.success(
        wasTruncated
          ? `Resume imported and trimmed to ${RESUME_MAX_LENGTH.toLocaleString()} characters`
          : "Resume imported from PDF"
      );
    } catch {
      toast.error(
        "Couldn't read that PDF. Try a different file, or paste your resume text instead."
      );
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-7 gap-1.5 text-xs"
        disabled={isParsing}
        onClick={() => inputRef.current?.click()}
      >
        {isParsing ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <FileUp className="size-3.5" />
        )}
        {isParsing ? "Reading PDF..." : fileName ? "Replace PDF" : "Upload PDF"}
      </Button>
      {fileName && !isParsing && (
        <span className="max-w-[140px] truncate text-xs text-muted-foreground">
          {fileName}
        </span>
      )}
    </div>
  );
}
