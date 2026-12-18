"use client";

import dynamic from "next/dynamic";
import { useId, useMemo, useRef, useState } from "react";
import { EllipticalOrbitSchematic } from "@/components/orbits/EllipticalOrbitSchematic";
import {
  EARTH_MEAN_RADIUS_KM,
  EARTH_MU_KM3_S2,
  createEllipticalOrbit,
  ellipsePositionAtTime,
  speedAtRadiusKm,
} from "@/modules/orbits";
import { formatFixed, formatNumber, formatPeriodMinutes } from "@/lib/format";
import { useLessonClock } from "@/lib/hooks/useLessonClock";
import { useSceneVisibility } from "@/lib/hooks/useSceneVisibility";
import { cn } from "@/lib/cn";
import { LessonSceneShell } from "./LessonSceneShell";
import { LiveEquation } from "./LiveEquation";

const LessonEllipseScene = dynamic(
  () =>
    import("@/components/3d/LessonScene").then(
      (module) => module.LessonEllipseScene,
    ),
  { ssr: false, loading: () => null },
);

const MIN_PERIGEE_KM = 160;
const MAX_PERIGEE_KM = 2000;
const INITIAL_PERIGEE_KM = 420;
const MIN_APOGEE_KM = 160;
const MAX_APOGEE_KM = 36000;
const INITIAL_APOGEE_KM = 20200;

const ELLIPSE_PRESETS = [
  { label: "Circle 420 km", perigeeAltitudeKm: 420, apogeeAltitudeKm: 420 },
  {
    label: "420 × 20,200 km",
    perigeeAltitudeKm: 420,
    apogeeAltitudeKm: 20200,
  },
  {
    label: "420 × 36,000 km",
    perigeeAltitudeKm: 420,
    apogeeAltitudeKm: 36000,
  },
] as const;

interface EllipseDesign {
  perigeeAltitudeKm: number;
  apogeeAltitudeKm: number;
}

/**
 * Interactive ellipse example for the third lesson: a 3D Earth view with the
 * satellite following Kepler's equation, the 2D in-plane schematic, and live
 * substituted equations. Both altitudes stay valid inside the UI ranges;
 * apogee is never allowed below perigee. All physical values come from
 * `modules/orbits/ellipticalOrbit`.
 */
export function LessonEllipseLab() {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [design, setDesign] = useState<EllipseDesign>({
    perigeeAltitudeKm: INITIAL_PERIGEE_KM,
    apogeeAltitudeKm: INITIAL_APOGEE_KM,
  });

  const setPerigee = (value: number) => {
    setDesign((previous) => ({
      perigeeAltitudeKm: value,
      apogeeAltitudeKm: Math.max(previous.apogeeAltitudeKm, value),
    }));
  };

  const setApogee = (value: number) => {
    setDesign((previous) => ({
      ...previous,
      apogeeAltitudeKm: Math.max(previous.perigeeAltitudeKm, value),
    }));
  };

  const orbit = useMemo(
    () =>
      createEllipticalOrbit({
        perigeeAltitudeKm: design.perigeeAltitudeKm,
        apogeeAltitudeKm: design.apogeeAltitudeKm,
      }),
    [design],
  );

  const circularAtPerigee = useMemo(
    () =>
      createEllipticalOrbit({
        perigeeAltitudeKm: design.perigeeAltitudeKm,
        apogeeAltitudeKm: design.perigeeAltitudeKm,
      }),
    [design.perigeeAltitudeKm],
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

  const satellitePoint = ellipsePositionAtTime(orbit, elapsedSeconds);
  const satelliteRadius = Math.min(
    orbit.apogeeRadiusKm,
    Math.max(
      orbit.perigeeRadiusKm,
      Math.hypot(satellitePoint.xKm, satellitePoint.yKm),
    ),
  );
  const satelliteSpeed = speedAtRadiusKm(orbit, satelliteRadius);

  const schematicTitle = `2D schematic of an elliptical orbit in its own plane, not to scale. Perigee altitude ${formatNumber(orbit.perigeeAltitudeKm, 0)} kilometres, apogee altitude ${formatNumber(orbit.apogeeAltitudeKm, 0)} kilometres, eccentricity ${formatFixed(orbit.eccentricity, 3)}, period ${formatPeriodMinutes(orbit.periodSeconds)} minutes. Earth is at one focus.`;

  const shapeDescription =
    orbit.eccentricity === 0
      ? "This is a circular orbit: perigee equals apogee, the speed is constant, and the orbit is a circle with Earth at its centre."
      : `This ellipse has an eccentricity of ${formatFixed(orbit.eccentricity, 3)}. The satellite is fastest at perigee (${formatFixed(orbit.perigeeSpeedKmPerSecond, 2)} km/s) and slowest at apogee (${formatFixed(orbit.apogeeSpeedKmPerSecond, 2)} km/s).`;

  const perigeeRadius = formatNumber(orbit.perigeeRadiusKm, 1);
  const apogeeRadius = formatNumber(orbit.apogeeRadiusKm, 1);
  const semiMajorAxis = formatNumber(orbit.semiMajorAxisKm, 1);
  const eccentricity = formatFixed(orbit.eccentricity, 3);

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
          Try it: shape an ellipse
        </h3>
        <span className="font-mono text-xs tabular-nums text-signal">
          e = {formatFixed(orbit.eccentricity, 3)}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor={`${uid}-perigee`}
              className="text-sm font-medium text-frost"
            >
              Perigee altitude
            </label>
            <span className="font-mono text-[11px] tabular-nums text-dim">
              {formatNumber(design.perigeeAltitudeKm, 0)} km
            </span>
          </div>
          <input
            id={`${uid}-perigee`}
            type="range"
            min={MIN_PERIGEE_KM}
            max={MAX_PERIGEE_KM}
            step={10}
            value={design.perigeeAltitudeKm}
            aria-valuetext={`${formatNumber(design.perigeeAltitudeKm, 0)} kilometres`}
            onChange={(event) =>
              setPerigee(Number(event.currentTarget.value))
            }
            className="range-control mt-3 w-full"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between font-mono text-[11px] text-dim"
          >
            <span>{formatNumber(MIN_PERIGEE_KM, 0)} km</span>
            <span>{formatNumber(MAX_PERIGEE_KM, 0)} km</span>
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label
              htmlFor={`${uid}-apogee`}
              className="text-sm font-medium text-frost"
            >
              Apogee altitude
            </label>
            <span className="font-mono text-[11px] tabular-nums text-dim">
              {formatNumber(design.apogeeAltitudeKm, 0)} km
            </span>
          </div>
          <input
            id={`${uid}-apogee`}
            type="range"
            min={Math.max(MIN_APOGEE_KM, design.perigeeAltitudeKm)}
            max={MAX_APOGEE_KM}
            step={10}
            value={design.apogeeAltitudeKm}
            aria-valuetext={`${formatNumber(design.apogeeAltitudeKm, 0)} kilometres`}
            onChange={(event) => setApogee(Number(event.currentTarget.value))}
            className="range-control mt-3 w-full"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between font-mono text-[11px] text-dim"
          >
            <span>{formatNumber(design.perigeeAltitudeKm, 0)} km</span>
            <span>{formatNumber(MAX_APOGEE_KM, 0)} km</span>
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs leading-5 text-dim">
        Move perigee up to 2,000 km, or raise apogee up to 36,000 km. Apogee
        cannot go below perigee; if you raise perigee past the current apogee,
        apogee rises with it. Set both equal for a circle.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
          Presets
        </span>
        {ELLIPSE_PRESETS.map((preset) => {
          const isActive =
            design.perigeeAltitudeKm === preset.perigeeAltitudeKm &&
            design.apogeeAltitudeKm === preset.apogeeAltitudeKm;
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={isActive}
              onClick={() =>
                setDesign({
                  perigeeAltitudeKm: preset.perigeeAltitudeKm,
                  apogeeAltitudeKm: preset.apogeeAltitudeKm,
                })
              }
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
          <LessonEllipseScene
            orbit={orbit}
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
              Ellipse path and perigee
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-full bg-solar"
              />
              Apogee
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-px w-4 bg-mist"
              />
              Line of apsides
            </span>
          </>
        }
        caption="One scene unit is one Earth radius, so orbit size is to scale from perigee to apogee. The satellite model is enlarged for visibility. Press Play to watch the satellite speed up near perigee and slow near apogee; drag to rotate the view."
        fallbackNote="3D view unavailable on this device. The 2D ellipse schematic below shows the same orbit."
      />

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 surface-inset px-4 py-3 font-mono text-[11px] tabular-nums text-mist">
        <span className="font-medium uppercase tracking-[0.14em] text-dim">
          Simulated satellite state
        </span>
        <span>
          r ={" "}
          <span className="text-frost">
            {formatNumber(satelliteRadius, 1)} km
          </span>
        </span>
        <span>
          v ={" "}
          <span className="text-frost">
            {formatFixed(satelliteSpeed, 2)} km/s
          </span>
        </span>
        <span className="text-[11px] uppercase tracking-[0.12em] text-dim">
          {playing ? "updating with the 3D view" : "press Play to update"}
        </span>
      </div>

      <div className="mt-4 surface-inset px-2 py-3">
        <p className="px-2 font-mono text-[11px] tracking-[0.02em] text-dim">
          2D view · orbit plane, not to scale
        </p>
        <EllipticalOrbitSchematic orbit={orbit} title={schematicTitle} />
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-mist">
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-signal"
          />
          Perigee · {formatNumber(orbit.perigeeAltitudeKm, 0)} km
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-solar"
          />
          Apogee · {formatNumber(orbit.apogeeAltitudeKm, 0)} km
        </span>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-dim">
        Earth sits at one focus. In the 2D view the frame fits the orbit and
        Earth is drawn as a fixed-size symbol, so sizes and distances are not
        to scale there. The dashed line marks the line of apsides through
        perigee, Earth, and apogee.
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:grid-cols-3">
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Eccentricity
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(orbit.eccentricity, 3)}
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Semi-major axis
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatNumber(orbit.semiMajorAxisKm, 0)} km
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Orbital period
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatPeriodMinutes(orbit.periodSeconds)} min
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Specific energy
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(orbit.specificEnergyKm2S2, 2)} MJ/kg
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Perigee speed
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(orbit.perigeeSpeedKmPerSecond, 2)} km/s
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Apogee speed
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(orbit.apogeeSpeedKmPerSecond, 2)} km/s
          </dd>
        </div>
      </dl>

      <div className="mt-5">
        <h4 className="font-mono text-[11px] font-medium tracking-[0.02em] text-dim">
          Calculated equations · updated by the sliders
        </h4>
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
          <LiveEquation
            label="Perigee radius"
            formula="r_p = R⊕ + h_p"
            substitution={`${formatNumber(EARTH_MEAN_RADIUS_KM, 1)} + ${formatNumber(orbit.perigeeAltitudeKm, 0)} km`}
            result={`${perigeeRadius} km`}
          />
          <LiveEquation
            label="Apogee radius"
            formula="r_a = R⊕ + h_a"
            substitution={`${formatNumber(EARTH_MEAN_RADIUS_KM, 1)} + ${formatNumber(orbit.apogeeAltitudeKm, 0)} km`}
            result={`${apogeeRadius} km`}
          />
          <LiveEquation
            label="Semi-major axis"
            formula="a = (r_p + r_a) / 2"
            substitution={`(${perigeeRadius} + ${apogeeRadius}) / 2 km`}
            result={`${semiMajorAxis} km`}
          />
          <LiveEquation
            label="Eccentricity"
            formula="e = (r_a − r_p) / (r_a + r_p)"
            substitution={`(${apogeeRadius} − ${perigeeRadius}) / (${apogeeRadius} + ${perigeeRadius})`}
            result={eccentricity}
          />
          <LiveEquation
            label="Perigee speed"
            formula="v_p = √(μ (2 / r_p − 1 / a))"
            substitution={`√(${EARTH_MU_KM3_S2} × (2 / ${perigeeRadius} − 1 / ${semiMajorAxis}))`}
            result={`${formatFixed(orbit.perigeeSpeedKmPerSecond, 2)} km/s`}
          />
          <LiveEquation
            label="Apogee speed"
            formula="v_a = √(μ (2 / r_a − 1 / a))"
            substitution={`√(${EARTH_MU_KM3_S2} × (2 / ${apogeeRadius} − 1 / ${semiMajorAxis}))`}
            result={`${formatFixed(orbit.apogeeSpeedKmPerSecond, 2)} km/s`}
          />
          <LiveEquation
            label="Specific energy"
            formula="ε = −μ / (2a)"
            substitution={`−${EARTH_MU_KM3_S2} / (2 × ${semiMajorAxis})`}
            result={`${formatFixed(orbit.specificEnergyKm2S2, 2)} MJ/kg`}
          />
          <LiveEquation
            label="Orbital period"
            formula="T = 2π √(a³ / μ)"
            substitution={`2π √(${semiMajorAxis}³ / ${EARTH_MU_KM3_S2}) s`}
            result={`${formatPeriodMinutes(orbit.periodSeconds)} min`}
          />
        </div>
      </div>

      <div className="mt-4 space-y-1.5 text-xs leading-5 text-mist">
        <p>{shapeDescription}</p>
        <p className="text-dim">
          A circular orbit at the same perigee ({formatNumber(
            circularAtPerigee.perigeeAltitudeKm,
            0,
          )}{" "}
          km) would have a period of{" "}
          {formatPeriodMinutes(circularAtPerigee.periodSeconds)} min and
          specific energy of{" "}
          {formatFixed(circularAtPerigee.specificEnergyKm2S2, 2)} MJ/kg. With
          perigee fixed, raising apogee increases the semi-major axis, so the
          period and specific energy both rise. Changing perigee moves this
          circular comparison as well.
        </p>
      </div>
    </section>
  );
}
