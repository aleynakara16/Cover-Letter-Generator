import type * as React from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CharacterCounter } from "@/components/shared/character-counter";
import { useAutoResizeTextarea } from "@/hooks/use-auto-resize-textarea";
import { cn } from "@/lib/utils";

interface LabeledTextareaProps {
  id: string;
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  minHeight?: number;
  maxHeight?: number;
  maxLength?: number;
  hint?: string;
  className?: string;
  action?: React.ReactNode;
}

export function LabeledTextarea({
  id,
  label,
  placeholder,
  value,
  onChange,
  minHeight = 110,
  maxHeight = 260,
  maxLength,
  hint,
  className,
  action,
}: LabeledTextareaProps) {
  const ref = useAutoResizeTextarea(value, maxHeight);

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        <div className="flex items-center gap-2">
          {action}
          <CharacterCounter current={value.length} max={maxLength} />
        </div>
      </div>
      <Textarea
        ref={ref}
        id={id}
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        style={{ minHeight, maxHeight }}
        className="resize-none"
      />
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}
