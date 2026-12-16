"use client";

import { useId, useMemo, useState } from "react";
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

const FIXED_ALTITUDE_KM = REFERENCE_ORBIT.altitudeKm;
const INITIAL_INCLINATION_DEG = REFERENCE_ORBIT.inclinationDeg;
const INITIAL_RAAN_DEG = REFERENCE_ORBIT.raanDeg;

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
 * Interactive ground-track example for the second lesson. Altitude is fixed at
 * the ASTRION-1 reference value so inclination and RAAN are the only changes.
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

  const mapTitle = `Equirectangular world map with a two-orbit ground track for an orbit at ${formatNumber(FIXED_ALTITUDE_KM, 0)} kilometres altitude, ${formatFixed(inclinationDeg, 1)} degrees inclination, and RAAN ${formatFixed(raanDeg, 0)} degrees. Peak latitude is ${formatFixed(peakLatitude, 1)} degrees. Earth turns ${formatFixed(earthTurn, 1)} degrees during one orbit, so the next track starts west of the first. Dashed line: first orbit. Solid line: second orbit.`;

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
          Try it: tilt the orbit
        </h3>
        <span className="font-mono text-xs tabular-nums text-signal">
          {formatNumber(FIXED_ALTITUDE_KM, 0)} km fixed
        </span>
      </div>

      <div className="mt-4 grid gap-5 sm:grid-cols-2">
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
            className="mt-3 h-1.5 w-full cursor-pointer accent-[#63d2ee]"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between font-mono text-[10px] text-dim"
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
            className="mt-3 h-1.5 w-full cursor-pointer accent-[#63d2ee]"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 flex justify-between font-mono text-[10px] text-dim"
          >
            <span>0°</span>
            <span>180°</span>
            <span>360°</span>
          </div>
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-line/80 bg-abyss/60">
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

      <dl className="mt-5 grid gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:grid-cols-3">
        <div className="bg-abyss/70 px-4 py-3.5">
          <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
            Peak latitude
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(peakLatitude, 1)}°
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
            Track shift per orbit
          </dt>
          <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
            {formatFixed(earthTurn, 1)}° west
          </dd>
        </div>
      </dl>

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
