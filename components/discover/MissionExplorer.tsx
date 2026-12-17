"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import {
  MISSION_PROFILES,
  MISSION_PURPOSES,
  ORBIT_REGIMES,
  ORBIT_REGIME_LABELS,
  type MissionProfile,
  type MissionPurpose,
  type OrbitRegime,
} from "@/content/missions";
import {
  createCircularOrbit,
  maxLatitudeDeg,
  orbitsPerDay,
} from "@/modules/orbits";
import { formatFixed, formatNumber } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import {
  getCircularMissionTransfer,
  getLabMissionTransfer,
  missionCircularLabHref,
  missionOrbitalLabHref,
} from "@/lib/missionTransfer";

interface MissionRow {
  mission: MissionProfile;
  periodSeconds: number;
  speedKmPerSecond: number;
  orbitsPerDay: number;
  peakLatitudeDeg: number;
}

/**
 * The profile values are static. Calculations run once through the same
 * validated circular-orbit module used by Learn and Experiment.
 */
const MISSION_ROWS: readonly MissionRow[] = MISSION_PROFILES.map((mission) => {
  const orbit = createCircularOrbit({
    altitudeKm: mission.altitudeKm,
    inclinationDeg: mission.inclinationDeg,
  });
  return {
    mission,
    periodSeconds: orbit.periodSeconds,
    speedKmPerSecond: orbit.speedKmPerSecond,
    orbitsPerDay: orbitsPerDay(orbit),
    peakLatitudeDeg: maxLatitudeDeg(orbit),
  };
});

const ALL_FILTER = "all" as const;

type RegimeFilter = OrbitRegime | typeof ALL_FILTER;
type PurposeFilter = MissionPurpose | typeof ALL_FILTER;
type SortKey = "altitude-asc" | "altitude-desc" | "name";

const SORT_OPTIONS: readonly { value: SortKey; label: string }[] = [
  { value: "altitude-asc", label: "Altitude: low to high" },
  { value: "altitude-desc", label: "Altitude: high to low" },
  { value: "name", label: "Name: A to Z" },
];

const INITIAL_SORT: SortKey = "altitude-asc";

function formatPeriodLong(periodSeconds: number): string {
  const minutes = periodSeconds / 60;
  const minutesText = `${formatNumber(minutes, 1)} min`;
  return minutes >= 180
    ? `${minutesText} (${formatFixed(periodSeconds / 3600, 1)} h)`
    : minutesText;
}

function formatPeriodShort(periodSeconds: number): string {
  const minutes = periodSeconds / 60;
  return minutes >= 180
    ? `${formatFixed(periodSeconds / 3600, 1)} h`
    : `${formatNumber(minutes, 1)} min`;
}

const SELECT_CLASSES =
  "h-10 w-full rounded-md border border-line-strong bg-abyss px-3 font-mono text-[12px] text-frost outline-none transition-colors focus-visible:border-signal focus-visible:ring-2 focus-visible:ring-signal/30";

/**
 * Interactive filtered view of the curated mission profiles. Filters and sort
 * order live only in component state; no request is made and nothing is saved.
 */
export function MissionExplorer() {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [regime, setRegime] = useState<RegimeFilter>(ALL_FILTER);
  const [purpose, setPurpose] = useState<PurposeFilter>(ALL_FILTER);
  const [sort, setSort] = useState<SortKey>(INITIAL_SORT);

  const filteredRows = useMemo(() => {
    const rows = MISSION_ROWS.filter(({ mission }) => {
      const matchesRegime = regime === ALL_FILTER || mission.regime === regime;
      const matchesPurpose = purpose === ALL_FILTER || mission.purpose === purpose;
      return matchesRegime && matchesPurpose;
    });

    return [...rows].sort((a, b) => {
      if (sort === "name") return a.mission.name.localeCompare(b.mission.name);
      const altitudeDifference =
        a.mission.altitudeKm - b.mission.altitudeKm;
      return sort === "altitude-desc"
        ? -altitudeDifference
        : altitudeDifference;
    });
  }, [purpose, regime, sort]);

  const isFiltered =
    regime !== ALL_FILTER || purpose !== ALL_FILTER || sort !== INITIAL_SORT;
  const sortLabel =
    SORT_OPTIONS.find((option) => option.value === sort)?.label ??
    SORT_OPTIONS[0].label;
  const resultSummary =
    filteredRows.length === 0
      ? "No mission profiles match these filters."
      : `Showing ${filteredRows.length} of ${MISSION_ROWS.length} mission profiles, sorted by ${sortLabel.toLowerCase()}.`;

  function resetExplorer() {
    setRegime(ALL_FILTER);
    setPurpose(ALL_FILTER);
    setSort(INITIAL_SORT);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line/80 bg-panel/70 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
          <div>
            <label
              htmlFor={`${uid}-regime`}
              className="block text-xs font-medium text-mist"
            >
              Orbit regime
            </label>
            <select
              id={`${uid}-regime`}
              value={regime}
              onChange={(event) =>
                setRegime(event.currentTarget.value as RegimeFilter)
              }
              aria-controls={`${uid}-results`}
              className={`mt-1.5 ${SELECT_CLASSES}`}
            >
              <option value={ALL_FILTER}>All regimes</option>
              {ORBIT_REGIMES.map((item) => (
                <option key={item} value={item}>
                  {ORBIT_REGIME_LABELS[item]} ({item})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`${uid}-purpose`}
              className="block text-xs font-medium text-mist"
            >
              Purpose
            </label>
            <select
              id={`${uid}-purpose`}
              value={purpose}
              onChange={(event) =>
                setPurpose(event.currentTarget.value as PurposeFilter)
              }
              aria-controls={`${uid}-results`}
              className={`mt-1.5 ${SELECT_CLASSES}`}
            >
              <option value={ALL_FILTER}>All purposes</option>
              {MISSION_PURPOSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`${uid}-sort`}
              className="block text-xs font-medium text-mist"
            >
              Sort by
            </label>
            <select
              id={`${uid}-sort`}
              value={sort}
              onChange={(event) =>
                setSort(event.currentTarget.value as SortKey)
              }
              aria-controls={`${uid}-results`}
              className={`mt-1.5 ${SELECT_CLASSES}`}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="secondary"
            onClick={resetExplorer}
            disabled={!isFiltered}
            className="w-full sm:col-span-2 lg:col-span-1 lg:w-auto"
          >
            Reset explorer
          </Button>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-line/60 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p
            role="status"
            className="font-mono text-[11px] leading-5 text-signal"
          >
            {resultSummary}
          </p>
          <p className="text-xs leading-5 text-dim">
            Published altitude and inclination are paired with values from the
            ASTRION circular model.
          </p>
        </div>
      </div>

      <div id={`${uid}-results`} className="space-y-5">
        {filteredRows.length === 0 ? (
          <div className="rounded-2xl border border-line/80 bg-panel/60 p-6 text-center">
            <p className="text-sm font-medium text-frost">
              No mission profiles match this combination.
            </p>
            <p className="mt-1.5 text-sm leading-6 text-mist">
              Choose another orbit regime or purpose, or use Reset explorer to
              show all {MISSION_ROWS.length} profiles again.
            </p>
          </div>
        ) : (
          <>
            <ul className="grid gap-5 lg:grid-cols-2">
              {filteredRows.map((row) => {
                const { mission } = row;
                const cardHeadingId = `${uid}-mission-${mission.id}`;
                const circularTransfer = getCircularMissionTransfer(mission.id);
                const labTransfer = getLabMissionTransfer(mission.id);

                return (
                  <li key={mission.id} className="min-w-0">
                    <article
                      id={`mission-${mission.id}`}
                      aria-labelledby={cardHeadingId}
                      className="flex h-full scroll-mt-24 flex-col rounded-2xl border border-line/80 bg-panel/70 p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        <Badge
                          tone={mission.regime === "GEO" ? "signal" : "neutral"}
                        >
                          {mission.regime}
                        </Badge>
                        <span className="text-[11px] text-dim">
                          {ORBIT_REGIME_LABELS[mission.regime]}
                        </span>
                        <span aria-hidden="true" className="text-dim">
                          ·
                        </span>
                        <span className="text-[11px] text-mist">
                          {mission.purpose}
                        </span>
                      </div>

                      <h3
                        id={cardHeadingId}
                        className="mt-3 text-lg font-semibold tracking-[-0.015em] text-frost"
                      >
                        {mission.name}
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-dim">
                        {mission.operator} · {mission.launchLabel}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-dim">
                        {mission.status}
                      </p>

                      <p className="mt-3 text-sm leading-6 text-mist">
                        {mission.summary}
                      </p>

                      <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:grid-cols-3">
                        <div className="min-w-0 bg-abyss/70 px-3 py-2.5">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-dim">
                            Published altitude
                          </dt>
                          <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
                            {formatNumber(mission.altitudeKm, 0)} km
                          </dd>
                        </div>
                        <div className="min-w-0 bg-abyss/70 px-3 py-2.5">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-dim">
                            Published inclination
                          </dt>
                          <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
                            {formatFixed(mission.inclinationDeg, 1)}°
                          </dd>
                        </div>
                        <div className="min-w-0 bg-abyss/70 px-3 py-2.5">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-dim">
                            Calculated period
                          </dt>
                          <dd className="mt-1 font-mono text-[13px] leading-5 tabular-nums text-frost">
                            {formatPeriodLong(row.periodSeconds)}
                          </dd>
                        </div>
                        <div className="min-w-0 bg-abyss/70 px-3 py-2.5">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-dim">
                            Calculated speed
                          </dt>
                          <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
                            {formatFixed(row.speedKmPerSecond, 2)} km/s
                          </dd>
                        </div>
                        <div className="min-w-0 bg-abyss/70 px-3 py-2.5">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-dim">
                            Orbits per day
                          </dt>
                          <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
                            {formatFixed(row.orbitsPerDay, 2)}
                          </dd>
                        </div>
                        <div className="min-w-0 bg-abyss/70 px-3 py-2.5">
                          <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-dim">
                            Peak latitude
                          </dt>
                          <dd className="mt-1 font-mono text-[13px] tabular-nums text-frost">
                            {formatFixed(row.peakLatitudeDeg, 1)}°
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-4 space-y-2 text-xs leading-5">
                        <p>
                          <span className="font-medium text-mist">
                            Published orbit:
                          </span>{" "}
                          <span className="text-dim">{mission.orbitNote}</span>
                        </p>
                        <p>
                          <span className="font-medium text-mist">
                            Model limit:
                          </span>{" "}
                          <span className="text-dim">{mission.modelNote}</span>
                        </p>
                      </div>

                      {circularTransfer ? (
                        <div className="mt-4 rounded-xl border border-signal/20 bg-signal/[0.04] p-3.5">
                          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-signal">
                            Why experiment next
                          </p>
                          <p className="mt-1.5 text-xs leading-5 text-mist">
                            Load this profile&apos;s published altitude
                            {circularTransfer ? " and inclination" : ""} into a
                            lab. The lab recalculates period, speed, and geometry,
                            so you can test what the circular approximation
                            changes.
                          </p>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            <Link
                              href={missionCircularLabHref(mission.id)}
                              className="inline-flex h-8 items-center rounded-md border border-signal/35 bg-signal/[0.08] px-2.5 text-[11px] font-medium text-signal transition-colors hover:border-signal/60 hover:bg-signal/[0.14] hover:text-signal-strong"
                            >
                              Try in circular lab →
                            </Link>
                            {labTransfer ? (
                              <Link
                                href={missionOrbitalLabHref(mission.id)}
                                className="inline-flex h-8 items-center rounded-md border border-line-strong bg-white/[0.03] px-2.5 text-[11px] font-medium text-frost transition-colors hover:border-signal/45 hover:text-signal-strong"
                              >
                                Try in orbital mechanics lab →
                              </Link>
                            ) : null}
                          </div>
                          {!labTransfer ? (
                            <p className="mt-2 text-[11px] leading-5 text-dim">
                              This altitude is above the orbital mechanics
                              lab&apos;s Earth range, so only the circular lab can
                              load it without clamping.
                            </p>
                          ) : null}
                        </div>
                      ) : null}

                      <div className="mt-auto pt-4">
                        <p className="border-t border-line/60 pt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-dim">
                          {mission.sources.length === 1 ? "Source" : "Sources"}
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          {mission.sources.map((source) => (
                            <li key={source.url}>
                              <a
                                href={source.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-start gap-1.5 rounded-sm text-xs font-medium leading-5 text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
                              >
                                <span>
                                  {source.label}
                                  <span className="sr-only">
                                    {" "}
                                    (opens in a new tab)
                                  </span>
                                </span>
                                <ArrowUpRightIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>

            <div className="overflow-hidden rounded-2xl border border-line/80 bg-panel/60">
              <div className="border-b border-line/60 px-4 py-4 sm:px-5">
                <h3 className="text-base font-semibold tracking-[-0.015em] text-frost">
                  Quick comparison
                </h3>
                <p className="mt-1 text-xs leading-5 text-dim">
                  Published altitude and inclination with calculated circular
                  model values for the {filteredRows.length}{" "}
                  {filteredRows.length === 1 ? "profile" : "profiles"} shown.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[11px] sm:text-[13px]">
                  <caption className="sr-only">
                    Mission profiles matching the current filters, with
                    published altitude and inclination and calculated circular
                    model period, speed, and peak latitude.
                  </caption>
                  <thead className="border-b border-line/70 bg-abyss/50">
                    <tr>
                      <th
                        scope="col"
                        className="px-1 py-3 align-bottom font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-dim sm:px-4 sm:text-[10px] sm:tracking-[0.14em]"
                      >
                        Mission
                      </th>
                      <th
                        scope="col"
                        className="px-1 py-3 align-bottom font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-dim sm:px-4 sm:text-[10px] sm:tracking-[0.14em]"
                      >
                        Published orbit
                      </th>
                      <th
                        scope="col"
                        className="px-1 py-3 align-bottom font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-dim sm:px-4 sm:text-[10px] sm:tracking-[0.14em]"
                      >
                        Period
                      </th>
                      <th
                        scope="col"
                        className="px-1 py-3 align-bottom font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-dim sm:px-4 sm:text-[10px] sm:tracking-[0.14em]"
                      >
                        Speed
                      </th>
                      <th
                        scope="col"
                        className="px-1 py-3 align-bottom font-mono text-[9px] font-medium uppercase tracking-[0.1em] text-dim sm:px-4 sm:text-[10px] sm:tracking-[0.14em]"
                      >
                        Peak latitude
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/60">
                    {filteredRows.map((row) => {
                      const { mission } = row;
                      return (
                        <tr key={mission.id}>
                          <th
                            scope="row"
                            className="px-1 py-3 align-top sm:px-4"
                          >
                            <span className="block text-[12px] font-medium leading-5 text-frost sm:text-[13px]">
                              {mission.name}
                            </span>
                            <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-[0.08em] text-dim sm:text-[10px]">
                              {mission.regime} · {mission.purpose}
                            </span>
                          </th>
                          <td className="whitespace-nowrap px-1 py-3 align-top font-mono text-[11px] leading-5 tabular-nums text-mist sm:px-4 sm:text-[12px]">
                            {formatNumber(mission.altitudeKm, 0)} km
                            <span className="block text-dim">
                              {formatFixed(mission.inclinationDeg, 1)}°
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-1 py-3 align-top font-mono text-[11px] leading-5 tabular-nums text-mist sm:px-4 sm:text-[12px]">
                            {formatPeriodShort(row.periodSeconds)}
                          </td>
                          <td className="whitespace-nowrap px-1 py-3 align-top font-mono text-[11px] leading-5 tabular-nums text-mist sm:px-4 sm:text-[12px]">
                            {formatFixed(row.speedKmPerSecond, 2)} km/s
                          </td>
                          <td className="whitespace-nowrap px-1 py-3 align-top font-mono text-[11px] leading-5 tabular-nums text-mist sm:px-4 sm:text-[12px]">
                            {formatFixed(row.peakLatitudeDeg, 1)}°
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-line/60 px-4 py-3 text-xs leading-5 text-dim sm:px-5">
                Published orbit shows altitude above the surface and
                inclination. Period, speed, and peak latitude are calculated by
                the circular two-body model; horizontal scrolling is available
                on very narrow screens.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
