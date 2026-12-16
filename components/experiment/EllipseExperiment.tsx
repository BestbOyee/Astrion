"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { EllipticalOrbitSchematic } from "@/components/orbits/EllipticalOrbitSchematic";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { REFERENCE_ORBIT } from "@/content/referenceMission";
import {
  apogeeCircularizationDeltaVKmPerSecond,
  apogeeRaiseTotalDeltaVKmPerSecond,
  createEllipticalOrbit,
  perigeeBurnDeltaVKmPerSecond,
} from "@/modules/orbits";
import { formatFixed, formatNumber, formatPeriodMinutes } from "@/lib/format";

const PERIGEE_ALTITUDE_KM = REFERENCE_ORBIT.altitudeKm;
const MIN_APOGEE_ALTITUDE_KM = PERIGEE_ALTITUDE_KM;
const MAX_APOGEE_ALTITUDE_KM = 36000;
const INITIAL_APOGEE_ALTITUDE_KM = 20200;

/**
 * Apogee-raising extension for the circular orbit lab. Perigee stays fixed at
 * the ASTRION-1 altitude while apogee increases; the matching two-burn plan
 * uses pure helpers from `modules/orbits/ellipticalOrbit`.
 */
export function EllipseExperiment() {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [apogeeAltitudeKm, setApogeeAltitudeKm] = useState(
    INITIAL_APOGEE_ALTITUDE_KM,
  );

  const orbit = useMemo(
    () =>
      createEllipticalOrbit({
        perigeeAltitudeKm: PERIGEE_ALTITUDE_KM,
        apogeeAltitudeKm,
      }),
    [apogeeAltitudeKm],
  );

  const circularReference = useMemo(
    () =>
      createEllipticalOrbit({
        perigeeAltitudeKm: PERIGEE_ALTITUDE_KM,
        apogeeAltitudeKm: PERIGEE_ALTITUDE_KM,
      }),
    [],
  );

  const perigeeBurn = perigeeBurnDeltaVKmPerSecond(orbit);
  const apogeeCircularization = apogeeCircularizationDeltaVKmPerSecond(orbit);
  const totalBurn = apogeeRaiseTotalDeltaVKmPerSecond(orbit);

  const schematicTitle = `Schematic of an elliptical orbit in its own plane, not to scale. Perigee altitude ${formatNumber(orbit.perigeeAltitudeKm, 0)} kilometres, apogee altitude ${formatNumber(orbit.apogeeAltitudeKm, 0)} kilometres, eccentricity ${formatFixed(orbit.eccentricity, 3)}, period ${formatNumber(orbit.periodSeconds / 60, 1)} minutes. Earth is at one focus.`;

  const comparisonRows = [
    {
      label: "Semi-major axis a",
      circular: `${formatNumber(circularReference.semiMajorAxisKm, 0)} km`,
      ellipse: `${formatNumber(orbit.semiMajorAxisKm, 0)} km`,
    },
    {
      label: "Eccentricity e",
      circular: formatFixed(circularReference.eccentricity, 3),
      ellipse: formatFixed(orbit.eccentricity, 3),
    },
    {
      label: "Orbital period T",
      circular: `${formatPeriodMinutes(circularReference.periodSeconds)} min`,
      ellipse: `${formatPeriodMinutes(orbit.periodSeconds)} min`,
    },
    {
      label: "Speed at perigee",
      circular: `${formatFixed(circularReference.perigeeSpeedKmPerSecond, 2)} km/s`,
      ellipse: `${formatFixed(orbit.perigeeSpeedKmPerSecond, 2)} km/s`,
    },
    {
      label: "Speed at apogee",
      circular: `${formatFixed(circularReference.apogeeSpeedKmPerSecond, 2)} km/s`,
      ellipse: `${formatFixed(orbit.apogeeSpeedKmPerSecond, 2)} km/s`,
    },
    {
      label: "Specific energy ε",
      circular: `${formatFixed(circularReference.specificEnergyKm2S2, 2)} MJ/kg`,
      ellipse: `${formatFixed(orbit.specificEnergyKm2S2, 2)} MJ/kg`,
    },
  ] as const;

  return (
    <section
      id="ellipse-lab"
      aria-labelledby="ellipse-lab-heading"
      className="scroll-mt-24 space-y-5 border-t border-line/60 pt-8 lg:pt-10"
    >
      <div className="max-w-3xl">
        <SectionLabel>Elliptical extension</SectionLabel>
        <h2
          id="ellipse-lab-heading"
          className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
        >
          Raise the apogee
        </h2>
        <p className="mt-3 text-sm leading-6 text-mist">
          A tangential burn at perigee can turn the 420 km circular orbit into
          an ellipse while leaving the perigee altitude unchanged. Raise the
          apogee slider to see how period, speed, specific energy, and the
          required burns change. The diagram shows the orbit in its own plane
          and is not to scale.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[380px_minmax(0,1fr)] xl:gap-6">
        <div className="min-w-0 rounded-2xl border border-line/80 bg-panel/70 p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim">
              Your ellipse
            </h3>
            <span className="font-mono text-[11px] tabular-nums text-signal">
              Perigee fixed at {formatNumber(PERIGEE_ALTITUDE_KM, 0)} km
            </span>
          </div>

          <div className="mt-5">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor={`${uid}-apogee`}
                className="text-sm font-medium text-frost"
              >
                Apogee altitude
              </label>
              <span className="font-mono text-[11px] tabular-nums text-dim">
                {formatNumber(apogeeAltitudeKm, 0)} km
              </span>
            </div>
            <input
              id={`${uid}-apogee`}
              type="range"
              min={MIN_APOGEE_ALTITUDE_KM}
              max={MAX_APOGEE_ALTITUDE_KM}
              step={10}
              value={apogeeAltitudeKm}
              aria-valuetext={`${formatNumber(apogeeAltitudeKm, 0)} kilometres`}
              onChange={(event) =>
                setApogeeAltitudeKm(Number(event.currentTarget.value))
              }
              className="mt-3 h-1.5 w-full cursor-pointer accent-[#63d2ee]"
            />
            <div
              aria-hidden="true"
              className="mt-1.5 flex justify-between font-mono text-[10px] text-dim"
            >
              <span>{formatNumber(MIN_APOGEE_ALTITUDE_KM, 0)} km circular</span>
              <span>{formatNumber(MAX_APOGEE_ALTITUDE_KM, 0)} km</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-dim">
              At the left end, apogee equals perigee and the orbit is circular.
              Higher apogee makes the ellipse longer and raises the period and
              specific energy. Inclination and the orbital plane do not change
              in this extension.
            </p>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60">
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
          </dl>

          <div className="mt-5 rounded-xl border border-signal/25 bg-signal/[0.04] px-4 py-4">
            <h4 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-dim">
              Ideal two-burn plan
            </h4>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-mist">Burn at perigee to raise apogee</dt>
                <dd className="shrink-0 whitespace-nowrap font-mono text-[13px] tabular-nums text-frost">
                  +{formatFixed(perigeeBurn, 2)} km/s
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-mist">Burn at apogee to circularize</dt>
                <dd className="shrink-0 whitespace-nowrap font-mono text-[13px] tabular-nums text-frost">
                  +{formatFixed(apogeeCircularization, 2)} km/s
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-line/60 pt-2">
                <dt className="font-medium text-frost">Total speed change</dt>
                <dd className="shrink-0 whitespace-nowrap font-mono text-[13px] tabular-nums text-signal">
                  +{formatFixed(totalBurn, 2)} km/s
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-5 text-dim">
              Both burns are ideal, instantaneous, and in the orbital plane.
              Stop after the first burn to stay on the ellipse, or skip both to
              stay in the 420 km circular orbit.
            </p>
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border border-line/80 bg-panel/60 p-4 sm:p-5">
          <div className="overflow-hidden rounded-xl border border-line/70">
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
            Earth sits at one focus of the ellipse. The path comes from the
            ellipse equation r = a(1 − e²) / (1 + e cos ν). The frame fits the
            whole orbit, and Earth is drawn as a fixed-size symbol, so sizes and
            distances are not to scale.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line/80 bg-panel/60">
        <table className="w-full border-collapse text-left text-[13px] sm:text-sm">
          <caption className="sr-only">
            Comparison of the circular reference orbit at 420 kilometres with
            the current orbit at the same perigee.
          </caption>
          <thead className="border-b border-line/70 bg-abyss/50">
            <tr>
              <th
                scope="col"
                className="w-[34%] px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
              >
                Quantity
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
              >
                Circular reference
                <span className="mt-1 block font-sans text-[11px] normal-case tracking-normal text-mist">
                  {formatNumber(circularReference.perigeeAltitudeKm, 0)} km · e = 0
                </span>
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 align-bottom font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-dim sm:px-5 sm:tracking-[0.14em]"
              >
                Current orbit
                <span className="mt-1 block font-sans text-[11px] normal-case tracking-normal text-mist">
                  {formatNumber(orbit.perigeeAltitudeKm, 0)} ×{" "}
                  {formatNumber(orbit.apogeeAltitudeKm, 0)} km
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {comparisonRows.map((row) => (
              <tr key={row.label}>
                <th
                  scope="row"
                  className="px-3 py-3 align-top font-medium leading-5 text-frost sm:px-5"
                >
                  {row.label}
                </th>
                <td className="whitespace-nowrap px-3 py-3 align-top font-mono text-[12px] leading-5 tabular-nums text-mist sm:px-5 sm:text-[13px]">
                  {row.circular}
                </td>
                <td className="whitespace-nowrap px-3 py-3 align-top font-mono text-[12px] leading-5 tabular-nums text-mist sm:px-5 sm:text-[13px]">
                  {row.ellipse}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-5 text-dim">
        The circular reference uses{" "}
        {formatNumber(circularReference.semiMajorAxisKm, 0)} km semi-major
        axis. One square kilometre per second squared (km²/s²) of specific
        energy equals one megajoule per kilogram (MJ/kg). Real transfers also
        face finite-burn losses, drag, Earth&apos;s oblateness (J2), and
        timing limits; this model omits them.{" "}
        <Link
          href="/learn/elliptical-orbits"
          className="font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
        >
          Lesson 03
        </Link>{" "}
        derives these equations.
      </p>
    </section>
  );
}
