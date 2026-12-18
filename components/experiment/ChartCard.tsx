import type { ReactNode } from "react";
import { ChevronDownIcon } from "@/components/ui/Icons";

interface ChartCardProps {
  title: string;
  description: string;
  /** Short note shown under the chart, before the data table. */
  note?: ReactNode;
  /** Accessible table with the sampled values shown in the chart. */
  table: ReactNode;
  children: ReactNode;
}

/**
 * Shared frame for experiment graphs: title, caption, the chart itself, and
 * an optional sample table for readers who cannot use the visual plot.
 */
export function ChartCard({
  title,
  description,
  note,
  table,
  children,
}: ChartCardProps) {
  return (
    <figure className="flex min-w-0 flex-col surface-card p-4 sm:p-5">
      <figcaption>
        <h3 className="text-base font-medium tracking-[-0.01em] text-frost">
          {title}
        </h3>
        <p className="mt-1.5 text-sm leading-6 text-mist">{description}</p>
      </figcaption>

      <div className="mt-4 min-w-0" aria-hidden="true">
        {children}
      </div>

      {note ? (
        <p className="mt-2 text-[11px] leading-5 text-dim">{note}</p>
      ) : null}

      <details className="group/table mt-4 border-t border-line/60 pt-3">
        <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-sm text-xs font-medium text-mist transition-colors hover:text-frost">
          View data table
          <ChevronDownIcon className="h-4 w-4 text-dim transition-transform group-open/table:rotate-180" />
        </summary>
        <div className="mt-3 overflow-x-auto">{table}</div>
      </details>
    </figure>
  );
}
