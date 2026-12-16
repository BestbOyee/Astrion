"use client";

import { useId, useMemo, useState } from "react";
import { EllipticalOrbitSchematic } from "@/components/orbits/EllipticalOrbitSchematic";
import { createEllipticalOrbit } from "@/modules/orbits";
import { formatFixed, formatNumber, formatPeriodMinutes } from "@/lib/format";

const MIN_PERIGEE_KM = 160;
const MAX_PERIGEE_KM = 2000;
const INITIAL_PERIGEE_KM = 420;
const MIN_APOGEE_KM = 160;
const MAX_APOGEE_KM = 36000;
const INITIAL_APOGEE_KM = 20200;

interface EllipseDesign {
  perigeeAltitudeKm: number;
  apogeeAltitudeKm: number;
}

/**
 * Interactive ellipse example for the third lesson. Both altitudes stay valid
 * inside the UI ranges; apogee is never allowed below perigee. All physical
 * values come from `modules/orbits/ellipticalOrbit`.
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

  const schematicTitle = `Schematic of an elliptical orbit in its own plane, not to scale. Perigee altitude ${formatNumber(orbit.perigeeAltitudeKm, 0)} kilometres, apogee altitude ${formatNumber(orbit.apogeeAltitudeKm, 0)} kilometres, eccentricity ${formatFixed(orbit.eccentricity, 3)}, period ${formatPeriodMinutes(orbit.periodSeconds)} minutes. Earth is at one focus.`;

  const shapeDescription =
    orbit.eccentricity === 0
      ? "This is a circular orbit: perigee equals apogee, the speed is constant, and the orbit is a circle with Earth at its centre."
      : `This ellipse has an eccentricity of ${formatFixed(orbit.eccentricity, 3)}. The satellite is fastest at perigee (${formatFixed(orbit.perigeeSpeedKmPerSecond, 2)} km/s) and slowest at apogee (${formatFixed(orbit.apogeeSpeedKmPerSecond, 2)} km/s).`;

  return (
    <section
      aria-labelledby={`${uid}-title`}
      className="rounded-2xl border border-line/80 bg-panel/70 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3
          id={`${uid}-title`}
          className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim"
        >
          Try it: shape an ellipse
        </h3>
        <span className="font-mono text-xs tabular-nums text-signal">
          e = {formatFixed(orbit.eccentricity, 3)}
        </span>
      </div>

      <div className="mt-4 grid gap-5 sm:grid-cols-2">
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
            className="mt-3 h-1.5 w-full cursor-pointer accent-[#63d2ee]"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between font-mono text-[10px] text-dim"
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
            className="mt-3 h-1.5 w-full cursor-pointer accent-[#63d2ee]"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between font-mono text-[10px] text-dim"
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

      <div className="mt-5 overflow-hidden rounded-xl border border-line/80 bg-abyss/60">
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
        Earth sits at one focus. The frame fits the orbit and Earth is drawn as
        a fixed-size symbol, so sizes and distances are not to scale. The
        dashed line marks the line of apsides through perigee, Earth, and
        apogee.
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:grid-cols-3">
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Eccentricity
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(orbit.eccentricity, 3)}
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Semi-major axis
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatNumber(orbit.semiMajorAxisKm, 0)} km
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Orbital period
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatPeriodMinutes(orbit.periodSeconds)} min
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Specific energy
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(orbit.specificEnergyKm2S2, 2)} MJ/kg
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Perigee speed
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(orbit.perigeeSpeedKmPerSecond, 2)} km/s
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Apogee speed
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(orbit.apogeeSpeedKmPerSecond, 2)} km/s
          </dd>
        </div>
      </dl>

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
