"use client";

import Link from "next/link";
import {
  PATHWAY_STEP_KIND_LABELS,
  PATHWAYS,
  type Pathway,
} from "@/content/pathways";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import { usePathwayProgress } from "@/lib/hooks/usePathwayProgress";
import {
  countCompletedSteps,
  getNextIncompleteStep,
} from "@/lib/pathwayProgress";
import { cn } from "@/lib/cn";

function PathwayCard({
  pathway,
  progress,
  ready,
}: {
  pathway: Pathway;
  progress: ReturnType<typeof usePathwayProgress>["progress"];
  ready: boolean;
}) {
  const completed = countCompletedSteps(progress, pathway);
  const total = pathway.steps.length;
  const complete = completed === total;
  const nextStep = getNextIncompleteStep(progress, pathway);
  const nextNumber = nextStep
    ? pathway.steps.findIndex((step) => step.id === nextStep.id) + 1
    : null;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const actionHref = complete
    ? `/learn/pathways/${pathway.slug}`
    : nextStep && completed > 0
      ? `/learn/pathways/${pathway.slug}#step-${nextStep.id}`
      : `/learn/pathways/${pathway.slug}`;
  const actionLabel = complete
    ? "Review pathway"
    : completed > 0 && nextNumber
      ? `Continue at Step ${nextNumber}`
      : "Start pathway";

  return (
    <li className="min-w-0">
      <article className="flex h-full flex-col surface-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
            Pathway {pathway.index}
          </span>
          <Badge tone={complete && ready ? "ok" : "neutral"}>
            {pathway.level}
          </Badge>
        </div>

        <h2 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-frost">
          <Link
            href={`/learn/pathways/${pathway.slug}`}
            className="rounded-sm transition-colors hover:text-signal-strong"
          >
            {pathway.title}
          </Link>
        </h2>
        <p className="mt-2 text-sm leading-6 text-mist">{pathway.summary}</p>

        <p className="mt-3 font-mono text-[11px] text-dim">
          About {pathway.estimatedMinutes} min · {pathway.steps.length} steps
        </p>

        <ol
          aria-label={`${pathway.title} step sequence`}
          className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1.5"
        >
          {pathway.steps.map((step, index) => (
            <li key={step.id} className="flex items-center gap-1.5">
              {index > 0 ? (
                <span aria-hidden="true" className="text-dim">
                  →
                </span>
              ) : null}
              <span className="rounded-md border border-line/80 bg-white/[0.02] px-2 py-1 font-mono text-[11px] text-mist">
                {PATHWAY_STEP_KIND_LABELS[step.kind]}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-auto pt-5">
          <div className="rounded-xl border border-line/70 bg-abyss/40 px-3.5 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-frost">
                {ready
                  ? complete
                    ? "Pathway complete"
                    : `${completed} of ${total} steps complete`
                  : "Checking local progress…"}
              </p>
              {ready && complete ? (
                <CheckIcon className="h-4 w-4 shrink-0 text-ok" />
              ) : null}
            </div>
            <div
              role="progressbar"
              aria-label={`${pathway.title} progress`}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={ready ? completed : 0}
              aria-valuetext={
                ready
                  ? `${completed} of ${total} steps complete`
                  : "Progress not loaded yet"
              }
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-line"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-300",
                  complete ? "bg-ok" : "bg-signal",
                )}
                style={{ width: `${ready ? percent : 0}%` }}
              />
            </div>
          </div>

          <Link
            href={actionHref}
            className={buttonClasses({
              variant: complete ? "secondary" : "primary",
              className: "mt-3 w-full",
            })}
          >
            {actionLabel}
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </article>
    </li>
  );
}

/** Hub list of the three guided pathways with local progress. */
export function PathwayLibrary() {
  const { progress, ready } = usePathwayProgress();

  return (
    <ul className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {PATHWAYS.map((pathway) => (
        <PathwayCard
          key={pathway.id}
          pathway={pathway}
          progress={progress}
          ready={ready}
        />
      ))}
    </ul>
  );
}
