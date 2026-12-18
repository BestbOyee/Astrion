"use client";

import dynamic from "next/dynamic";
import { useId, useMemo, useRef, useState } from "react";
import { GroundTrackMap } from "@/components/orbits/GroundTrackMap";
import { REFERENCE_ORBIT } from "@/content/referenceMission";
import {
  createCircularOrbit,
  earthRotationDuringOrbitDeg,
  groundTrackOverOrbits,
  maxLatitudeDeg,
} from "@/modules/orbits";
import {
  formatFixed,
  formatNumber,
  formatPeriodMinutes,
} from "@/lib/format";
import { useLessonClock } from "@/lib/hooks/useLessonClock";
import { useSceneVisibility } from "@/lib/hooks/useSceneVisibility";
import { cn } from "@/lib/cn";
import { LessonSceneShell } from "./LessonSceneShell";
import { LiveEquation } from "./LiveEquation";

const LessonCircularScene = dynamic(
  () =>
    import("@/components/3d/LessonScene").then(
      (module) => module.LessonCircularScene,
    ),
  { ssr: false, loading: () => null },
);

const FIXED_ALTITUDE_KM = REFERENCE_ORBIT.altitudeKm;
const INITIAL_INCLINATION_DEG = REFERENCE_ORBIT.inclinationDeg;
const INITIAL_RAAN_DEG = REFERENCE_ORBIT.raanDeg;

const INCLINATION_PRESETS = [
  { label: "Equatorial 0°", inclinationDeg: 0 },
  { label: "ASTRION-1 51.6°", inclinationDeg: 51.6 },
  { label: "Polar 90°", inclinationDeg: 90 },
  { label: "Retrograde 120°", inclinationDeg: 120 },
] as const;

function describeOrbit(inclinationDeg: number): string {
  if (inclinationDeg === 0) {
    return "Equatorial orbit. The ground track stays on the equator and moves west as Earth turns.";
  }
  if (inclinationDeg === 180) {
    return "Equatorial retrograde orbit. The ground track stays on the equator and moves west.";
  }
  if (Math.abs(inclinationDeg - 90) < 0.05) {
    return "Polar orbit. The ground track passes over both poles.";
  }
  if (inclinationDeg < 90) {
    return "Prograde orbit. The satellite moves eastward as it orbits, in the same general direction as Earth's rotation.";
  }
  return "Retrograde orbit. The satellite moves westward, against Earth's rotation.";
}

/**
 * Interactive plane example for the second lesson: a 3D Earth view with the
 * equator ring, polar axis and ascending node, plus the 2D ground track.
 * Altitude is fixed at the ASTRION-1 reference value so inclination and RAAN
 * are the only changes. Equations update live with both sliders.
 */
export function LessonPlaneLab() {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [inclinationDeg, setInclinationDeg] = useState(INITIAL_INCLINATION_DEG);
  const [raanDeg, setRaanDeg] = useState(INITIAL_RAAN_DEG);

  const orbit = useMemo(
    () =>
      createCircularOrbit({
        altitudeKm: FIXED_ALTITUDE_KM,
        inclinationDeg,
        raanDeg,
        initialArgumentOfLatitudeDeg: 0,
      }),
    [inclinationDeg, raanDeg],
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

  const trackPoints = useMemo(
    () => groundTrackOverOrbits(orbit, { orbitCount: 2, samplesPerOrbit: 100 }),
    [orbit],
  );

  const peakLatitude = maxLatitudeDeg(orbit);
  const periodMinutes = formatPeriodMinutes(orbit.periodSeconds);
  const earthTurn = earthRotationDuringOrbitDeg(orbit);
  const peakRule =
    inclinationDeg <= 90
      ? "For inclination 0° to 90°, peak latitude equals inclination."
      : "For inclination above 90°, peak latitude is 180° − inclination.";

  const peakSubstitution = `min(${formatFixed(inclinationDeg, 1)}°, ${formatFixed(180 - inclinationDeg, 1)}°)`;

  const mapTitle = `Equirectangular world map with a two-orbit ground track for an orbit at ${formatNumber(FIXED_ALTITUDE_KM, 0)} kilometres altitude, ${formatFixed(inclinationDeg, 1)} degrees inclination, and RAAN ${formatFixed(raanDeg, 0)} degrees. Peak latitude is ${formatFixed(peakLatitude, 1)} degrees. Earth turns ${formatFixed(earthTurn, 1)} degrees during one orbit, so the next track starts west of the first. Dashed line: first orbit. Solid line: second orbit.`;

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
          Try it: tilt the orbit
        </h3>
        <span className="font-mono text-xs tabular-nums text-signal">
          {formatNumber(FIXED_ALTITUDE_KM, 0)} km fixed
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor={`${uid}-inclination`}
              className="text-sm font-medium text-frost"
            >
              Inclination
            </label>
            <span className="font-mono text-[11px] tabular-nums text-dim">
              {formatFixed(inclinationDeg, 1)}°
            </span>
          </div>
          <input
            id={`${uid}-inclination`}
            type="range"
            min={0}
            max={180}
            step={0.1}
            value={inclinationDeg}
            aria-valuetext={`${formatFixed(inclinationDeg, 1)} degrees`}
            onChange={(event) =>
              setInclinationDeg(Number(event.currentTarget.value))
            }
            className="range-control mt-3 w-full"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between font-mono text-[11px] text-dim"
          >
            <span>0° equatorial</span>
            <span>90° polar</span>
            <span>180°</span>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor={`${uid}-raan`}
              className="text-sm font-medium text-frost"
            >
              RAAN
            </label>
            <span className="font-mono text-[11px] tabular-nums text-dim">
              {formatFixed(raanDeg, 0)}°
            </span>
          </div>
          <input
            id={`${uid}-raan`}
            type="range"
            min={0}
            max={360}
            step={1}
            value={raanDeg}
            aria-valuetext={`${formatFixed(raanDeg, 0)} degrees`}
            onChange={(event) => setRaanDeg(Number(event.currentTarget.value))}
            className="range-control mt-3 w-full"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between font-mono text-[11px] text-dim"
          >
            <span>0°</span>
            <span>180°</span>
            <span>360°</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
          Inclination presets
        </span>
        {INCLINATION_PRESETS.map((preset) => {
          const isActive = inclinationDeg === preset.inclinationDeg;
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={isActive}
              onClick={() => setInclinationDeg(preset.inclinationDeg)}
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
            mode="plane"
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
          <>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-signal-strong"
              />
              Orbit path
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-solar"
              />
              Equator ring and ascending node
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-px w-4 bg-mist"
              />
              Polar axis
            </span>
          </>
        }
        caption="One scene unit is one Earth radius. The gold ring marks Earth's equatorial plane; the gold line points to the ascending node at RAAN. Press Play to run the satellite; drag to rotate the view."
        fallbackNote="3D view unavailable on this device. The ground-track map below shows the same orbit model."
      />

      <div className="mt-4 overflow-hidden surface-inset">
        <GroundTrackMap
          tracks={[
            {
              id: "lesson",
              label: "Current orbit",
              color: "#63d2ee",
              points: trackPoints,
            },
          ]}
          title={mapTitle}
        />
      </div>

      <p className="mt-3 text-[11px] leading-5 text-dim">
        Dashed line: first orbit. Solid line: second orbit. Filled circle:
        start at the ascending node. Open circle: end of the second orbit. The
        equator and the prime meridian are the brighter grid lines. Longitude
        spans 180°W to 180°E and latitude spans 90°S to 90°N.
      </p>

      <dl className="mt-5 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:grid-cols-3">
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Peak latitude
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(peakLatitude, 1)}°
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
            Track shift per orbit
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(earthTurn, 1)}° west
          </dd>
        </div>
      </dl>

      <div className="mt-5">
        <h4 className="font-mono text-[11px] font-medium tracking-[0.02em] text-dim">
          Calculated equations · updated by the sliders
        </h4>
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 lg:grid-cols-3">
          <LiveEquation
            label="Peak latitude"
            formula="peak latitude = min(i, 180° − i)"
            substitution={peakSubstitution}
            result={`${formatFixed(peakLatitude, 1)}°`}
          />
          <LiveEquation
            label="Latitude range"
            formula="sin(latitude) = sin(u) · sin(i)"
            substitution={`max at u = 90°: sin(90°) · sin(${formatFixed(inclinationDeg, 1)}°)`}
            result={`±${formatFixed(peakLatitude, 1)}°`}
          />
          <LiveEquation
            label="Track shift"
            formula="westward shift = ω⊕ · T"
            substitution={`7.2921159 × 10⁻⁵ × ${formatNumber(orbit.periodSeconds, 0)} s`}
            result={`${formatFixed(earthTurn, 1)}° west`}
          />
        </div>
      </div>

      <div className="mt-4 space-y-1.5 text-xs leading-5 text-mist">
        <p>{describeOrbit(inclinationDeg)}</p>
        <p className="text-dim">
          {peakRule} Period and speed depend only on altitude, so they stay at{" "}
          {periodMinutes} min and {formatFixed(orbit.speedKmPerSecond, 2)} km/s
          in this lab. Changing RAAN turns the whole track around Earth&apos;s
          axis. It does not change peak latitude or period.
        </p>
      </div>
    </section>
  );
}
