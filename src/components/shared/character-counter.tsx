import { cn } from "@/lib/utils";

interface CharacterCounterProps {
  current: number;
  min?: number;
  max?: number;
  className?: string;
}

export function CharacterCounter({
  current,
  min,
  max,
  className,
}: CharacterCounterProps) {
  const tooShort = min !== undefined && current < min;
  const tooLong = max !== undefined && current > max;

  return (
    <span
      className={cn(
        "font-mono text-[11px] tabular-nums text-muted-foreground",
        (tooShort || tooLong) && "text-destructive",
        className
      )}
    >
      {current.toLocaleString()}
      {max ? ` / ${max.toLocaleString()}` : ""}
    </span>
  );
}
