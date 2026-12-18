"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { POLAR_OBSERVER_CHALLENGE } from "@/content/challenges";
import { GroundTrackMap } from "@/components/orbits/GroundTrackMap";
import { Button } from "@/components/ui/Button";
import {
  CheckIcon,
  ChevronDownIcon,
  CloseIcon,
  RotateCcwIcon,
} from "@/components/ui/Icons";
import {
  checkMinimum,
  checkRange,
  createCircularOrbit,
  earthRotationDuringOrbitDeg,
  groundTrackOverOrbits,
  maxLatitudeDeg,
  orbitsPerDay,
  type ConstraintCheck,
} from "@/modules/orbits";
import { cn } from "@/lib/cn";
import {
  formatFixed,
  formatNumber,
  formatPeriodMinutes,
} from "@/lib/format";
import { usePathwayProgress } from "@/lib/hooks/usePathwayProgress";
import type { PathwayStepContext } from "@/lib/pathwayLinks";
import { isStepCompleted } from "@/lib/pathwayProgress";

interface DesignState {
  altitudeKm: number;
  inclinationDeg: number;
}

function withUnit(value: number, digits: number, unit: string): string {
  const formatted = formatFixed(value, digits);
  return unit === "°" ? `${formatted}°` : `${formatted} ${unit}`;
}

function marginText(check: ConstraintCheck, unit: string, digits: number): string {
  if (check.meets) {
    return check.margin === 0
      ? "On the limit."
      : `Margin: ${withUnit(check.margin, digits, unit)} inside the limit.`;
  }
  return `Outside the limit by ${withUnit(Math.abs(check.margin), digits, unit)}.`;
}

/**
 * Interactive workspace for the polar climate observer challenge. Every
 * result comes from `modules/orbits`; this component only renders controls,
 * requirement checks, and a ground-track map.
 */
export function ChallengeDesigner({
  pathwayContext = null,
}: {
  pathwayContext?: PathwayStepContext | null;
}) {
  const rawId = useId();
  const { progress, ready, toggleStep } = usePathwayProgress();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const challenge = POLAR_OBSERVER_CHALLENGE;
  const [design, setDesign] = useState<DesignState>({
    altitudeKm: challenge.limits.altitudeKm.initial,
    inclinationDeg: challenge.limits.inclinationDeg.initial,
  });

  const orbit = useMemo(
    () =>
      createCircularOrbit({
        altitudeKm: design.altitudeKm,
        inclinationDeg: design.inclinationDeg,
        raanDeg: 0,
        initialArgumentOfLatitudeDeg: 0,
      }),
    [design],
  );

  const trackPoints = useMemo(
    () => groundTrackOverOrbits(orbit, { orbitCount: 2, samplesPerOrbit: 100 }),
    [orbit],
  );

  const peakLatitude = maxLatitudeDeg(orbit);
  const periodMinutes = orbit.periodSeconds / 60;
  const dailyOrbits = orbitsPerDay(orbit);
  const earthTurn = earthRotationDuringOrbitDeg(orbit);

  const requirements = challenge.requirements;
  const checks = [
    {
      id: "altitude",
      label: `Altitude between ${formatNumber(requirements.altitudeKm.min, 0)} km and ${formatNumber(requirements.altitudeKm.max, 0)} km`,
      value: `${formatNumber(orbit.altitudeKm, 0)} km`,
      margin: marginText(
        checkRange(
          orbit.altitudeKm,
          requirements.altitudeKm.min,
          requirements.altitudeKm.max,
        ),
        "km",
        0,
      ),
      met: checkRange(
        orbit.altitudeKm,
        requirements.altitudeKm.min,
        requirements.altitudeKm.max,
      ).meets,
      note: challenge.requirementNotes.altitudeKm,
    },
    {
      id: "coverage",
      label: `Peak latitude at least ${formatFixed(requirements.peakLatitudeDeg.min, 1)}°`,
      value: withUnit(peakLatitude, 1, "°"),
      margin: marginText(
        checkMinimum(peakLatitude, requirements.peakLatitudeDeg.min),
        "°",
        1,
      ),
      met: checkMinimum(peakLatitude, requirements.peakLatitudeDeg.min).meets,
      note: challenge.requirementNotes.peakLatitudeDeg,
    },
    {
      id: "period",
      label: `Orbital period between ${formatFixed(requirements.periodMinutes.min, 1)} min and ${formatFixed(requirements.periodMinutes.max, 1)} min`,
      value: `${formatPeriodMinutes(orbit.periodSeconds)} min`,
      margin: marginText(
        checkRange(
          periodMinutes,
          requirements.periodMinutes.min,
          requirements.periodMinutes.max,
        ),
        "min",
        1,
      ),
      met: checkRange(
        periodMinutes,
        requirements.periodMinutes.min,
        requirements.periodMinutes.max,
      ).meets,
      note: challenge.requirementNotes.periodMinutes,
    },
    {
      id: "cadence",
      label: `At least ${formatFixed(requirements.orbitsPerDay.min, 1)} orbits per day`,
      value: `${formatFixed(dailyOrbits, 2)} orbits/day`,
      margin: marginText(
        checkMinimum(dailyOrbits, requirements.orbitsPerDay.min),
        "orbits/day",
        2,
      ),
      met: checkMinimum(dailyOrbits, requirements.orbitsPerDay.min).meets,
      note: challenge.requirementNotes.orbitsPerDay,
    },
  ] as const;

  const metCount = checks.filter((check) => check.met).length;
  const allMet = metCount === checks.length;
  const pathwayStepDone = pathwayContext
    ? isStepCompleted(progress, pathwayContext.pathwayId, pathwayContext.stepId)
    : false;

  useEffect(() => {
    if (!pathwayContext || !ready || !allMet || pathwayStepDone) return;
    toggleStep(pathwayContext.pathwayId, pathwayContext.stepId, true);
  }, [allMet, pathwayContext, pathwayStepDone, ready, toggleStep]);

  const mapTitle = `Equirectangular world map with a two-orbit ground track for your design: altitude ${formatNumber(orbit.altitudeKm, 0)} kilometres, inclination ${formatFixed(orbit.inclinationDeg, 1)} degrees, peak latitude ${formatFixed(peakLatitude, 1)} degrees. Dashed line: first orbit. Solid line: second orbit. The track shifts ${formatFixed(earthTurn, 1)} degrees west each orbit.`;

  const updateField = (field: keyof DesignState, value: number) => {
    setDesign((previous) => ({ ...previous, [field]: value }));
  };

  const resetDesign = () => {
    setDesign({
      altitudeKm: challenge.limits.altitudeKm.initial,
      inclinationDeg: challenge.limits.inclinationDeg.initial,
    });
  };

  const loadExample = () => {
    setDesign({
      altitudeKm: challenge.example.altitudeKm,
      inclinationDeg: challenge.example.inclinationDeg,
    });
  };

  return (
    <section
      aria-label="Challenge design workspace"
      className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,390px)_minmax(0,1fr)] xl:gap-6"
    >
      <p className="sr-only" role="status" aria-live="polite">
        {allMet
          ? "All four mission requirements are met."
          : `${metCount} of ${checks.length} mission requirements met.`}
      </p>
      <div className="min-w-0 surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-dim">
            Your design
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-signal">
            {formatNumber(design.altitudeKm, 0)} km ·{" "}
            {formatFixed(design.inclinationDeg, 1)}°
          </span>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor={`${uid}-altitude`}
                className="text-sm font-medium text-frost"
              >
                Altitude above Earth
              </label>
              <span className="font-mono text-[11px] tabular-nums text-dim">
                {formatNumber(design.altitudeKm, 0)} km
              </span>
            </div>
            <input
              id={`${uid}-altitude`}
              type="range"
              min={challenge.limits.altitudeKm.min}
              max={challenge.limits.altitudeKm.max}
              step={challenge.limits.altitudeKm.step}
              value={design.altitudeKm}
              aria-valuetext={`${formatNumber(design.altitudeKm, 0)} kilometres`}
              onChange={(event) =>
                updateField("altitudeKm", Number(event.currentTarget.value))
              }
              className="range-control mt-3 w-full"
            />
            <div
              aria-hidden="true"
              className="mt-1.5 flex justify-between font-mono text-[11px] text-dim"
            >
              <span>{challenge.limits.altitudeKm.minLabel}</span>
              <span>{challenge.limits.altitudeKm.maxLabel}</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-dim">
              Requirement: {formatNumber(requirements.altitudeKm.min, 0)} km to{" "}
              {formatNumber(requirements.altitudeKm.max, 0)} km. Higher altitude
              means a longer period and fewer orbits per day.
            </p>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor={`${uid}-inclination`}
                className="text-sm font-medium text-frost"
              >
                Inclination
              </label>
              <span className="font-mono text-[11px] tabular-nums text-dim">
                {formatFixed(design.inclinationDeg, 1)}°
              </span>
            </div>
            <input
              id={`${uid}-inclination`}
              type="range"
              min={challenge.limits.inclinationDeg.min}
              max={challenge.limits.inclinationDeg.max}
              step={challenge.limits.inclinationDeg.step}
              value={design.inclinationDeg}
              aria-valuetext={`${formatFixed(design.inclinationDeg, 1)} degrees`}
              onChange={(event) =>
                updateField("inclinationDeg", Number(event.currentTarget.value))
              }
              className="range-control mt-3 w-full"
            />
            <div
              aria-hidden="true"
              className="mt-1.5 flex justify-between font-mono text-[11px] text-dim"
            >
              <span>{challenge.limits.inclinationDeg.minLabel} equatorial</span>
              <span>90° polar</span>
              <span>{challenge.limits.inclinationDeg.maxLabel}</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-dim">
              Peak latitude is inclination up to 90°, then 180° − inclination.
              Both 88° and 92° reach 88° north and south.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-dim">
            Requirements
          </h3>
          <ul className="mt-3 space-y-2">
            {checks.map((check) => (
              <li
                key={check.id}
                className={cn(
                  "rounded-lg border px-3.5 py-3",
                  check.met
                    ? "border-ok/25 bg-ok/[0.04]"
                    : "border-warning/25 bg-warning/[0.04]",
                )}
              >
                <div className="flex items-start gap-2.5">
                  {check.met ? (
                    <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                  ) : (
                    <CloseIcon className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-medium leading-5 text-frost">
                      <span className="sr-only">
                        {check.met
                          ? "Meets requirement. "
                          : "Does not meet requirement. "}
                      </span>
                      {check.label}
                    </p>
                    <p className="mt-1 font-mono text-[11px] leading-5 tabular-nums text-mist">
                      Calculated: {check.value}. {check.margin}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-dim">
                      {check.note}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div
          className={cn(
            "mt-5 rounded-xl border px-4 py-4",
            allMet
              ? "border-ok/35 bg-ok/[0.06]"
              : "border-warning/30 bg-warning/[0.05]",
          )}
        >
          <p className="flex items-center gap-2 text-sm font-medium text-frost">
            {allMet ? (
              <CheckIcon className="h-4 w-4 text-ok" />
            ) : (
              <CloseIcon className="h-4 w-4 text-warning" />
            )}
            {allMet
              ? "All four requirements are met."
              : `${metCount} of ${checks.length} requirements met.`}
          </p>
          <p className="mt-1.5 text-xs leading-5 text-mist">
            {allMet
              ? "This design meets every requirement in the simplified model. Move a slider to see how much margin remains."
              : "Adjust altitude or inclination and watch the margins. A negative margin means the design misses that limit."}
          </p>
          {pathwayContext ? (
            <p
              role={allMet && pathwayStepDone ? "status" : undefined}
              className="mt-2 text-xs leading-5 text-signal"
            >
              {allMet && pathwayStepDone
                ? "This step is now complete on Designing an Orbit. Use the pathway link in the banner above to return."
                : "Meet all four requirements to complete the Designing an Orbit application step automatically."}
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="button" variant="secondary" onClick={resetDesign}>
            <RotateCcwIcon className="h-3.5 w-3.5" />
            Reset design
          </Button>
          <Button type="button" variant="secondary" onClick={loadExample}>
            Load example solution
          </Button>
        </div>

        <details className="group mt-5 border-t border-line/60 pt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-mono text-[11px] uppercase tracking-[0.14em] text-mist transition-colors hover:text-frost">
            Hint
            <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-3 space-y-2 text-xs leading-5 text-mist">
            <p>
              Set inclination first. Altitude does not affect peak latitude, and
              RAAN does not affect any of the four requirements here.
            </p>
            <p>
              Then adjust altitude. Period grows quickly with altitude, so the
              allowed altitude window is narrower than the mission altitude
              range alone.
            </p>
          </div>
        </details>
      </div>

      <div className="min-w-0 space-y-5">
        <div className="surface-card p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-dim">
              Ground track of your design
            </h2>
            <span className="font-mono text-[11px] tabular-nums text-dim">
              RAAN fixed at 0°
            </span>
          </div>

          <GroundTrackMap
            tracks={[
              {
                id: "challenge-design",
                label: "Your design",
                color: "#63d2ee",
                points: trackPoints,
              },
            ]}
            title={mapTitle}
          />

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-mist">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-[2px] w-5 rounded-full bg-signal"
              />
              Your design
            </span>
          </div>
          <p className="mt-2 text-[11px] leading-5 text-dim">
            Dashed line: first orbit. Solid line: second orbit. Filled circle:
            start. Open circle: end. The map shows two orbits so the westward
            shift is visible. The equator and the prime meridian are the
            brighter grid lines.
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line/70 bg-line/60 sm:grid-cols-2 xl:grid-cols-4">
          <div className="bg-abyss/70 px-4 py-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Orbital period
            </dt>
            <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
              {formatPeriodMinutes(orbit.periodSeconds)} min
            </dd>
          </div>
          <div className="bg-abyss/70 px-4 py-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Orbits per day
            </dt>
            <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
              {formatFixed(dailyOrbits, 2)}
            </dd>
          </div>
          <div className="bg-abyss/70 px-4 py-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Orbital speed
            </dt>
            <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
              {formatFixed(orbit.speedKmPerSecond, 2)} km/s
            </dd>
          </div>
          <div className="bg-abyss/70 px-4 py-4">
            <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
              Track shift per orbit
            </dt>
            <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
              {formatFixed(earthTurn, 1)}° west
            </dd>
          </div>
        </dl>

        <p className="surface-inset px-4 py-3.5 text-xs leading-5 text-dim">
          The check uses a circular orbit around a spherical Earth of mean
          radius 6,371.0 km. It ignores drag, Earth&apos;s oblateness (J2),
          third-body gravity, and all spacecraft subsystem limits beyond the
          four stated requirements.
        </p>
      </div>
    </section>
  );
}
