"use client";

import { useId, useMemo, useState } from "react";
import { createCircularOrbit } from "@/modules/orbits";
import {
  formatFixed,
  formatNumber,
  formatPeriodMinutes,
} from "@/lib/format";

const MIN_ALTITUDE_KM = 160;
const MAX_ALTITUDE_KM = 2000;
const INITIAL_ALTITUDE_KM = 420;
const LESSON_INCLINATION_DEG = 51.6;

/**
 * Small interactive example for the first lesson. It uses the same validated
 * orbit module as Explore and the Experiment lab.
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

  const radius = formatNumber(orbit.radiusKm, 0);
  const periodMinutes = formatPeriodMinutes(orbit.periodSeconds);
  const speed = formatFixed(orbit.speedKmPerSecond, 2);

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
          className="mt-3 h-1.5 w-full cursor-pointer accent-[#63d2ee]"
        />
        <div
          aria-hidden="true"
          className="mt-1.5 flex justify-between font-mono text-[10px] text-dim"
        >
          <span>160 km</span>
          <span>2,000 km</span>
        </div>
      </div>

      <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:grid-cols-3">
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Orbit radius
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {radius} km
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Orbital period
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {periodMinutes} min
          </dd>
        </div>
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Orbital speed
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {speed} km/s
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-xs leading-5 text-dim">
        Calculated with a spherical Earth, μ = 398,600.4418 km³/s², and
        inclination 51.6°. Inclination does not change period or speed in this
        model. Orbit radius equals Earth&apos;s mean radius plus altitude.
      </p>
    </section>
  );
}
