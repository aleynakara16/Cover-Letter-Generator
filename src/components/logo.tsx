import { cn } from "@/lib/utils";

export function Logo({
  className,
  iconOnly = false,
}: {
  className?: string;
  iconOnly?: boolean;
}) {
  return (
    <span
      className={cn("inline-flex items-center gap-2 font-semibold", className)}
    >
      <span className="relative flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-foreground">
        <span className="size-2.5 rounded-[3px] bg-gradient-to-br from-accent to-sky-400" />
      </span>
      {!iconOnly && (
        <span className="text-[15px] tracking-tight">easyCover</span>
      )}
    </span>
  );
}
