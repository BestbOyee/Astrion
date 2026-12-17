"use client";

import { useId, useState } from "react";
import {
  LAB_ALTITUDE_LIMITS,
  LAB_ECCENTRICITY_LIMITS,
  LAB_MASS_LIMITS,
  LAB_SIM_SPEED_LIMITS,
  type LabParams,
} from "@/content/orbitalLab";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { formatFixed, formatNumber } from "@/lib/format";
import {
  circularPeriapsisSpeedMps,
  maxBoundPeriapsisSpeedMps,
  semiMajorAxisBoundsKm,
  type LabDrafts,
  type LabField,
  type LabFieldErrors,
} from "@/lib/orbitalLab";
import {
  CENTRAL_BODIES,
  escapeVelocityMps,
  getCentralBody,
  metresToKilometres,
  secondsToMinutes,
  type BoundOrbit,
  type CentralBodyId,
} from "@/modules/orbital-mechanics";
import type { OrbitViewSettings } from "./viewTypes";

interface SliderConfig {
  min: number;
  max: number;
  step: number;
  value: number;
  ariaLabel: string;
  ariaValueText: string;
  onChange: (value: number) => void;
}

interface ParameterFieldProps {
  id: string;
  label: string;
  unit: string;
  help: string;
  draft: string;
  error?: string;
  slider: SliderConfig;
  inputStep: number;
  inputAriaLabel: string;
  onTextChange: (raw: string) => void;
  onBlur: () => void;
}

function ParameterField({
  id,
  label,
  unit,
  help,
  draft,
  error,
  slider,
  inputStep,
  inputAriaLabel,
  onTextChange,
  onBlur,
}: ParameterFieldProps) {
  const errorId = `${id}-error`;
  const helpId = `${id}-help`;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-frost">
          {label}
        </label>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          {unit}
        </span>
      </div>
      <p id={helpId} className="mt-1 text-[11px] leading-5 text-dim">
        {help}
      </p>

      <div className="mt-2.5 flex items-center gap-2.5">
        <input
          type="range"
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={slider.value}
          aria-label={slider.ariaLabel}
          aria-valuetext={slider.ariaValueText}
          onChange={(event) => slider.onChange(Number(event.currentTarget.value))}
          className="range-control min-w-0 flex-1"
        />
        <input
          id={id}
          type="number"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          step={inputStep}
          value={draft}
          aria-label={inputAriaLabel}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(helpId, error ? errorId : undefined)}
          onChange={(event) => onTextChange(event.currentTarget.value)}
          onBlur={onBlur}
          className={cn(
            "h-10 w-[5.75rem] rounded-md border bg-abyss px-2 text-right font-mono text-[13px] tabular-nums text-frost transition-colors hover:border-signal/45 sm:h-9",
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

function speedDraftError(raw: string): string | undefined {
  const { min, max } = LAB_SIM_SPEED_LIMITS;
  if (raw.trim() === "") {
    return `Enter a speed from ${min} to ${max} sim s / real s.`;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) {
    return "Enter a finite number.";
  }
  if (value < min || value > max) {
    return `Use a speed from ${min} to ${max} sim s / real s.`;
  }
  return undefined;
}

function SpeedControl({
  timeScale,
  onTimeScaleChange,
}: {
  timeScale: number;
  onTimeScaleChange: (value: number) => void;
}) {
  const rawId = useId();
  const inputId = `${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}-speed`;
  const errorId = `${inputId}-error`;
  const helpId = `${inputId}-help`;
  const { min, max, step } = LAB_SIM_SPEED_LIMITS;

  // null means "not being edited"; the input then mirrors the valid timeScale.
  const [draft, setDraft] = useState<string | null>(null);
  const error = draft === null ? undefined : speedDraftError(draft);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="text-sm font-medium text-frost">
          Simulation speed
        </label>
        <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          sim s / real s
        </span>
      </div>
      <p id={helpId} className="mt-1 text-[11px] leading-5 text-dim">
        Simulated seconds per real second. At 60, one real second advances one
        simulated minute.
      </p>

      <div className="mt-2.5 flex items-center gap-2.5">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={timeScale}
          aria-label="Simulation speed slider in simulated seconds per real second"
          aria-valuetext={`${formatNumber(timeScale, 0)} simulated seconds per real second`}
          onChange={(event) => {
            setDraft(null);
            onTimeScaleChange(Number(event.currentTarget.value));
          }}
          className="range-control min-w-0 flex-1"
        />
        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          min={min}
          max={max}
          step={step}
          value={draft ?? String(timeScale)}
          aria-label="Simulation speed in simulated seconds per real second"
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(helpId, error ? errorId : undefined)}
          onChange={(event) => {
            const raw = event.currentTarget.value;
            setDraft(raw);
            const value = Number(raw);
            if (
              raw.trim() !== "" &&
              Number.isFinite(value) &&
              value >= min &&
              value <= max
            ) {
              onTimeScaleChange(value);
            }
          }}
          onBlur={() => setDraft(null)}
          className={cn(
            "h-10 w-[5.75rem] rounded-md border bg-abyss px-2 text-right font-mono text-[13px] tabular-nums text-frost transition-colors hover:border-signal/45 sm:h-9",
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

const VIEW_TOGGLES: ReadonlyArray<{
  key: keyof OrbitViewSettings;
  label: string;
  description: string;
}> = [
  {
    key: "showTrajectory",
    label: "Show trajectory",
    description: "Draw the calculated circular or elliptical path.",
  },
  {
    key: "showApsides",
    label: "Show apsides markers",
    description: "Mark periapsis and apoapsis on elliptical orbits.",
  },
  {
    key: "showRadius",
    label: "Show radius line",
    description: "Connect the body centre to the spacecraft.",
  },
];

export interface LabControlPanelProps {
  params: LabParams;
  orbit: BoundOrbit;
  drafts: LabDrafts;
  errors: LabFieldErrors;
  hasErrors: boolean;
  viewSettings: OrbitViewSettings;
  timeScale: number;
  onFieldTextChange: (field: LabField, raw: string) => void;
  onFieldCommit: (field: LabField) => void;
  onAltitudeChange: (value: number) => void;
  onEccentricityChange: (value: number) => void;
  onBodyChange: (bodyId: CentralBodyId) => void;
  onMassChange: (value: number) => void;
  onSemiMajorAxisChange: (value: number) => void;
  onPeriapsisSpeedChange: (value: number) => void;
  onTimeScaleChange: (value: number) => void;
  onViewSettingChange: (key: keyof OrbitViewSettings, value: boolean) => void;
  onResetAll: () => void;
}

/**
 * Parameter panel for the orbital lab. Sliders and number inputs edit the same
 * validated state; changing eccentricity, semi-major axis, or periapsis speed
 * keeps the other derived fields synchronized through the engine.
 */
export function LabControlPanel({
  params,
  orbit,
  drafts,
  errors,
  hasErrors,
  viewSettings,
  timeScale,
  onFieldTextChange,
  onFieldCommit,
  onAltitudeChange,
  onEccentricityChange,
  onBodyChange,
  onMassChange,
  onSemiMajorAxisChange,
  onPeriapsisSpeedChange,
  onTimeScaleChange,
  onViewSettingChange,
  onResetAll,
}: LabControlPanelProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  const altitudeLimit = LAB_ALTITUDE_LIMITS[params.bodyId];
  const altitudeKm = params.periapsisAltitudeKm;
  const eccentricity = orbit.eccentricity;
  const semiMajorAxisKm = metresToKilometres(orbit.semiMajorAxisM);
  const semiMajorBounds = semiMajorAxisBoundsKm(params);
  const periapsisSpeedKms = orbit.periapsisSpeedMps / 1000;
  const circularSpeedKms = circularPeriapsisSpeedMps(params) / 1000;
  const maxSpeedKms = maxBoundPeriapsisSpeedMps(params) / 1000;
  const escapeSpeedKms =
    escapeVelocityMps(params.bodyId, orbit.periapsisRadiusM) / 1000;
  const periodMinutes = secondsToMinutes(orbit.periodSeconds);
  const massKg = params.spacecraftMassKg;
  const isCircular = orbit.classification === "circular";
  const altitudeLabel = isCircular ? "Orbital altitude" : "Periapsis altitude";
  const velocityLabel = isCircular ? "Orbital velocity" : "Periapsis velocity";

  return (
    <section
      aria-labelledby={`${uid}-controls-title`}
      className="h-fit rounded-2xl border border-line/80 bg-panel/70"
    >
      <div className="border-b border-line/60 px-5 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <h2
            id={`${uid}-controls-title`}
            className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim"
          >
            Parameters
          </h2>
          <button
            type="button"
            onClick={onResetAll}
            className="rounded-sm text-xs font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
          >
            Reset lab
          </button>
        </div>
        <p className="mt-2.5 rounded-lg border border-line/70 bg-abyss/45 px-3 py-2 font-mono text-[11px] leading-5 tabular-nums text-mist">
          {getCentralBody(params.bodyId).name} ·{" "}
          {isCircular ? "circular" : "elliptical"} ·{" "}
          {formatNumber(altitudeKm, 0)} km · {formatNumber(periodMinutes, 1)} min
        </p>
        <p className="mt-2.5 text-xs leading-5 text-dim">
          Change a control and watch the viewport, results, and graphs update
          together.
        </p>
      </div>

      <div className="space-y-6 px-5 py-5 sm:px-6">
        <fieldset>
          <legend className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
            Central body
          </legend>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {CENTRAL_BODIES.map((body) => {
              const selected = body.id === params.bodyId;
              const radiusKm = metresToKilometres(body.meanRadiusM);
              const radiusText = formatNumber(
                radiusKm,
                Number.isInteger(radiusKm) ? 0 : 1,
              );
              return (
                <button
                  key={body.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onBodyChange(body.id)}
                  className={cn(
                    "rounded-lg border px-2.5 py-2.5 text-left transition-colors",
                    selected
                      ? "border-signal/60 bg-signal/[0.10] text-frost"
                      : "border-line-strong bg-white/[0.025] text-mist hover:border-signal/40 hover:text-frost",
                  )}
                >
                  <span className="block text-[13px] font-medium">
                    {body.name}
                  </span>
                  <span className="mt-1 block font-mono text-[10px] leading-4 text-dim">
                    R = {radiusText} km
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] leading-5 text-dim">
            Switching bodies keeps altitude inside the new body&apos;s range
            and recalculates speed and period from its μ and radius. Moon and
            Mars are spherical rocky-body models; Earth uses the Blue Marble
            texture in 3D.
          </p>
        </fieldset>

        <div className="space-y-5 border-t border-line/60 pt-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
            Orbit
          </p>

          <ParameterField
            id={`${uid}-altitude`}
            label={altitudeLabel}
            unit="km"
            help={
              isCircular
                ? "Altitude above the spherical surface, r = R + h. Raising it moves the whole circle outward."
                : "Closest approach above the spherical surface, r_p = R + h. This anchors periapsis while the orbit changes shape."
            }
            draft={drafts.altitudeKm}
            error={errors.altitudeKm}
            slider={{
              min: altitudeLimit.min,
              max: altitudeLimit.max,
              step: altitudeLimit.step,
              value: altitudeKm,
              ariaLabel: `${altitudeLabel} slider in kilometres`,
              ariaValueText: `${formatNumber(altitudeKm, 0)} kilometres`,
              onChange: onAltitudeChange,
            }}
            inputStep={altitudeLimit.step}
            inputAriaLabel={`${altitudeLabel} in kilometres`}
            onTextChange={(raw) => onFieldTextChange("altitudeKm", raw)}
            onBlur={() => onFieldCommit("altitudeKm")}
          />

          <div>
            <ParameterField
              id={`${uid}-periapsis-speed`}
              label={velocityLabel}
              unit="km/s"
              help={`Tangential speed at periapsis. At ${formatFixed(circularSpeedKms, 3)} km/s the orbit is circular; higher speed stretches it into an ellipse.`}
              draft={drafts.periapsisSpeedKms}
              error={errors.periapsisSpeedKms}
              slider={{
                min: circularSpeedKms,
                max: maxSpeedKms,
                step: 0.001,
                value: periapsisSpeedKms,
                ariaLabel: `${velocityLabel} slider in kilometres per second`,
                ariaValueText: `${formatFixed(periapsisSpeedKms, 3)} kilometres per second`,
                onChange: onPeriapsisSpeedChange,
              }}
              inputStep={0.001}
              inputAriaLabel={`${velocityLabel} in kilometres per second`}
              onTextChange={(raw) => onFieldTextChange("periapsisSpeedKms", raw)}
              onBlur={() => onFieldCommit("periapsisSpeedKms")}
            />
            <p className="mt-2 text-[11px] leading-5 text-dim">
              Circular speed {formatFixed(circularSpeedKms, 3)} km/s · Escape
              speed {formatFixed(escapeSpeedKms, 3)} km/s (for comparison).
              The slider stops at e = 0.9 so the orbit stays bound.
            </p>
          </div>

          <ParameterField
            id={`${uid}-eccentricity`}
            label="Eccentricity"
            unit="unitless"
            help="0 is a circle. Higher values move apoapsis outward while periapsis stays fixed."
            draft={drafts.eccentricity}
            error={errors.eccentricity}
            slider={{
              min: LAB_ECCENTRICITY_LIMITS.min,
              max: LAB_ECCENTRICITY_LIMITS.max,
              step: LAB_ECCENTRICITY_LIMITS.step,
              value: eccentricity,
              ariaLabel: "Eccentricity slider (unitless)",
              ariaValueText: formatFixed(eccentricity, 2),
              onChange: onEccentricityChange,
            }}
            inputStep={LAB_ECCENTRICITY_LIMITS.step}
            inputAriaLabel="Eccentricity (unitless)"
            onTextChange={(raw) => onFieldTextChange("eccentricity", raw)}
            onBlur={() => onFieldCommit("eccentricity")}
          />

        </div>

        <details className="group border-t border-line/60 pt-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md text-sm font-medium text-mist transition-colors hover:text-frost">
            Advanced: semi-major axis
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 text-[11px] leading-5 text-dim">
            Alternative shape control. Editing it changes eccentricity while
            periapsis altitude stays fixed.
          </p>
          <div className="mt-4">
            <ParameterField
              id={`${uid}-semi-major`}
              label="Semi-major axis"
              unit="km"
              help="Average of periapsis and apoapsis distance from the body centre. Editing it changes eccentricity."
              draft={drafts.semiMajorAxisKm}
              error={errors.semiMajorAxisKm}
              slider={{
                min: semiMajorBounds.min,
                max: semiMajorBounds.max,
                step: 1,
                value: semiMajorAxisKm,
                ariaLabel: "Semi-major axis slider in kilometres",
                ariaValueText: `${formatNumber(semiMajorAxisKm, 0)} kilometres`,
                onChange: onSemiMajorAxisChange,
              }}
              inputStep={1}
              inputAriaLabel="Semi-major axis in kilometres"
              onTextChange={(raw) => onFieldTextChange("semiMajorAxisKm", raw)}
              onBlur={() => onFieldCommit("semiMajorAxisKm")}
            />
          </div>
        </details>

        <details className="group border-t border-line/60 pt-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-md text-sm font-medium text-mist transition-colors hover:text-frost">
            Advanced: mass, simulation speed, and view options
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <div className="mt-4 space-y-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                Spacecraft
              </p>
              <div className="mt-4">
                <ParameterField
                  id={`${uid}-mass`}
                  label="Spacecraft mass"
                  unit="kg"
                  help="Used for gravitational force. It does not change the orbit shape, speed, or period in this two-body model."
                  draft={drafts.spacecraftMassKg}
                  error={errors.spacecraftMassKg}
                  slider={{
                    min: LAB_MASS_LIMITS.min,
                    max: LAB_MASS_LIMITS.max,
                    step: LAB_MASS_LIMITS.step,
                    value: massKg,
                    ariaLabel: "Spacecraft mass slider in kilograms",
                    ariaValueText: `${formatNumber(massKg, 0)} kilograms`,
                    onChange: onMassChange,
                  }}
                  inputStep={LAB_MASS_LIMITS.step}
                  inputAriaLabel="Spacecraft mass in kilograms"
                  onTextChange={(raw) => onFieldTextChange("spacecraftMassKg", raw)}
                  onBlur={() => onFieldCommit("spacecraftMassKg")}
                />
              </div>
            </div>

            <div className="border-t border-line/60 pt-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                Simulation
              </p>
              <div className="mt-4">
                <SpeedControl
                  timeScale={timeScale}
                  onTimeScaleChange={onTimeScaleChange}
                />
              </div>
            </div>

            <fieldset className="border-t border-line/60 pt-5">
              <legend className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
                Visualization
              </legend>
              <div className="mt-2 space-y-2.5">
                {VIEW_TOGGLES.map((toggle) => {
                  const disabled =
                    toggle.key === "showApsides" && isCircular;
                  return (
                    <label
                      key={toggle.key}
                      className={cn(
                        "flex items-start gap-2.5",
                        disabled ? "cursor-not-allowed" : "cursor-pointer",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={viewSettings[toggle.key]}
                        disabled={disabled}
                        onChange={(event) =>
                          onViewSettingChange(toggle.key, event.currentTarget.checked)
                        }
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[#63d2ee]"
                      />
                      <span>
                        <span
                          className={cn(
                            "block text-[13px] leading-5",
                            disabled ? "text-dim" : "text-frost",
                          )}
                        >
                          {toggle.label}
                        </span>
                        <span className="block text-[11px] leading-5 text-dim">
                          {disabled
                            ? "Available for elliptical orbits (e > 0)."
                            : toggle.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </details>

        {hasErrors ? (
          <p className="rounded-lg border border-solar/25 bg-solar/[0.045] px-3 py-2.5 text-[11px] leading-5 text-mist">
            Some entries are invalid. The visualization and results keep the
            last valid orbit until every field is valid again.
          </p>
        ) : null}
      </div>
    </section>
  );
}
