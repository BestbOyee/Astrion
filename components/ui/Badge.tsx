import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "signal" | "neutral" | "warn";

const TONE_CLASSES: Record<BadgeTone, string> = {
  signal: "border-signal/25 bg-signal/[0.08] text-signal",
  neutral: "border-line-strong bg-white/[0.03] text-mist",
  warn: "border-solar/25 bg-solar/[0.07] text-solar",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

/** Small uppercase status label used for availability, selection, and model state. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase leading-none tracking-[0.14em]",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
