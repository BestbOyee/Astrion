"use client";

import dynamic from "next/dynamic";
import { useId, useMemo, useRef, useState } from "react";
import {
  EARTH_MEAN_RADIUS_KM,
  EARTH_MU_KM3_S2,
  createCircularOrbit,
  stateAtTime,
} from "@/modules/orbits";
import {
  formatFixed,
  formatNumber,
  formatPeriodMinutes,
} from "@/lib/format";
import { useLessonClock } from "@/lib/hooks/useLessonClock";
import { useSceneVisibility } from "@/lib/hooks/useSceneVisibility";
import { cn } from "@/lib/cn";
import { OrbitalSchematic } from "@/components/orbits/OrbitalSchematic";
import { LessonSceneShell } from "./LessonSceneShell";
import { LiveEquation } from "./LiveEquation";

const LessonCircularScene = dynamic(
  () =>
    import("@/components/3d/LessonScene").then(
      (module) => module.LessonCircularScene,
    ),
  { ssr: false, loading: () => null },
);

const MIN_ALTITUDE_KM = 160;
const MAX_ALTITUDE_KM = 2000;
const INITIAL_ALTITUDE_KM = 420;
const LESSON_INCLINATION_DEG = 51.6;

const ALTITUDE_PRESETS = [
  { label: "ASTRION-1", altitudeKm: 420 },
  { label: "Hubble", altitudeKm: 483 },
  { label: "Landsat 9", altitudeKm: 705 },
  { label: "2,000 km", altitudeKm: 2000 },
] as const;

/**
 * Interactive example for the first lesson: a 3D Earth view and a 2D
 * schematic driven by the same validated orbit module as Explore and the
 * Experiment lab, with live substituted equations.
 */
export function LessonOrbitLab() {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [altitudeKm, setAltitudeKm] = useState(INITIAL_ALTITUDE_KM);

  const orbit = useMemo(
    () =>
      createCircularOrbit({
        altitudeKm,
        inclinationDeg: LESSON_INCLINATION_DEG,
        initialArgumentOfLatitudeDeg: 0,
      }),
    [altitudeKm],
  );

  const labRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const labVisible = useSceneVisibility(labRef);
  const sceneVisible = useSceneVisibility(sceneRef);
  const { timeRef, elapsedSeconds, playing, togglePlaying, reset } =
    useLessonClock({
      timeScale: orbit.periodSeconds / 24,
      intervalMs: 80,
      active: labVisible,
    });

  const radius = formatNumber(orbit.radiusKm, 1);
  const periodMinutes = formatPeriodMinutes(orbit.periodSeconds);
  const speed = formatFixed(orbit.speedKmPerSecond, 2);
  const schematicPosition = stateAtTime(orbit, elapsedSeconds).positionKm;
  const schematicTitle = `2D schematic of a circular orbit at ${formatNumber(altitudeKm, 0)} kilometres altitude with inclination ${formatFixed(orbit.inclinationDeg, 1)} degrees. The satellite marker follows the model position.`;

  return (
    <section
      ref={labRef}
      aria-labelledby={`${uid}-title`}
      className="surface-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3
          id={`${uid}-title`}
          className="font-mono text-[11px] font-medium tracking-[0.02em] text-dim"
        >
          Try it: change altitude
        </h3>
        <span className="font-mono text-xs tabular-nums text-signal">
          {formatNumber(altitudeKm, 0)} km
        </span>
      </div>

      <div className="mt-4">
        <label
          htmlFor={`${uid}-altitude`}
          className="text-sm font-medium text-frost"
        >
          Altitude above Earth
        </label>
        <input
          id={`${uid}-altitude`}
          type="range"
          min={MIN_ALTITUDE_KM}
          max={MAX_ALTITUDE_KM}
          step={10}
          value={altitudeKm}
          aria-valuetext={`${formatNumber(altitudeKm, 0)} kilometres`}
          onChange={(event) =>
            setAltitudeKm(Number(event.currentTarget.value))
          }
          className="range-control mt-3 w-full"
        />
        <div
          aria-hidden="true"
          className="mt-1.5 flex justify-between font-mono text-[11px] text-dim"
        >
          <span>160 km</span>
          <span>2,000 km</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
          Presets
        </span>
        {ALTITUDE_PRESETS.map((preset) => {
          const isActive = altitudeKm === preset.altitudeKm;
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={isActive}
              onClick={() => setAltitudeKm(preset.altitudeKm)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-[11px] transition-colors",
                isActive
                  ? "border-signal/60 bg-signal/[0.08] text-frost"
                  : "border-line/80 bg-abyss/50 text-mist hover:border-line-strong hover:text-frost",
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <LessonSceneShell
        containerRef={sceneRef}
        scene={
          <LessonCircularScene
            orbit={orbit}
            mode="circular"
            simulationTimeRef={timeRef}
            playing={playing && sceneVisible}
            invalidateSignal={elapsedSeconds}
          />
        }
        playing={playing && sceneVisible}
        onTogglePlay={togglePlaying}
        onReset={reset}
        elapsedSeconds={elapsedSeconds}
        legend={
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-signal-strong"
            />
            Circular orbit · satellite marker
          </span>
        }
        caption="One scene unit is one Earth radius, so orbit distance is to scale. The satellite model is enlarged for visibility. Press Play to run about one orbit every 24 seconds; drag to rotate the view."
        fallbackNote="3D view unavailable on this device. The 2D schematic below shows the same orbit and satellite position."
      />

      <div className="mt-4 surface-inset px-2 py-3">
        <p className="px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
          2D schematic · same model
        </p>
        <div className="mx-auto mt-1 w-full max-w-[420px]">
          <OrbitalSchematic
            orbit={orbit}
            positionKm={schematicPosition}
            title={schematicTitle}
          />
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:grid-cols-3">
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Orbit radius
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatNumber(orbit.radiusKm, 0)} km
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Orbital period
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {periodMinutes} min
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Orbital speed
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {speed} km/s
          </dd>
        </div>
      </dl>

      <div className="mt-5">
        <h4 className="font-mono text-[11px] font-medium tracking-[0.02em] text-dim">
          Calculated equations · updated by the sliders
        </h4>
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-3">
          <LiveEquation
            label="Orbit radius"
            formula="r = R⊕ + h"
            substitution={`${formatNumber(EARTH_MEAN_RADIUS_KM, 1)} + ${formatNumber(altitudeKm, 0)} km`}
            result={`${radius} km`}
          />
          <LiveEquation
            label="Orbital speed"
            formula="v = √(μ / r)"
            substitution={`√(${EARTH_MU_KM3_S2} / ${radius}) km/s`}
            result={`${speed} km/s`}
          />
          <LiveEquation
            label="Orbital period"
            formula="T = 2π √(r³ / μ)"
            substitution={`2π √(${radius}³ / ${EARTH_MU_KM3_S2}) s`}
            result={`${periodMinutes} min`}
          />
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-dim">
        Calculated with a spherical Earth, μ = 398,600.4418 km³/s², and
        inclination 51.6°. Inclination does not change period or speed in this
        model. Orbit radius equals Earth&apos;s mean radius plus altitude.
      </p>
    </section>
  );
}
