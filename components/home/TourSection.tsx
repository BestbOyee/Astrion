import Link from "next/link";
import { FIRST_VISIT_TOUR } from "@/content/tour";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";

/**
 * Lightweight, optional first-visit route. It links only to existing
 * experiences and does not change normal navigation or store any state.
 */
export function TourSection() {
  return (
    <section aria-labelledby="tour-heading" className="border-b border-line/60">
      <div className="section-shell">
        <div className="max-w-2xl">
          <SectionLabel>Optional first-visit tour</SectionLabel>
          <h2
            id="tour-heading"
            className="mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-frost sm:text-4xl"
          >
            See the platform in four stops.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-mist">
            Follow this short route for a complete walkthrough, or jump
            straight to any stop. Every stop uses live, calculated content from
            the same orbital models used across ASTRION.
          </p>
        </div>

        <ol className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {FIRST_VISIT_TOUR.map((stop) => (
            <li key={stop.id} className="min-w-0">
              <article className="flex h-full flex-col surface-card p-4 sm:p-5">
                <span className="font-mono text-[11px] tabular-nums text-signal">
                  {stop.index}
                </span>
                <h3 className="mt-2 text-base font-semibold tracking-[-0.01em] text-frost">
                  {stop.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-mist">
                  {stop.description}
                </p>
                <Link
                  href={stop.href}
                  className="mt-4 inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-medium text-signal transition-colors hover:text-signal-strong"
                >
                  {stop.linkLabel}
                  <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">: {stop.title}</span>
                </Link>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
