import { useRef, useState } from "react";
import { toast } from "sonner";
import { FileUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { extractTextFromPdf } from "@/lib/pdf-extract";
import { RESUME_MAX_LENGTH } from "@/lib/schemas";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

interface ResumeUploadProps {
  fileName?: string | null;
  onExtracted: (text: string, fileName: string) => void;
}

export function ResumeUpload({ fileName, onExtracted }: ResumeUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);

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

      onExtracted(text, file.name);
      toast.success(
        wasTruncated
          ? `Resume imported and trimmed to ${RESUME_MAX_LENGTH.toLocaleString()} characters.`
          : `Imported "${file.name}" and saved locally.`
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
    <div className="flex items-center gap-1.5">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="xs"
        className="gap-1"
        disabled={isParsing}
        onClick={() => inputRef.current?.click()}
      >
        {isParsing ? (
          <Loader2 className="size-3 animate-spin" />
        ) : (
          <FileUp className="size-3" />
        )}
        {isParsing ? "Reading..." : fileName ? "Replace PDF" : "Upload PDF"}
      </Button>
    </div>
  );
}
