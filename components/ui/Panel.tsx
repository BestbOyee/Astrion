import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Base surface for information panels. */
export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line/80 bg-panel/80",
        className,
      )}
      {...props}
    />
  );
}
