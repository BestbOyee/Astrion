"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { EXPERIMENT_LIMITS, EXPERIMENT_PRESETS } from "@/content/experiment";
import { GroundTrackMap, type GroundTrackOverlay } from "@/components/orbits/GroundTrackMap";
import { OrbitalSchematic } from "@/components/orbits/OrbitalSchematic";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";
import {
  EARTH_MEAN_RADIUS_KM,
  EARTH_MU_KM3_S2,
  altitudeSweep,
  createCircularOrbit,
  earthRotationDuringOrbitDeg,
  groundTrackOverOrbits,
  groundTrackSamples,
  maxLatitudeDeg,
  orbitsPerDay,
  positionAtTime,
} from "@/modules/orbits";
import {
  formatFixed,
  formatLatitude,
  formatLongitude,
  formatNumber,
} from "@/lib/format";
import { OrbitParameterPanel } from "./OrbitParameterPanel";
import {
  AltitudeSweepChart,
  LatitudeProfileChart,
} from "./ExperimentCharts";
import { EllipseExperiment } from "./EllipseExperiment";
import { useExperimentControls } from "./useExperimentControls";
import {
  getLabMissionTransfer,
  missionDiscoverHref,
  missionOrbitalLabHref,
  type MissionCircularTransfer,
} from "@/lib/missionTransfer";

import { DESIGN_TOKENS } from "@/lib/designTokens";
const TEXT_LINK =
  "rounded-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal";

/**
 * Circular orbit laboratory. Inputs, validation, and display state live here
 * and in `useExperimentControls`; all physical results come from
 * `modules/orbits`.
 */
export function ExperimentExperience({
  transfer = null,
}: {
  transfer?: MissionCircularTransfer | null;
}) {
  const {
    params,
    drafts,
    errors,
    hasErrors,
    setFieldText,
    setFieldValue,
    applyPreset,
    reset,
  } = useExperimentControls(transfer?.params);

  const compareSelectId = useId();
  const [comparePresetId, setComparePresetId] = useState<string>("meo");

  const orbit = useMemo(
    () =>
      createCircularOrbit({
        altitudeKm: params.altitudeKm,
        inclinationDeg: params.inclinationDeg,
        raanDeg: params.raanDeg,
        // Start at the ascending node so latitude graphs begin at 0°.
        initialArgumentOfLatitudeDeg: 0,
      }),
    [params],
  );

  const comparePreset = useMemo(
    () => EXPERIMENT_PRESETS.find((preset) => preset.id === comparePresetId) ?? null,
    [comparePresetId],
  );

  const compareOrbit = useMemo(
    () =>
      comparePreset
        ? createCircularOrbit({
            altitudeKm: comparePreset.params.altitudeKm,
            inclinationDeg: comparePreset.params.inclinationDeg,
            raanDeg: comparePreset.params.raanDeg,
            initialArgumentOfLatitudeDeg: 0,
          })
        : null,
    [comparePreset],
  );

  const sweepPoints = useMemo(
    () =>
      altitudeSweep({
        minAltitudeKm: EXPERIMENT_LIMITS.altitudeKm.min,
        maxAltitudeKm: EXPERIMENT_LIMITS.altitudeKm.max,
        sampleCount: 80,
      }),
    [],
  );

  const trackPoints = useMemo(
    () => groundTrackSamples(orbit, 120),
    [orbit],
  );

  const mapTrackPoints = useMemo(
    () => groundTrackOverOrbits(orbit, { orbitCount: 2, samplesPerOrbit: 100 }),
    [orbit],
  );

  const compareMapTrackPoints = useMemo(
    () =>
      compareOrbit
        ? groundTrackOverOrbits(compareOrbit, { orbitCount: 2, samplesPerOrbit: 100 })
        : [],
    [compareOrbit],
  );

  const mapTableRows = useMemo(
    () =>
      mapTrackPoints.filter(
        (_, index) => index % 25 === 0 || index === mapTrackPoints.length - 1,
      ),
    [mapTrackPoints],
  );

  const previewPosition = useMemo(
    () => positionAtTime(orbit, orbit.periodSeconds / 8),
    [orbit],
  );

  const peakLatitude = maxLatitudeDeg(orbit);
  const peakComparisonLatitude = compareOrbit
    ? maxLatitudeDeg(compareOrbit)
    : null;

  const mapTracks: GroundTrackOverlay[] = [
    {
      id: "current",
      label: "Current orbit",
      color: DESIGN_TOKENS.accent,
      points: mapTrackPoints,
    },
    ...(comparePreset && compareOrbit
      ? [
          {
            id: `compare-${comparePreset.id}`,
            label: comparePreset.label,
            color: DESIGN_TOKENS.warning,
            points: compareMapTrackPoints,
          },
        ]
      : []),
  ];

  const mapTitle = [
    "Equirectangular world map of ground tracks over two orbits, with longitude from 180 degrees west to 180 degrees east and latitude from 90 degrees south to 90 degrees north.",
    `Current orbit: inclination ${formatFixed(orbit.inclinationDeg, 1)} degrees, peak latitude ${formatFixed(peakLatitude, 1)} degrees, period ${formatNumber(orbit.periodSeconds / 60, 1)} minutes.`,
    comparePreset && compareOrbit
      ? `Comparison orbit, ${comparePreset.label}: peak latitude ${formatFixed(peakComparisonLatitude ?? 0, 1)} degrees, period ${formatNumber(compareOrbit.periodSeconds / 60, 1)} minutes.`
      : "",
    "Dashed lines show the first orbit and solid lines show the second orbit. Filled circles mark the start and open circles mark the end.",
  ]
    .filter(Boolean)
    .join(" ");

  const comparisonRows = compareOrbit
    ? [
        {
          label: "Altitude",
          current: `${formatNumber(orbit.altitudeKm, 0)} km`,
          compare: `${formatNumber(compareOrbit.altitudeKm, 0)} km`,
        },
        {
          label: "Orbital period",
          current: `${formatNumber(orbit.periodSeconds / 60, 1)} min`,
          compare: `${formatNumber(compareOrbit.periodSeconds / 60, 1)} min`,
        },
        {
          label: "Orbital speed",
          current: `${formatFixed(orbit.speedKmPerSecond, 2)} km/s`,
          compare: `${formatFixed(compareOrbit.speedKmPerSecond, 2)} km/s`,
        },
        {
          label: "Orbits per day",
          current: formatFixed(orbitsPerDay(orbit), 2),
          compare: formatFixed(orbitsPerDay(compareOrbit), 2),
        },
        {
          label: "Peak latitude",
          current: `${formatFixed(peakLatitude, 1)}°`,
          compare: `${formatFixed(peakComparisonLatitude ?? 0, 1)}°`,
        },
        {
          label: "Earth rotation per orbit",
          current: `${formatFixed(earthRotationDuringOrbitDeg(orbit), 1)}°`,
          compare: `${formatFixed(earthRotationDuringOrbitDeg(compareOrbit), 1)}°`,
        },
      ]
    : [];

  const metrics = [
    {
      label: "Orbital period",
      value: `${formatNumber(orbit.periodSeconds / 60, 1)} min`,
    },
    {
      label: "Orbital speed",
      value: `${formatFixed(orbit.speedKmPerSecond, 2)} km/s`,
    },
    {
      label: "Orbits per day",
      value: formatFixed(orbitsPerDay(orbit), 2),
    },
    {
      label: "Peak latitude",
      value: `${formatFixed(peakLatitude, 1)}°`,
    },
  ] as const;

  return (
    <div className="space-y-8 lg:space-y-10">
      <p className="sr-only" role="status" aria-live="polite">
        {hasErrors
          ? "Some inputs are invalid. The displayed results keep the last valid values."
          : `Calculated orbit: altitude ${formatNumber(orbit.altitudeKm, 0)} kilometres, inclination ${formatFixed(orbit.inclinationDeg, 1)} degrees, orbital period ${formatNumber(orbit.periodSeconds / 60, 1)} minutes, orbital speed ${formatFixed(orbit.speedKmPerSecond, 2)} kilometres per second.`}
      </p>
      {transfer ? (
        <section
          aria-labelledby="experiment-transfer-heading"
          className="rounded-2xl border border-signal/25 bg-signal/[0.055] p-4 sm:p-5"
        >
          <p className="font-mono text-[11px] font-medium tracking-[0.06em] text-signal">
            Starting from a published mission profile
          </p>
          <h2
            id="experiment-transfer-heading"
            className="mt-2 text-lg font-semibold tracking-[-0.015em] text-frost"
          >
            {transfer.missionName}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-mist">
            Inputs loaded from the static Discover profile: published altitude{" "}
            {formatNumber(transfer.publishedAltitudeKm, 0)} km and published
            inclination {formatFixed(transfer.publishedInclinationDeg, 1)}°. RAAN
            has no published value in the profile, so it stays at the lab default{" "}
            {formatNumber(transfer.params.raanDeg, 0)}°. Every readout below is
            recalculated by the circular model, not live tracking data.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs leading-5">
            <Link
              href={missionDiscoverHref(transfer.missionId)}
              className={TEXT_LINK}
            >
              View the published profile in Discover
            </Link>
            {getLabMissionTransfer(transfer.missionId) ? (
              <Link
                href={missionOrbitalLabHref(transfer.missionId)}
                className={TEXT_LINK}
              >
                Try eccentricity in the orbital mechanics lab →
              </Link>
            ) : null}
            <Link href="/learn/orbit-planes" className={TEXT_LINK}>
              Why inclination sets peak latitude: Lesson 02
            </Link>
          </div>
          <p className="mt-3 text-xs leading-5 text-mist">
            <span className="font-medium text-frost">Why this next step:</span>{" "}
            change altitude or inclination in Parameters and watch the calculated
            period, speed, and peak latitude respond. “Reset to reference”
            returns the lab to the ASTRION-1 defaults.
          </p>
          <details className="mt-3 text-xs leading-5 text-dim">
            <summary className="cursor-pointer rounded-sm font-medium text-mist transition-colors hover:text-frost">
              Published value and model limit
            </summary>
            <p className="mt-2">{transfer.orbitNote}</p>
            <p className="mt-1.5">{transfer.modelNote}</p>
          </details>
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[350px_minmax(0,1fr)] xl:gap-6">
        <OrbitParameterPanel
          params={params}
          drafts={drafts}
          errors={errors}
          hasErrors={hasErrors}
          onFieldTextChange={setFieldText}
          onFieldValueChange={setFieldValue}
          onPresetApply={applyPreset}
          onReset={reset}
        />

        <div className="min-w-0">
          <section
            aria-label="Orbit preview and calculated results"
            className="overflow-hidden surface-card"
          >
            <div className="space-backdrop relative h-[340px] overflow-hidden sm:h-[380px] xl:h-[420px]">
              <div className="absolute inset-0 flex items-center justify-center p-3 pt-12 sm:p-5 sm:pt-14">
                <OrbitalSchematic
                  orbit={orbit}
                  positionKm={previewPosition}
                  className="h-full w-full"
                  title={`Schematic preview of a circular orbit at ${formatFixed(orbit.altitudeKm, 0)} kilometres altitude, ${formatFixed(orbit.inclinationDeg, 1)} degrees inclination, and RAAN ${formatFixed(orbit.raanDeg, 0)} degrees. Orbit spacing is enlarged and not to scale.`}
                />
              </div>

              <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3 sm:p-4">
                <span className="whitespace-nowrap rounded-lg border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-mist backdrop-blur-sm">
                  <span className="sm:hidden">Not to scale</span>
                  <span className="hidden sm:inline">
                    Schematic · not to scale
                  </span>
                </span>
                <span className="whitespace-nowrap rounded-lg border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-mist backdrop-blur-sm">
                  r = {formatNumber(orbit.radiusKm, 1)} km
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-px border-t border-line/70 bg-line/60 sm:grid-cols-4">
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="bg-navy/90 px-4 py-4 sm:px-5"
                >
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
                    {metric.label}
                  </dt>
                  <dd className="mt-1.5 font-mono text-[15px] tabular-nums text-frost">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <p className="mt-3 px-1 text-xs leading-5 text-dim">
            The orbit shape, tilt, and node direction follow your inputs.
            Earth and orbit spacing are not drawn to scale.
          </p>
        </div>
      </div>

      <section
        aria-labelledby="ground-track-heading"
        className="space-y-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <SectionLabel>Ground track</SectionLabel>
            <h2
              id="ground-track-heading"
              className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
            >
              Two orbits on a turning Earth
            </h2>
            <p className="mt-3 text-sm leading-6 text-mist">
              A ground track is the path of the satellite directly above
              Earth&apos;s surface. Earth turns east during each orbit, so the
              next pass starts farther west. Compare the current design with
              another orbit on the map and in the table.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-1.5 sm:w-auto sm:items-end">
            <label
              htmlFor={compareSelectId}
              className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim"
            >
              Compare with
            </label>
            <select
              id={compareSelectId}
              value={comparePresetId}
              onChange={(event) => setComparePresetId(event.currentTarget.value)}
              className="field-control h-10 px-3 font-mono text-[12px] sm:w-auto sm:max-w-[360px]"
            >
              <option value="none">No comparison</option>
              {EXPERIMENT_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label} · {formatNumber(preset.params.altitudeKm, 0)} km,{" "}
                  {formatFixed(preset.params.inclinationDeg, 1)}°
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="min-w-0 surface-card p-4 sm:p-5">
            <GroundTrackMap tracks={mapTracks} title={mapTitle} />

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-mist">
              {mapTracks.map((track) => (
                <span key={track.id} className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block h-[2px] w-5 rounded-full"
                    style={{ backgroundColor: track.color }}
                  />
                  {track.id === "current"
                    ? "Current orbit"
                    : `Comparison: ${track.label}`}
                </span>
              ))}
            </div>

            <p className="mt-2 text-[11px] leading-5 text-dim">
              Dashed line: first orbit. Solid line: second orbit. Filled
              circle: start. Open circle: end. The equator and the prime
              meridian are the brighter grid lines. Longitude spans 180°W to
              180°E and latitude spans 90°S to 90°N.
            </p>

            <details className="group mt-4 border-t border-line/60 pt-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-mono text-[11px] uppercase tracking-[0.14em] text-mist transition-colors hover:text-frost">
                View ground-track samples
                <ChevronDownIcon className="h-3.5 w-3.5 shrink-0 text-dim transition-transform group-open:rotate-180" />
              </summary>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-[11px]">
                  <caption className="sr-only">
                    Sampled points for the current ground track over two
                    orbits, every quarter orbit.
                  </caption>
                  <thead className="font-mono text-[11px] uppercase tracking-[0.1em] text-dim">
                    <tr>
                      <th scope="col" className="px-2 py-2 font-medium">Orbit</th>
                      <th scope="col" className="px-2 py-2 font-medium">Time (min)</th>
                      <th scope="col" className="px-2 py-2 font-medium">Latitude</th>
                      <th scope="col" className="px-2 py-2 font-medium">Longitude</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mapTableRows.map((point, index) => (
                      <tr
                        key={`${point.orbitIndex}-${point.elapsedSeconds}-${index}`}
                        className="border-t border-line/50 font-mono tabular-nums text-mist"
                      >
                        <td className="px-2 py-2">{point.orbitIndex + 1}</td>
                        <td className="px-2 py-2">{formatFixed(point.elapsedMinutes, 1)}</td>
                        <td className="px-2 py-2">{formatLatitude(point.latitudeDeg)}</td>
                        <td className="px-2 py-2">{formatLongitude(point.longitudeDeg)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>

          <div className="min-w-0">
            {compareOrbit && comparePreset ? (
              <div className="overflow-hidden surface-card">
                <div className="border-b border-line/60 px-4 py-4 sm:px-5">
                  <h3 className="text-sm font-semibold text-frost">
                    Current orbit vs {comparePreset.shortLabel} example
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-dim">
                    Compare column: {comparePreset.label}. All values use the
                    same spherical-Earth, circular-orbit model.
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <caption className="sr-only">
                      Comparison of the current orbit with the{" "}
                      {comparePreset.label} example.
                    </caption>
                    <thead className="bg-white/[0.02] font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-medium">Value</th>
                        <th scope="col" className="px-4 py-3 font-medium">Current</th>
                        <th scope="col" className="px-4 py-3 font-medium">
                          {comparePreset.shortLabel}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparisonRows.map((row) => (
                        <tr key={row.label} className="border-t border-line/50">
                          <th
                            scope="row"
                            className="px-4 py-2.5 font-normal text-mist"
                          >
                            {row.label}
                          </th>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-frost">
                            {row.current}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono tabular-nums text-frost">
                            {row.compare}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="border-t border-line/60 px-4 py-3 text-[11px] leading-5 text-dim sm:px-5">
                  Earth turns east during one orbit. The ground track shifts
                  west by this angle between orbits before wrapping at 180°. A
                  geostationary orbit takes one sidereal day, so its track
                  stays near one point.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-line-strong bg-panel/40 p-5 text-sm leading-6 text-mist">
                Choose an orbit in <span className="font-medium text-frost">Compare with</span>{" "}
                to add a second ground track and a side-by-side table. The map
                still shows two orbits of the current design.
              </div>
            )}
          </div>
        </div>
      </section>

      <details
        id="experiment-graphs"
        className="group scroll-mt-24 surface-card"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.025] sm:px-6">
          <span className="min-w-0">
            <span className="block font-mono text-[11px] font-medium tracking-[0.06em] text-signal">
              Calculated graphs
            </span>
            <h2
              id="experiment-graphs-heading"
              className="mt-1.5 text-lg font-semibold tracking-[-0.015em] text-frost sm:text-xl"
            >
              How the orbit responds
            </h2>
            <span className="mt-1 block text-xs leading-5 text-dim">
              Optional charts for altitude trends and latitude. Each includes a
              sample data table.
            </span>
          </span>
          <ChevronDownIcon className="h-5 w-5 shrink-0 text-dim transition-transform group-open:rotate-180" />
        </summary>

        <div className="space-y-5 border-t border-line/60 px-4 py-5 sm:px-6">
          <p className="text-sm leading-6 text-mist">
            The curves and markers use the same model as the preview. Each
            graph includes a sample data table for keyboard and screen-reader
            readers.
          </p>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <AltitudeSweepChart
              kind="period"
              data={sweepPoints}
              currentAltitudeKm={orbit.altitudeKm}
              currentPeriodMinutes={orbit.periodSeconds / 60}
              currentSpeedKmPerSecond={orbit.speedKmPerSecond}
            />
            <AltitudeSweepChart
              kind="speed"
              data={sweepPoints}
              currentAltitudeKm={orbit.altitudeKm}
              currentPeriodMinutes={orbit.periodSeconds / 60}
              currentSpeedKmPerSecond={orbit.speedKmPerSecond}
            />
          </div>

          <LatitudeProfileChart
            points={trackPoints}
            periodMinutes={orbit.periodSeconds / 60}
            peakLatitudeDeg={peakLatitude}
          />
        </div>
      </details>

      <EllipseExperiment />

      <details className="group surface-card">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-frost transition-colors hover:bg-white/[0.025] sm:px-6">
          Model, units, and assumptions
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
        </summary>
        <div className="space-y-4 border-t border-line/60 px-5 py-5 text-sm leading-6 text-mist sm:px-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <p className="surface-inset px-3 py-2.5 font-mono text-[12px] text-frost">
              r = R⊕ + h
            </p>
            <p className="surface-inset px-3 py-2.5 font-mono text-[12px] text-frost">
              T = 2π √(r³ / μ)
            </p>
            <p className="surface-inset px-3 py-2.5 font-mono text-[12px] text-frost">
              v = √(μ / r)
            </p>
          </div>

          <p className="font-mono text-[11px] leading-5 text-dim">
            μ = {EARTH_MU_KM3_S2} km³/s² · R⊕ ={" "}
            {EARTH_MEAN_RADIUS_KM.toFixed(1)} km · ω⊕ = 7.2921159 × 10⁻⁵ rad/s
          </p>

          <ul className="list-disc space-y-1.5 pl-4 marker:text-dim">
            <li>
              The lab accepts altitude from{" "}
              {EXPERIMENT_LIMITS.altitudeKm.minLabel} to{" "}
              {EXPERIMENT_LIMITS.altitudeKm.maxLabel}, inclination from{" "}
              {EXPERIMENT_LIMITS.inclinationDeg.minLabel} to{" "}
              {EXPERIMENT_LIMITS.inclinationDeg.maxLabel}, and RAAN from{" "}
              {EXPERIMENT_LIMITS.raanDeg.minLabel} to{" "}
              {EXPERIMENT_LIMITS.raanDeg.maxLabel}. The science module still
              validates every value it receives.
            </li>
            <li>
              Earth is treated as a sphere; oblateness (J2), drag, solar
              radiation pressure, third-body gravity, and thrust are ignored.
            </li>
            <li>
              Period and speed depend on orbit radius only. Inclination changes
              the plane and peak latitude; RAAN rotates the plane around
              Earth&apos;s polar axis.
            </li>
            <li>
              Latitude and longitude are relative to a simulation epoch with no
              axial tilt or GMST offset. Longitude includes Earth&apos;s
              sidereal rotation during the orbit. Both the current design and
              the comparison preset start at the ascending node (argument of
              latitude 0°), so their tracks start at their listed RAAN.
            </li>
            <li>
              The ground-track map draws two orbits of each design. The map
              wraps at 180° longitude, and a straight break marks each
              antimeridian crossing. Earth&apos;s rotation shifts the track
              west by the calculated angle each orbit.
            </li>
            <li>
              The elliptical extension keeps perigee fixed at 420 km. It
              models an ideal tangential perigee burn to raise apogee and an
              optional ideal apogee burn to circularize. Both burns are
              instantaneous and in the orbital plane; finite-burn losses,
              drag, Earth&apos;s oblateness (J2), and plane changes are
              ignored. The ellipse diagram is not to scale.
            </li>
            <li>
              The geostationary preset uses this model&apos;s spherical-Earth
              altitude (about 35,793 km). The familiar 35,786 km value uses the
              equatorial radius 6378.137 km.
            </li>
            <li>
              The schematic enlarges orbit spacing for clarity. Real LEO
              orbits sit closer to Earth&apos;s surface than the drawing shows.
            </li>
          </ul>

          <p>
            Want the derivation first? Read the{" "}
            <Link
              href="/learn"
              className="font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
            >
              first Learn lesson
            </Link>{" "}
            or{" "}
            <Link
              href="/learn/orbit-planes"
              className="font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
            >
              Lesson 02 on ground tracks
            </Link>
            . For ellipses and orbital energy, read{" "}
            <Link
              href="/learn/elliptical-orbits"
              className="font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
            >
              Lesson 03
            </Link>
            . Ready to choose an orbit against mission limits? Try the{" "}
            <Link
              href="/challenges"
              className="font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
            >
              polar climate observer challenge
            </Link>
            .
          </p>
        </div>
      </details>
    </div>
  );
}
