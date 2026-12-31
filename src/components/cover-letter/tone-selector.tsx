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
              "flex flex-col items-start gap-0.5 rounded-lg border px-2.5 py-2 text-left transition-colors cursor-pointer",
              active
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background hover:bg-muted"
            )}
          >
            <span className="text-xs font-medium">{tone.label}</span>
            <span
              className={cn(
                "text-[11px] leading-snug",
                active ? "text-background/75" : "text-muted-foreground"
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
