"use client";

import { useId, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
import { formatFixed, formatNumber } from "@/lib/format";
import { metresToKilometres, secondsToHours, secondsToMinutes } from "@/modules/orbital-mechanics";
import type { BoundOrbit } from "@/modules/orbital-mechanics";
import type { OrbitViewSettings } from "./viewTypes";
import type {
  ManeuverPlannerController,
  TransferKind,
} from "./useManeuverPlanner";

interface PlannerFieldProps {
  id: string;
  label: string;
  unit: string;
  help: string;
  value: number;
  min: number;
  max: number;
  step: number;
  inputStep?: number;
  formatValue?: (value: number) => string;
  ariaValueText?: (value: number) => string;
  onCommit: (value: number) => void;
}

function PlannerField({
  id,
  label,
  unit,
  help,
  value,
  min,
  max,
  step,
  inputStep = step,
  formatValue = (current) => String(Number(current.toFixed(2))),
  ariaValueText,
  onCommit,
}: PlannerFieldProps) {
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  // null means "not being edited"; the input then mirrors the valid value.
  const [draft, setDraft] = useState<string | null>(null);

  const parseDraft = (raw: string): { value?: number; error?: string } => {
    if (raw.trim() === "") {
      return {
        error: `Enter a value from ${formatNumber(min, 0)} to ${formatNumber(max, 0)}.`,
      };
    }
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return { error: "Enter a finite number." };
    }
    if (parsed < min || parsed > max) {
      return {
        error: `Use a value from ${formatNumber(min, 0)} to ${formatNumber(max, 0)}.`,
      };
    }
    return { value: parsed };
  };

  const error = draft === null ? undefined : parseDraft(draft).error;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-frost">
          {label}
        </label>
        <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          {unit}
        </span>
      </div>
      <p id={helpId} className="mt-1 text-[11px] leading-5 text-dim">
        {help}
      </p>

      <div className="mt-2.5 flex items-center gap-2.5">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={`${label} slider in ${unit}`}
          aria-valuetext={
            ariaValueText ? ariaValueText(value) : formatValue(value)
          }
          onChange={(event) => {
            setDraft(null);
            onCommit(Number(event.currentTarget.value));
          }}
          className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#63d2ee]"
        />
        <input
          id={id}
          type="number"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          min={min}
          max={max}
          step={inputStep}
          value={draft ?? formatValue(value)}
          aria-label={`${label} in ${unit}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(helpId, error ? errorId : undefined)}
          onChange={(event) => {
            const raw = event.currentTarget.value;
            setDraft(raw);
            const parsed = parseDraft(raw);
            if (parsed.value !== undefined) onCommit(parsed.value);
          }}
          onBlur={() => setDraft(null)}
          className={cn(
            "h-9 w-[6.5rem] rounded-md border bg-abyss px-2 text-right font-mono text-[13px] tabular-nums text-frost transition-colors hover:border-signal/45",
            error ? "border-solar/70" : "border-line-strong",
          )}
        />
      </div>

      {error ? (
        <p id={errorId} className="mt-1.5 text-xs leading-5 text-solar">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function formatTransferTime(seconds: number): string {
  const hours = secondsToHours(seconds);
  if (hours >= 48) {
    return `${formatNumber(hours / 24, 1)} days · ${formatNumber(hours, 1)} h`;
  }
  return `${formatNumber(hours, 2)} h · ${formatNumber(secondsToMinutes(seconds), 1)} min`;
}

function formatSpeedKms(valueMps: number, digits = 3): string {
  return `${formatFixed(valueMps / 1000, digits)} km/s`;
}

const TRANSFER_OPTIONS: ReadonlyArray<{
  kind: TransferKind;
  label: string;
  summary: string;
}> = [
  {
    kind: "hohmann",
    label: "Hohmann",
    summary:
      "Two prograde burns joined by half of an ellipse that touches both circular orbits.",
  },
  {
    kind: "bi-elliptic",
    label: "Bi-elliptic",
    summary:
      "Three burns through a high intermediate apoapsis. It can save delta-v at large radius ratios, but takes longer.",
  },
];

export interface ManeuverPlannerProps {
  orbit: BoundOrbit;
  controller: ManeuverPlannerController;
  viewSettings: OrbitViewSettings;
  onViewSettingChange: (key: keyof OrbitViewSettings, value: boolean) => void;
}

/**
 * Interactive transfer and plane-change planner. All numbers come from the
 * pure maneuvering functions in modules/orbital-mechanics. The transfer is
 * drawn as an overlay on the main viewport when the toggle is on.
 */
export function ManeuverPlanner({
  orbit,
  controller,
  viewSettings,
  onViewSettingChange,
}: ManeuverPlannerProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const {
    transferKind,
    setTransferKind,
    targetAltitudeKm,
    setTargetAltitudeKm,
    targetMinKm,
    targetMaxKm,
    targetStepKm,
    intermediateApoapsisKm,
    setIntermediateApoapsisKm,
    intermediateMinKm,
    intermediateMaxKm,
    intermediateStepKm,
    planeChangeDeg,
    setPlaneChangeDeg,
    hohmann,
    biElliptic,
    plan,
    planeChangeAtStart,
    planeChangeAtTarget,
  } = controller;

  const startAltitudeKm = metresToKilometres(plan.startAltitudeM);
  const startRadiusKm = metresToKilometres(plan.startRadiusM);
  const targetRadiusKm = metresToKilometres(plan.targetRadiusM);
  const selectedOption = TRANSFER_OPTIONS.find(
    (option) => option.kind === transferKind,
  )!;
  const deltaVDifferenceMps =
    biElliptic.totalDeltaVMps - hohmann.totalDeltaVMps;
  const timeDifferenceSeconds =
    biElliptic.totalTimeSeconds - hohmann.totalTimeSeconds;
  const biEllipticCheaper = deltaVDifferenceMps < -0.5;
  const hohmannCheaper = deltaVDifferenceMps > 0.5;

  const comparisonSentence = biEllipticCheaper
    ? `At this intermediate apoapsis, the bi-elliptic plan saves ${formatFixed(Math.abs(deltaVDifferenceMps) / 1000, 3)} km/s (${formatNumber((Math.abs(deltaVDifferenceMps) / hohmann.totalDeltaVMps) * 100, 1)}%) of delta-v. It takes ${formatTransferTime(Math.abs(timeDifferenceSeconds))} longer.`
    : hohmannCheaper
      ? `At this intermediate apoapsis, the Hohmann plan uses ${formatFixed(Math.abs(deltaVDifferenceMps) / 1000, 3)} km/s less delta-v. The bi-elliptic plan takes ${formatTransferTime(Math.abs(timeDifferenceSeconds))} longer. Raise the intermediate apoapsis to test when the bi-elliptic plan becomes cheaper.`
      : `The two plans have almost the same total delta-v here (difference ${formatFixed(Math.abs(deltaVDifferenceMps), 1)} m/s); the bi-elliptic plan takes ${formatTransferTime(Math.abs(timeDifferenceSeconds))} longer. Try a larger target radius or a higher intermediate apoapsis.`;

  const planeChangeCheaperAtTarget =
    planeChangeAtTarget.deltaVMps <= planeChangeAtStart.deltaVMps;
  const planeChangeSavingMps = Math.abs(
    planeChangeAtStart.deltaVMps - planeChangeAtTarget.deltaVMps,
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
      <div className="rounded-2xl border border-line/80 bg-panel/70">
        <div className="border-b border-line/60 px-5 py-4 sm:px-6">
          <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim">
            Transfer controls
          </h3>
          <p className="mt-2 text-sm leading-6 text-mist">
            Starts from a circular parking orbit at the current periapsis
            altitude:{" "}
            <span className="font-mono text-[13px] text-frost">
              {formatNumber(startAltitudeKm, 0)} km
            </span>{" "}
            (r = {formatNumber(startRadiusKm, 1)} km).
            {orbit.classification === "elliptical" ? (
              <>
                {" "}
                The current orbit is elliptical, so the planner uses its
                periapsis radius as a circular starting orbit and does not use
                the current eccentricity.
              </>
            ) : null}
          </p>
        </div>

        <div className="space-y-5 px-5 py-5 sm:px-6">
          <fieldset>
            <legend className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
              Transfer type
            </legend>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {TRANSFER_OPTIONS.map((option) => {
                const selected = option.kind === transferKind;
                return (
                  <button
                    key={option.kind}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setTransferKind(option.kind)}
                    className={cn(
                      "rounded-lg border px-3 py-2.5 text-left text-[13px] font-medium transition-colors",
                      selected
                        ? "border-signal/60 bg-signal/[0.10] text-frost"
                        : "border-line-strong bg-white/[0.025] text-mist hover:border-signal/40 hover:text-frost",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] leading-5 text-dim">
              {selectedOption.summary}
            </p>
          </fieldset>

          <div className="border-t border-line/60 pt-5">
            <PlannerField
              id={`${uid}-target-altitude`}
              label="Target altitude"
              unit="km"
              help={`Circular target orbit above the parking orbit (${formatNumber(targetMinKm, 0)}–${formatNumber(targetMaxKm, 0)} km). Large radii stay in the idealized two-body model.`}
              value={targetAltitudeKm}
              min={targetMinKm}
              max={targetMaxKm}
              step={targetStepKm}
              formatValue={(value) => String(Number(value.toFixed(0)))}
              ariaValueText={(value) => `${formatNumber(value, 0)} kilometres`}
              onCommit={setTargetAltitudeKm}
            />
          </div>

          {transferKind === "bi-elliptic" ? (
            <div className="border-t border-line/60 pt-5">
              <PlannerField
                id={`${uid}-intermediate-apoapsis`}
                label="Intermediate apoapsis"
                unit="km"
                help="Apoapsis altitude shared by both transfer ellipses. It must be above the target orbit."
                value={intermediateApoapsisKm}
                min={intermediateMinKm}
                max={intermediateMaxKm}
                step={intermediateStepKm}
                formatValue={(value) => String(Number(value.toFixed(0)))}
                ariaValueText={(value) =>
                  `${formatNumber(value, 0)} kilometres`
                }
                onCommit={setIntermediateApoapsisKm}
              />
            </div>
          ) : null}

          <div className="border-t border-line/60 pt-5">
            <PlannerField
              id={`${uid}-plane-change`}
              label="Plane change angle"
              unit="deg"
              help="Pure plane rotation at a circular orbit, shown for comparison on the right. It is a separate maneuver, not part of the transfer burn sequence."
              value={planeChangeDeg}
              min={0}
              max={60}
              step={0.5}
              formatValue={(value) => formatFixed(value, 1)}
              ariaValueText={(value) => `${formatFixed(value, 1)} degrees`}
              onCommit={setPlaneChangeDeg}
            />
          </div>

          <div className="border-t border-line/60 pt-5">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={viewSettings.showManeuver}
                onChange={(event) =>
                  onViewSettingChange(
                    "showManeuver",
                    event.currentTarget.checked,
                  )
                }
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#63d2ee]"
              />
              <span>
                <span className="block text-[13px] leading-5 text-frost">
                  Show maneuver on viewport
                </span>
                <span className="block text-[11px] leading-5 text-dim">
                  Overlay the transfer ellipse and target orbit on the 2D or
                  3D view. The current orbit stays solid cyan.
                </span>
              </span>
            </label>
          </div>

          <p className="border-t border-line/60 pt-4 text-[11px] leading-5 text-dim">
            Ideal impulsive two-body model: instantaneous tangential burns,
            no drag, oblateness, third-body gravity, finite-burn losses, or
            inclination geometry.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <section
          aria-labelledby={`${uid}-plan-heading`}
          className="overflow-hidden rounded-2xl border border-line/80 bg-panel/70"
        >
          <div className="flex flex-col gap-3 border-b border-line/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h3
                id={`${uid}-plan-heading`}
                className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim"
              >
                Selected plan
              </h3>
              <p className="mt-1.5 text-base font-medium text-frost">
                {transferKind === "hohmann" ? "Hohmann" : "Bi-elliptic"}{" "}
                transfer to {formatNumber(targetAltitudeKm, 0)} km
              </p>
            </div>
            <Badge tone="signal">
              {plan.burns.length} burns · {formatFixed(plan.totalDeltaVMps / 1000, 3)} km/s total
            </Badge>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-line/60 sm:grid-cols-4">
            <div className="bg-[#060d18]/90 px-4 py-4 sm:px-5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Total Δv
              </dt>
              <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
                {formatFixed(plan.totalDeltaVMps / 1000, 3)} km/s
              </dd>
              <dd className="mt-1 text-[11px] leading-5 text-dim">
                {formatNumber(plan.totalDeltaVMps, 1)} m/s
              </dd>
            </div>
            <div className="bg-[#060d18]/90 px-4 py-4 sm:px-5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Transfer time
              </dt>
              <dd className="mt-1.5 font-mono text-[13px] tabular-nums text-frost">
                {formatTransferTime(plan.totalTimeSeconds)}
              </dd>
              <dd className="mt-1 text-[11px] leading-5 text-dim">
                Half-ellipse coasts between burns
              </dd>
            </div>
            <div className="bg-[#060d18]/90 px-4 py-4 sm:px-5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Parking orbit
              </dt>
              <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
                {formatNumber(startAltitudeKm, 0)} km
              </dd>
              <dd className="mt-1 text-[11px] leading-5 text-dim">
                r = {formatNumber(startRadiusKm, 1)} km
              </dd>
            </div>
            <div className="bg-[#060d18]/90 px-4 py-4 sm:px-5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                Target orbit
              </dt>
              <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
                {formatNumber(targetAltitudeKm, 0)} km
              </dd>
              <dd className="mt-1 text-[11px] leading-5 text-dim">
                r = {formatNumber(targetRadiusKm, 1)} km
              </dd>
            </div>
          </dl>

          <div className="border-t border-line/60 px-4 py-5 sm:px-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
              Burn sequence
            </p>
            <ol className="mt-3 space-y-3">
              {plan.burns.map((burn) => (
                <li
                  key={burn.order}
                  className="rounded-xl border border-line/70 bg-abyss/60 p-3.5 sm:p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                      Burn {burn.order} · {burn.direction}
                    </span>
                    <span className="font-mono text-[13px] tabular-nums text-frost">
                      Δv {formatSpeedKms(burn.deltaVMps)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-5 text-frost">
                    {burn.location}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-dim">
                    → {burn.result} · altitude{" "}
                    {formatNumber(metresToKilometres(burn.altitudeM), 0)} km
                  </p>
                  <p className="mt-2 font-mono text-[11px] tabular-nums text-mist">
                    Speed {formatSpeedKms(burn.speedBeforeMps)} →{" "}
                    {formatSpeedKms(burn.speedAfterMps)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="grid gap-5 md:grid-cols-2">
          <section
            aria-labelledby={`${uid}-comparison-heading`}
            className="rounded-2xl border border-line/80 bg-panel/60 p-5"
          >
            <h3
              id={`${uid}-comparison-heading`}
              className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-dim"
            >
              Compare the two transfers
            </h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-mist">Hohmann Δv</dt>
                <dd className="font-mono text-[13px] tabular-nums text-frost">
                  {formatSpeedKms(hohmann.totalDeltaVMps)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-mist">Hohmann time</dt>
                <dd className="font-mono text-[12px] tabular-nums text-frost">
                  {formatTransferTime(hohmann.totalTimeSeconds)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-line/60 pt-2.5">
                <dt className="text-mist">
                  Bi-elliptic Δv
                  <span className="block text-[11px] leading-5 text-dim">
                    Intermediate apoapsis{" "}
                    {formatNumber(intermediateApoapsisKm, 0)} km
                  </span>
                </dt>
                <dd className="font-mono text-[13px] tabular-nums text-frost">
                  {formatSpeedKms(biElliptic.totalDeltaVMps)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-mist">Bi-elliptic time</dt>
                <dd className="font-mono text-[12px] tabular-nums text-frost">
                  {formatTransferTime(biElliptic.totalTimeSeconds)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-5 text-mist">
              {comparisonSentence}
            </p>
          </section>

          <section
            aria-labelledby={`${uid}-plane-heading`}
            className="rounded-2xl border border-line/80 bg-panel/60 p-5"
          >
            <h3
              id={`${uid}-plane-heading`}
              className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-dim"
            >
              Plane change estimate · {formatFixed(planeChangeDeg, 1)}°
            </h3>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-mist">
                  At parking orbit ({formatNumber(startAltitudeKm, 0)} km)
                </dt>
                <dd className="font-mono text-[13px] tabular-nums text-frost">
                  {formatSpeedKms(planeChangeAtStart.deltaVMps)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-mist">
                  At target orbit ({formatNumber(targetAltitudeKm, 0)} km)
                </dt>
                <dd className="font-mono text-[13px] tabular-nums text-frost">
                  {formatSpeedKms(planeChangeAtTarget.deltaVMps)}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-5 text-mist">
              {planeChangeCheaperAtTarget
                ? `The rotation is ${formatSpeedKms(planeChangeSavingMps)} cheaper at the slower target orbit, because Δv = 2v·sin(Δi/2) falls as orbital speed falls.`
                : `The rotation is ${formatSpeedKms(planeChangeSavingMps)} cheaper at the faster parking orbit in this configuration.`}{" "}
              The lab is planar, so this plane change is calculated but not
              drawn. Real missions often combine a plane change with a transfer
              burn.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
