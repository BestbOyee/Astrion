"use client";

import { Badge } from "@/components/ui/Badge";
import { ChevronDownIcon } from "@/components/ui/Icons";
import type { LabParams } from "@/content/orbitalLab";
import { formatFixed } from "@/lib/format";
import {
  buildLabResultMetrics,
  type LabResultMetric,
} from "@/lib/orbitalLab";
import type { BoundOrbit } from "@/modules/orbital-mechanics";

interface LabResultsPanelProps {
  orbit: BoundOrbit;
  params: LabParams;
}

function ResultCard({ metric }: { metric: LabResultMetric }) {
  return (
    <div className="min-w-0 bg-[#060d18]/90 px-4 py-4 sm:px-5">
      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
        {metric.label}
      </dt>
      <dd className="mt-1.5 break-words font-mono text-[15px] tabular-nums leading-6 text-frost sm:text-base">
        {metric.value}
      </dd>
      <dd className="mt-1 text-[11px] leading-5 text-dim">{metric.detail}</dd>
      <dd className="mt-2 text-xs leading-5 text-mist">{metric.meaning}</dd>
      <dd className="mt-2.5">
        <details className="group">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-sm text-[11px] font-medium text-signal transition-colors hover:text-signal-strong [&::-webkit-details-marker]:hidden">
            Equation and how it changes
            <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-2 space-y-1.5 border-l border-signal/25 pl-2.5 text-[11px] leading-5 text-mist">
            <p>
              <span className="font-medium text-frost">Equation:</span>{" "}
              <span className="font-mono text-frost">{metric.equation}</span>
            </p>
            <p>
              <span className="font-medium text-frost">Units:</span>{" "}
              {metric.units}
            </p>
            <p>
              <span className="font-medium text-frost">When you change it:</span>{" "}
              {metric.effect}
            </p>
          </div>
        </details>
      </dd>
    </div>
  );
}

/**
 * Adaptive results panel. Core cards show the values that matter for the
 * current orbit shape: a circle has one shared periapsis/apoapsis value,
 * while an ellipse has separate periapsis and apoapsis cards. Every figure
 * comes from the SI engine; explanations are attached without new formulas.
 */
export function LabResultsPanel({ orbit, params }: LabResultsPanelProps) {
  const results = buildLabResultMetrics(orbit, params);

  return (
    <section
      aria-labelledby="lab-results-heading"
      className="overflow-hidden rounded-2xl border border-line/80 bg-panel/70"
    >
      <div className="flex flex-col gap-3 border-b border-line/60 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
        <div className="min-w-0">
          <h2
            id="lab-results-heading"
            className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim"
          >
            Calculated results
          </h2>
          <p className="mt-1.5 max-w-xl text-xs leading-5 text-mist">
            From the SI two-body model around {results.bodyName}. Every value
            updates with each valid input. Open a result for its equation,
            units, and effect of changes.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Badge tone={results.isCircular ? "signal" : "neutral"}>
            {results.isCircular ? "Circular orbit" : "Elliptical orbit"}
          </Badge>
          <span className="font-mono text-[11px] tabular-nums text-mist">
            e = {formatFixed(orbit.eccentricity, 3)}
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-px bg-line/60 min-[360px]:grid-cols-2 lg:grid-cols-3">
        {results.core.map((metric) => (
          <ResultCard key={metric.id} metric={metric} />
        ))}
      </dl>

      <details className="group border-t border-line/60 bg-[#060d18]/70">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-xs font-medium text-mist transition-colors hover:bg-white/[0.025] hover:text-frost sm:px-5">
          <span>
            More calculated values
            <span className="ml-2 font-normal text-dim">
              semi-major axis · escape velocity · gravity
            </span>
          </span>
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-line/60 px-4 py-4 sm:px-5 sm:py-5">
          <dl className="grid gap-3 sm:grid-cols-3">
            {results.extra.map((metric) => (
              <div
                key={metric.id}
                className="min-w-0 rounded-xl border border-line/70 bg-abyss/45 px-3.5 py-3.5"
              >
                <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                  {metric.label}
                </dt>
                <dd className="mt-1.5 break-words font-mono text-sm tabular-nums leading-6 text-frost">
                  {metric.value}
                </dd>
                <dd className="mt-1 text-[11px] leading-5 text-dim">
                  {metric.detail}
                </dd>
                <dd className="mt-2 text-[11px] leading-5 text-mist">
                  {metric.meaning}
                </dd>
                <dd className="mt-1.5 font-mono text-[10px] leading-5 text-dim">
                  {metric.equation} · {metric.units}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[11px] leading-5 text-dim">
            Escape velocity is calculated for comparison only. This lab
            simulates bound orbits (0 ≤ e ≤ 0.9). Semi-major axis and
            gravitational force come from the same engine as the result cards.
          </p>
        </div>
      </details>
    </section>
  );
}
