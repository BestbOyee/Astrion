import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "signal" | "neutral" | "warn" | "ok" | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  signal: "border-signal/25 bg-signal/[0.08] text-signal",
  neutral: "border-line-strong bg-navy/60 text-mist",
  warn: "border-warning/25 bg-warning/[0.07] text-warning",
  ok: "border-success/25 bg-success/[0.07] text-success",
  danger: "border-danger/25 bg-danger/[0.07] text-danger",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

/** Small uppercase status label used for availability, selection, and model state. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium uppercase leading-none tracking-[0.1em]",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
