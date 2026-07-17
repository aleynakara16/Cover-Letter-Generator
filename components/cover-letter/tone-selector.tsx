"use client";

import { TONES, type Tone } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ToneSelectorProps {
  value: Tone;
  onChange: (tone: Tone) => void;
}

export function ToneSelector({ value, onChange }: ToneSelectorProps) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {TONES.map((tone) => {
        const active = tone.value === value;
        return (
          <button
            key={tone.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(tone.value)}
            className={cn(
              "flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2.5 text-left transition-colors",
              active
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background hover:bg-muted"
            )}
          >
            <span className="text-sm font-medium">{tone.label}</span>
            <span
              className={cn(
                "text-xs leading-snug",
                active ? "text-background/70" : "text-muted-foreground"
              )}
            >
              {tone.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
