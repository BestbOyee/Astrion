import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface SectionLabelProps {
  /** Optional two-digit section index, e.g. "01". */
  index?: string;
  children: ReactNode;
  className?: string;
  tone?: "signal" | "muted";
}

/** Small technical eyebrow that introduces a page or homepage section. */
export function SectionLabel({
  index,
  children,
  className,
  tone = "signal",
}: SectionLabelProps) {
  return (
    <p
      className={cn(
        "eyebrow flex items-center gap-2.5",
        tone === "signal" ? "text-signal" : "text-mist",
        className,
      )}
    >
      {index ? <span className="text-dim">{index}</span> : null}
      <span
        aria-hidden="true"
        className={cn(
          "h-px w-5",
          tone === "signal" ? "bg-signal/50" : "bg-line-strong",
        )}
      />
      {children}
    </p>
  );
}
