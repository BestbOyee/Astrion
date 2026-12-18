import Link from "next/link";
import type { ComponentType } from "react";
import {
  PRIMARY_SECTIONS,
  getSecondaryTools,
  type PrimarySectionId,
} from "@/content/navigation";
import { PATHWAYS } from "@/content/pathways";
import { ArrowRightIcon, BookOpenIcon, FlaskIcon, OrbitIcon, type IconProps } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";

const PRIMARY_ICONS: Record<PrimarySectionId, ComponentType<IconProps>> = {
  explore: OrbitIcon,
  experiment: FlaskIcon,
  learn: BookOpenIcon,
};

/**
 * Homepage introduction to the three primary destinations. Each card links to
 * its main entry point and lists the specialist tools inside that destination.
 */
export function JourneySection() {
  return (
    <section
      id="platform"
      aria-labelledby="journey-heading"
      className="scroll-mt-20 border-b border-line/60 bg-navy/60"
    >
      <div className="section-shell">
        <div className="max-w-2xl">
          <SectionLabel>Three places to start</SectionLabel>
          <h2
            id="journey-heading"
            className="mt-4 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-frost sm:text-4xl"
          >
            Explore. Experiment. Learn.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-mist">
            Start with real missions and data, test orbital parameters in a
            lab, or build the physics step by step. Start anywhere.
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {PRIMARY_SECTIONS.map((section) => {
            const Icon = PRIMARY_ICONS[section.id];
            const secondaryTools = getSecondaryTools(section);

            return (
              <li key={section.id} className="min-w-0">
                <article className="flex h-full flex-col surface-card p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[11px] tabular-nums text-signal">
                      {section.index}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong text-signal">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-frost">
                    {section.name}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-mist">
                    {section.summary}
                  </p>

                  <Link
                    href={section.href}
                    className="mt-4 inline-flex items-center gap-2 rounded-sm self-start text-sm font-medium text-signal transition-colors hover:text-signal-strong"
                  >
                    {section.actionLabel}
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>

                  <ul className="mt-5 space-y-2 border-t border-line/60 pt-4 text-sm">
                    {secondaryTools.map((tool) => (
                      <li key={tool.href}>
                        <Link
                          href={tool.href}
                          className="rounded-sm text-mist transition-colors hover:text-frost"
                        >
                          {tool.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            );
          })}
        </ol>

        <div className="mt-6 surface-card p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            <div className="max-w-xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
                Guided pathways
              </p>
              <h3 className="mt-2 text-lg font-semibold tracking-[-0.015em] text-frost">
                Follow one idea from lesson to engineering decision.
              </h3>
              <p className="mt-1.5 text-sm leading-6 text-mist">
                Each pathway links a lesson, simulations, a real mission or
                spacecraft, and an application. Progress stays in your browser.
              </p>
            </div>
            <Link
              href="/learn/pathways"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-sm text-sm font-medium text-signal transition-colors hover:text-signal-strong"
            >
              Compare all pathways
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {PATHWAYS.map((pathway) => (
              <li key={pathway.id} className="min-w-0">
                <Link
                  href={`/learn/pathways/${pathway.slug}`}
                  className="surface-interactive flex h-full flex-col rounded-xl border border-line/80 bg-white/[0.015] px-4 py-3.5"
                >
                  <span className="font-mono text-[11px] text-dim">
                    {pathway.index}
                  </span>
                  <span className="mt-1.5 text-sm font-medium text-frost">
                    {pathway.title}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-5 text-dim">
                    About {pathway.estimatedMinutes} min · {pathway.steps.length}{" "}
                    steps
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
