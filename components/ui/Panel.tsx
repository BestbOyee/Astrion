import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/** Base surface for information panels. */
export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("surface-card", className)} {...props} />;
}
