"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/experiment/ChartCard";
import {
  LAB_ALTITUDE_LIMITS,
  type LabParams,
} from "@/content/orbitalLab";
import { formatFixed, formatNumber } from "@/lib/format";
import {
  circularAltitudeSweep,
  forceDistanceSweep,
  speedProfileForChart,
} from "@/lib/orbitalLab";
import {
  circularOrbitSpeedMps,
  getCentralBody,
  gravitationalForceOnSpacecraftN,
  metresToKilometres,
  newtonsToKilonewtons,
  orbitalPeriodSeconds,
  secondsToMinutes,
  type BoundOrbit,
} from "@/modules/orbital-mechanics";

const AXIS_TICK = { fill: "#a8b8cb", fontSize: 11 } as const;
const AXIS_LINE = { stroke: "#2b425d" } as const;
const GRID_STROKE = "#1a2a3f";
const TOOLTIP_PROPS = {
  contentStyle: {
    backgroundColor: "#0a1422",
    border: "1px solid #2b425d",
    borderRadius: 8,
    fontSize: 12,
    color: "#e9f1fa",
  },
  labelStyle: { color: "#a8b8cb", fontSize: 11 },
  itemStyle: { color: "#e9f1fa", fontSize: 12 },
} as const;

function paddedDomain(values: readonly number[]): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const pad =
    span > 0 ? span * 0.08 : Math.max(Math.abs(max) * 0.02, 0.5);
  return [Math.max(0, min - pad), max + pad];
}

function compactThousand(value: number): string {
  return value >= 1000
    ? `${Math.round(value / 1000)}k`
    : String(Math.round(value));
}

function SampleTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: readonly string[];
  rows: readonly (readonly string[])[];
}) {
  return (
    <table className="w-full border-collapse text-left font-mono text-[11px]">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-line/70 text-dim">
          {headers.map((header) => (
            <th
              key={header}
              scope="col"
              className="py-2 pr-4 font-medium last:pr-0"
            >
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-line/50">
        {rows.map((row, rowIndex) => (
          <tr key={`${rowIndex}-${row.join("|")}`} className="text-mist">
            {row.map((cell, cellIndex) => (
              <td
                key={`${cellIndex}-${cell}`}
                className="py-2 pr-4 tabular-nums text-frost last:pr-0"
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export interface LabChartsProps {
  orbit: BoundOrbit;
  params: LabParams;
}

/**
 * Four calculated graphs. Circular sweeps use the selected body's lab altitude
 * range; the elliptical speed profile uses the current orbit. All series are
 * calculated by the orbital mechanics engine, and each card carries a sample
 * table for non-visual access.
 */
export function LabCharts({ orbit, params }: LabChartsProps) {
  const body = getCentralBody(orbit.bodyId);
  const altitudeLimit = LAB_ALTITUDE_LIMITS[orbit.bodyId];

  const periapsisAltitudeKm = metresToKilometres(orbit.periapsisAltitudeM);
  const periapsisRadiusKm = metresToKilometres(orbit.periapsisRadiusM);
  const apoapsisRadiusKm = metresToKilometres(orbit.apoapsisRadiusM);
  const periodMinutes = secondsToMinutes(orbit.periodSeconds);
  const circularPeriodMinutes = secondsToMinutes(
    orbitalPeriodSeconds(orbit.bodyId, orbit.periapsisRadiusM),
  );
  const circularSpeedKms =
    circularOrbitSpeedMps(orbit.bodyId, orbit.periapsisRadiusM) / 1000;
  const periapsisSpeedKms = orbit.periapsisSpeedMps / 1000;
  const apoapsisSpeedKms = orbit.apoapsisSpeedMps / 1000;
  const forceAtPeriapsisKn = newtonsToKilonewtons(
    gravitationalForceOnSpacecraftN(
      orbit.bodyId,
      params.spacecraftMassKg,
      orbit.periapsisRadiusM,
    ),
  );
  const isCircular = orbit.classification === "circular";

  const circularSweep = useMemo(
    () => circularAltitudeSweep(orbit.bodyId, 48),
    [orbit.bodyId],
  );
  const forceSweep = useMemo(
    () => forceDistanceSweep(orbit.bodyId, params.spacecraftMassKg, 48),
    [orbit.bodyId, params.spacecraftMassKg],
  );
  const speedProfile = useMemo(() => speedProfileForChart(orbit, 72), [orbit]);

  const periodDomain = useMemo(
    () =>
      paddedDomain([
        ...circularSweep.map((point) => point.periodMinutes),
        circularPeriodMinutes,
      ]),
    [circularSweep, circularPeriodMinutes],
  );
  const speedDomain = useMemo(
    () =>
      paddedDomain([
        ...circularSweep.map((point) => point.speedKms),
        circularSpeedKms,
        periapsisSpeedKms,
      ]),
    [circularSweep, circularSpeedKms, periapsisSpeedKms],
  );
  const forceDomain = useMemo(
    () =>
      paddedDomain([
        ...forceSweep.map((point) => point.forceKn),
        forceAtPeriapsisKn,
      ]),
    [forceSweep, forceAtPeriapsisKn],
  );
  const profileDomain = useMemo(
    () => paddedDomain(speedProfile.map((point) => point.speedKms)),
    [speedProfile],
  );

  const periodTableRows = circularSweep
    .filter((_point, index) => index % 8 === 0 || index === circularSweep.length - 1)
    .map((point) => [
      formatNumber(point.altitudeKm, 0),
      formatFixed(point.periodMinutes, 1),
    ]);
  const speedTableRows = circularSweep
    .filter((_point, index) => index % 8 === 0 || index === circularSweep.length - 1)
    .map((point) => [
      formatNumber(point.altitudeKm, 0),
      formatFixed(point.speedKms, 3),
    ]);
  const forceTableRows = forceSweep
    .filter((_point, index) => index % 8 === 0 || index === forceSweep.length - 1)
    .map((point) => [
      formatNumber(point.distanceKm, 0),
      formatFixed(point.forceKn, 2),
    ]);
  const profileTableRows = speedProfile
    .filter((_point, index) => index % 8 === 0 || index === speedProfile.length - 1)
    .map((point) => [
      formatNumber(point.meanAnomalyDeg, 0),
      formatFixed(point.speedKms, 3),
      formatNumber(point.radiusKm, 0),
    ]);

  const profileShapeText = isCircular
    ? "With e = 0 the speed profile is a flat line: radius and speed are constant around a circular orbit."
    : `Speed peaks at periapsis (0°/360°) and reaches its minimum at apoapsis (180°). Current eccentricity is e = ${formatFixed(orbit.eccentricity, 3)}.`;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <ChartCard
        title="Orbital period vs altitude"
        description={`Circular orbital period T = 2π√(r³/μ) around ${body.name} at each altitude. Radius is r = R + h with R = ${formatNumber(metresToKilometres(body.meanRadiusM), 1)} km.`}
        note={`Circular period at ${formatNumber(periapsisAltitudeKm, 0)} km: ${formatFixed(circularPeriodMinutes, 1)} min. Your current orbit takes ${formatFixed(periodMinutes, 1)} min (e = ${formatFixed(orbit.eccentricity, 3)})${isCircular ? "" : "; an ellipse with the same periapsis has a larger semi-major axis and a longer period"}.`}
        table={
          <SampleTable
            caption={`Circular orbital period versus altitude above ${body.name}.`}
            headers={["Altitude (km)", "Period (min)"]}
            rows={periodTableRows}
          />
        }
      >
        <ResponsiveContainer width="100%" height={235}>
          <LineChart
            data={circularSweep}
            margin={{ top: 10, right: 14, bottom: 0, left: 0 }}
            accessibilityLayer
          >
            <CartesianGrid stroke={GRID_STROKE} vertical={false} />
            <XAxis
              dataKey="altitudeKm"
              type="number"
              domain={[altitudeLimit.min, altitudeLimit.max]}
              tickCount={5}
              allowDecimals={false}
              tick={AXIS_TICK}
              tickLine={false}
              tickMargin={8}
              axisLine={AXIS_LINE}
              tickFormatter={(value) => compactThousand(Number(value))}
            />
            <YAxis
              width={46}
              type="number"
              domain={periodDomain}
              tickCount={5}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              tickFormatter={(value) => formatFixed(Number(value), 0)}
            />
            <Tooltip
              {...TOOLTIP_PROPS}
              labelFormatter={(label) =>
                `Altitude: ${formatNumber(Number(label), 0)} km`
              }
              formatter={(value) => `${formatFixed(Number(value), 1)} min`}
            />
            <Line
              type="monotone"
              dataKey="periodMinutes"
              name="Circular period"
              stroke="#63d2ee"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#e9f1fa", stroke: "#63d2ee", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceDot
              x={periapsisAltitudeKm}
              y={circularPeriodMinutes}
              r={5}
              fill="#e9f1fa"
              stroke="#63d2ee"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          Altitude above {body.name} (km) · circular period (min)
        </p>
      </ChartCard>

      <ChartCard
        title="Orbital velocity vs altitude"
        description={`Circular orbital speed v = √(μ/r) around ${body.name} at each altitude. The ring marks your current periapsis speed at ${formatNumber(periapsisAltitudeKm, 0)} km.`}
        note={`At ${formatNumber(periapsisAltitudeKm, 0)} km: circular speed ${formatFixed(circularSpeedKms, 3)} km/s; your periapsis speed ${formatFixed(periapsisSpeedKms, 3)} km/s.${isCircular ? " They are equal for a circular orbit." : " A higher periapsis speed places the point above the circular-speed curve and raises apoapsis."}`}
        table={
          <SampleTable
            caption={`Circular orbital speed versus altitude above ${body.name}.`}
            headers={["Altitude (km)", "Circular speed (km/s)"]}
            rows={speedTableRows}
          />
        }
      >
        <ResponsiveContainer width="100%" height={235}>
          <LineChart
            data={circularSweep}
            margin={{ top: 10, right: 14, bottom: 0, left: 0 }}
            accessibilityLayer
          >
            <CartesianGrid stroke={GRID_STROKE} vertical={false} />
            <XAxis
              dataKey="altitudeKm"
              type="number"
              domain={[altitudeLimit.min, altitudeLimit.max]}
              tickCount={5}
              allowDecimals={false}
              tick={AXIS_TICK}
              tickLine={false}
              tickMargin={8}
              axisLine={AXIS_LINE}
              tickFormatter={(value) => compactThousand(Number(value))}
            />
            <YAxis
              width={46}
              type="number"
              domain={speedDomain}
              tickCount={5}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              tickFormatter={(value) => formatFixed(Number(value), 2)}
            />
            <Tooltip
              {...TOOLTIP_PROPS}
              labelFormatter={(label) =>
                `Altitude: ${formatNumber(Number(label), 0)} km`
              }
              formatter={(value) => `${formatFixed(Number(value), 3)} km/s`}
            />
            <Line
              type="monotone"
              dataKey="speedKms"
              name="Circular speed"
              stroke="#63d2ee"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#e9f1fa", stroke: "#63d2ee", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceDot
              x={periapsisAltitudeKm}
              y={periapsisSpeedKms}
              r={5}
              fill="#e9f1fa"
              stroke="#63d2ee"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          Altitude above {body.name} (km) · speed (km/s)
        </p>
      </ChartCard>

      <ChartCard
        title="Gravitational force vs distance"
        description={`Gravitational force F = G·m₁·m₂/r² on the ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft as distance r from ${body.name}'s centre increases, from the surface to ${formatNumber(altitudeLimit.max, 0)} km altitude.`}
        note={`At periapsis distance ${formatNumber(periapsisRadiusKm, 1)} km the force is ${formatFixed(forceAtPeriapsisKn, 2)} kN. Changing spacecraft mass rescales the curve in direct proportion.`}
        table={
          <SampleTable
            caption={`Gravitational force on the ${formatNumber(params.spacecraftMassKg, 0)} kg spacecraft versus distance from ${body.name}'s centre.`}
            headers={["Distance from centre (km)", "Force (kN)"]}
            rows={forceTableRows}
          />
        }
      >
        <ResponsiveContainer width="100%" height={235}>
          <LineChart
            data={forceSweep}
            margin={{ top: 10, right: 14, bottom: 0, left: 0 }}
            accessibilityLayer
          >
            <CartesianGrid stroke={GRID_STROKE} vertical={false} />
            <XAxis
              dataKey="distanceKm"
              type="number"
              domain={[
                forceSweep[0].distanceKm,
                forceSweep[forceSweep.length - 1].distanceKm,
              ]}
              tickCount={5}
              tick={AXIS_TICK}
              tickLine={false}
              tickMargin={8}
              axisLine={AXIS_LINE}
              tickFormatter={(value) => formatNumber(Number(value), 0)}
            />
            <YAxis
              width={48}
              type="number"
              domain={forceDomain}
              tickCount={5}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              tickFormatter={(value) => formatFixed(Number(value), 1)}
            />
            <Tooltip
              {...TOOLTIP_PROPS}
              labelFormatter={(label) =>
                `Distance: ${formatNumber(Number(label), 0)} km from centre`
              }
              formatter={(value) => `${formatFixed(Number(value), 2)} kN`}
            />
            <Line
              type="monotone"
              dataKey="forceKn"
              name="Gravitational force"
              stroke="#dfb264"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#e9f1fa", stroke: "#dfb264", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceDot
              x={periapsisRadiusKm}
              y={forceAtPeriapsisKn}
              r={5}
              fill="#e9f1fa"
              stroke="#dfb264"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          Distance from {body.name}&apos;s centre (km) · force (kN)
        </p>
      </ChartCard>

      <ChartCard
        title="Orbital velocity through one orbit"
        description={`Instantaneous speed from Kepler propagation through one complete orbit around ${body.name}. Mean anomaly advances evenly with time from periapsis (0°/360°) to apoapsis (180°).`}
        note={`${profileShapeText} Periapsis ${formatFixed(periapsisSpeedKms, 3)} km/s at r_p = ${formatNumber(periapsisRadiusKm, 1)} km; apoapsis ${formatFixed(apoapsisSpeedKms, 3)} km/s at r_a = ${formatNumber(apoapsisRadiusKm, 1)} km.`}
        table={
          <SampleTable
            caption="Sampled speed and radius through one orbit for the current orbital parameters."
            headers={["Mean anomaly (°)", "Speed (km/s)", "Radius (km)"]}
            rows={profileTableRows}
          />
        }
      >
        <ResponsiveContainer width="100%" height={235}>
          <LineChart
            data={speedProfile}
            margin={{ top: 10, right: 14, bottom: 0, left: 0 }}
            accessibilityLayer
          >
            <CartesianGrid stroke={GRID_STROKE} vertical={false} />
            <XAxis
              dataKey="meanAnomalyDeg"
              type="number"
              domain={[0, 360]}
              ticks={[0, 90, 180, 270, 360]}
              tick={AXIS_TICK}
              tickLine={false}
              tickMargin={8}
              axisLine={AXIS_LINE}
              tickFormatter={(value) => `${Number(value)}°`}
            />
            <YAxis
              width={46}
              type="number"
              domain={profileDomain}
              tickCount={5}
              tick={AXIS_TICK}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              tickFormatter={(value) => formatFixed(Number(value), 2)}
            />
            <Tooltip
              {...TOOLTIP_PROPS}
              labelFormatter={(label) =>
                `Mean anomaly: ${formatNumber(Number(label), 0)}°`
              }
              formatter={(value, name) =>
                name === "Speed"
                  ? `${formatFixed(Number(value), 3)} km/s`
                  : formatFixed(Number(value), 2)
              }
            />
            <Line
              type="monotone"
              dataKey="speedKms"
              name="Speed"
              stroke="#8ce2f7"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#e9f1fa", stroke: "#8ce2f7", strokeWidth: 2 }}
              isAnimationActive={false}
            />
            <ReferenceDot
              x={0}
              y={periapsisSpeedKms}
              r={4.5}
              fill="#65d3a6"
              stroke="#04070d"
              strokeWidth={1.5}
            />
            <ReferenceDot
              x={180}
              y={apoapsisSpeedKms}
              r={4.5}
              fill="#dfb264"
              stroke="#04070d"
              strokeWidth={1.5}
            />
          </LineChart>
        </ResponsiveContainer>
        <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          Mean anomaly from periapsis (°) · speed (km/s)
        </p>
      </ChartCard>
    </div>
  );
}
