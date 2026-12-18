import Link from "next/link";
import {
  getPathwayById,
  type Pathway,
  type PathwayId,
} from "@/content/pathways";
import { ArrowRightIcon } from "@/components/ui/Icons";

interface PathwayConnectionsProps {
  pathwayIds: readonly PathwayId[];
  /** Short list of concepts demonstrated by the page's lab. */
  concepts?: readonly string[];
}

/**
 * Compact links from an experiment page to the guided pathways that use it.
 * Only pathways that actually include the lab are passed in.
 */
export function PathwayConnections({
  pathwayIds,
  concepts,
}: PathwayConnectionsProps) {
  const pathways = pathwayIds
    .map((id) => getPathwayById(id))
    .filter((pathway): pathway is Pathway => Boolean(pathway));

  if (pathways.length === 0) return null;

  return (
    <nav
      aria-label="Guided pathways using this experiment"
      className="mt-8 surface-card p-5 sm:p-6"
    >
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-8">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
            Guided pathways
          </p>
          <h2 className="mt-2 text-lg font-semibold tracking-[-0.015em] text-frost sm:text-xl">
            Continue this experiment in a pathway
          </h2>
          {concepts && concepts.length > 0 ? (
            <p className="mt-2 text-xs leading-5 text-mist">
              <span className="font-medium text-frost">
                Concepts in this lab:
              </span>{" "}
              {concepts.join(" · ")}.
            </p>
          ) : null}
          <p className="mt-2 text-xs leading-5 text-dim">
            Each pathway links a lesson, simulations, a real mission or
            spacecraft, and an engineering decision. Progress stays in your
            browser.
          </p>
        </div>

        <ul className="grid grid-cols-1 gap-2.5">
          {pathways.map((pathway) => (
            <li key={pathway.id}>
              <Link
                href={`/learn/pathways/${pathway.slug}`}
                className="surface-interactive flex items-center gap-3 rounded-xl border border-line/80 bg-white/[0.015] px-3.5 py-3"
              >
                <span className="font-mono text-[11px] tabular-nums text-signal">
                  {pathway.index}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-frost">
                    {pathway.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-5 text-dim">
                    {pathway.level} · about {pathway.estimatedMinutes} min ·{" "}
                    {pathway.steps.length} steps
                  </span>
                </span>
                <ArrowRightIcon className="h-4 w-4 shrink-0 text-signal" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
