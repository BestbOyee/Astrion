"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getPathwayById, getPathwayStep } from "@/content/pathways";
import { ArrowRightIcon } from "@/components/ui/Icons";

/**
 * Slim return bar shown when a learner arrives at an existing lesson, lab,
 * Explore, Discover, or Challenge from a guided pathway.
 */
export function PathwayReturnBanner() {
  const searchParams = useSearchParams();
  const pathway = getPathwayById(searchParams.get("pathway"));
  if (!pathway) return null;

  const step = getPathwayStep(pathway.id, searchParams.get("step"));
  const stepNumber = step
    ? pathway.steps.findIndex((item) => item.id === step.id) + 1
    : null;

  return (
    <div className="border-b border-signal/20 bg-signal/[0.055]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-5 py-2.5 sm:px-8">
        <p className="min-w-0 text-xs leading-5 text-mist">
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal">
            Guided pathway
          </span>
          <span className="px-2 text-dim" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-frost">{pathway.title}</span>
          {step && stepNumber ? (
            <span className="text-dim">
              {" "}
              · Step {stepNumber} of {pathway.steps.length}: {step.title}
            </span>
          ) : null}
        </p>
        <Link
          href={`/learn/pathways/${pathway.slug}${step ? `#step-${step.id}` : ""}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm text-xs font-medium text-signal underline decoration-signal/35 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
        >
          Return to pathway
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
