"use client";

import { useMemo, type ReactNode } from "react";
import {
  CartesianGrid,
  Label,
  Line,
  LineChart,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "@/components/experiment/ChartCard";
import { ChevronDownIcon } from "@/components/ui/Icons";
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

import { DESIGN_TOKENS } from "@/lib/designTokens";
const AXIS_FONT = "var(--font-geist-mono), ui-monospace, monospace";
const AXIS_TICK = { fill: DESIGN_TOKENS.textMuted, fontSize: 11, fontFamily: AXIS_FONT } as const;
const AXIS_LABEL = { fill: DESIGN_TOKENS.textMuted, fontSize: 11, fontFamily: AXIS_FONT } as const;
const AXIS_LINE = { stroke: DESIGN_TOKENS.borderStrong } as const;
const GRID_STROKE = DESIGN_TOKENS.border;
const TOOLTIP_PROPS = {
  cursor: { stroke: DESIGN_TOKENS.borderStrong, strokeDasharray: "3 3" },
  contentStyle: {
    backgroundColor: DESIGN_TOKENS.panel,
    border: `1px solid ${DESIGN_TOKENS.borderStrong}`,
    borderRadius: 8,
    fontSize: 12,
    color: DESIGN_TOKENS.text,
  },
  labelStyle: { color: DESIGN_TOKENS.textMuted, fontSize: 11 },
  itemStyle: { color: DESIGN_TOKENS.text, fontSize: 12 },
} as const;

function paddedDomain(values: readonly number[]): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min;
  const pad =
    span > 0 ? span * 0.08 : Math.max(Math.abs(max) * 0.02, 0.5);
  return [Math.max(0, min - pad), max + pad];
}

function compactAltitude(value: number): string {
  if (value >= 1000) {
    return `${Number((value / 1000).toFixed(1))}k`;
  }
  return String(Math.round(value));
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

function ChartLegend({
  color,
  children,
}: {
  color: string;
  children: ReactNode;
}) {
  return (
    <p className="mb-2 flex items-center gap-2 text-[11px] leading-5 text-dim">
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 shrink-0 rounded-full border-2 bg-frost"
        style={{ borderColor: color }}
      />
      {children}
    </p>
  );
}

function AxisLabel({
  value,
  axis,
}: {
  value: string;
  axis: "x" | "y";
}) {
  if (axis === "x") {
    return (
      <Label
        value={value}
        position="insideBottom"
        offset={-2}
        style={AXIS_LABEL}
      />
    );
  }
  return (
    <Label
      value={value}
      angle={-90}
      position="insideLeft"
      offset={4}
      style={{ ...AXIS_LABEL, textAnchor: "middle" }}
    />
  );
}

export interface LabChartsProps {
  orbit: BoundOrbit;
  params: LabParams;
}

/**
 * Calculated graphs. Two primary graphs stay visible: the current orbit's
 * speed profile and the circular period-altitude relation. Two secondary
 * comparison graphs sit behind a nested disclosure so the panel stays focused.
 * All series come from the same engine, and each card has a sample table.
 */
export function LabCharts({ orbit, params }: LabChartsProps) {
  const body = getCentralBody(orbit.bodyId);
  const altitudeLimit = LAB_ALTITUDE_LIMITS[orbit.bodyId];
  const altitudeTicks = useMemo(() => {
    const span = altitudeLimit.max - altitudeLimit.min;
    return [
      altitudeLimit.min,
      altitudeLimit.min + span / 3,
      altitudeLimit.min + (2 * span) / 3,
      altitudeLimit.max,
    ];
  }, [altitudeLimit]);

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
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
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
          <ChartLegend color={DESIGN_TOKENS.accentStrong}>
            Current orbit speed; green dot = periapsis, gold dot = apoapsis
          </ChartLegend>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart
              data={speedProfile}
              margin={{ top: 10, right: 14, bottom: 8, left: 4 }}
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
                height={48}
                tickFormatter={(value) => `${Number(value)}°`}
              >
                <AxisLabel axis="x" value="Mean anomaly from periapsis (°)" />
              </XAxis>
              <YAxis
                width={62}
                type="number"
                domain={profileDomain}
                tickCount={5}
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
                tickMargin={6}
                tickFormatter={(value) => formatFixed(Number(value), 2)}
              >
                <AxisLabel axis="y" value="Speed (km/s)" />
              </YAxis>
              <Tooltip
                {...TOOLTIP_PROPS}
                labelFormatter={(label) =>
                  `Mean anomaly: ${formatNumber(Number(label), 0)}°`
                }
                formatter={(value, name) =>
                  name === "Speed"
                    ? [`${formatFixed(Number(value), 3)} km/s`, "Speed"]
                    : [formatFixed(Number(value), 2), String(name)]
                }
              />
              <Line
                type="monotone"
                dataKey="speedKms"
                name="Speed"
                stroke={DESIGN_TOKENS.accentStrong}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: DESIGN_TOKENS.text, stroke: DESIGN_TOKENS.accentStrong, strokeWidth: 2 }}
                isAnimationActive={false}
              />
              <ReferenceDot
                x={0}
                y={periapsisSpeedKms}
                r={4.5}
                fill={DESIGN_TOKENS.success}
                stroke={DESIGN_TOKENS.background}
                strokeWidth={1.5}
              />
              <ReferenceDot
                x={180}
                y={apoapsisSpeedKms}
                r={4.5}
                fill={DESIGN_TOKENS.warning}
                stroke={DESIGN_TOKENS.background}
                strokeWidth={1.5}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Orbital period vs altitude"
          description={`Circular orbital period T = 2π√(r³/μ) around ${body.name} at each altitude. Radius is r = R + h with R = ${formatNumber(metresToKilometres(body.meanRadiusM), 1)} km.`}
          note={`Circular period at ${formatNumber(periapsisAltitudeKm, 0)} km: ${formatFixed(circularPeriodMinutes, 1)} min. Your current orbit takes ${formatFixed(periodMinutes, 1)} min (e = ${formatFixed(orbit.eccentricity, 3)})${isCircular ? "." : "; an ellipse with the same periapsis has a larger semi-major axis and a longer period."}`}
          table={
            <SampleTable
              caption={`Circular orbital period versus altitude above ${body.name}.`}
              headers={["Altitude (km)", "Period (min)"]}
              rows={periodTableRows}
            />
          }
        >
          <ChartLegend color={DESIGN_TOKENS.accent}>
            Circular reference curve; dot = circular orbit at your periapsis altitude
          </ChartLegend>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart
              data={circularSweep}
              margin={{ top: 10, right: 14, bottom: 8, left: 4 }}
              accessibilityLayer
            >
              <CartesianGrid stroke={GRID_STROKE} vertical={false} />
              <XAxis
                dataKey="altitudeKm"
                type="number"
                domain={[altitudeLimit.min, altitudeLimit.max]}
                ticks={altitudeTicks}
                tick={AXIS_TICK}
                tickLine={false}
                tickMargin={8}
                axisLine={AXIS_LINE}
                height={48}
                tickFormatter={(value) => compactAltitude(Number(value))}
              >
                <AxisLabel axis="x" value={`Altitude above ${body.name} (km)`} />
              </XAxis>
              <YAxis
                width={62}
                type="number"
                domain={periodDomain}
                tickCount={5}
                tick={AXIS_TICK}
                tickLine={false}
                axisLine={false}
                tickMargin={6}
                tickFormatter={(value) => formatFixed(Number(value), 0)}
              >
                <AxisLabel axis="y" value="Period (min)" />
              </YAxis>
              <Tooltip
                {...TOOLTIP_PROPS}
                labelFormatter={(label) =>
                  `Altitude: ${formatNumber(Number(label), 0)} km`
                }
                formatter={(value) => [
                  `${formatFixed(Number(value), 1)} min`,
                  "Circular period",
                ]}
              />
              <Line
                type="monotone"
                dataKey="periodMinutes"
                name="Circular period"
                stroke={DESIGN_TOKENS.accent}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: DESIGN_TOKENS.text, stroke: DESIGN_TOKENS.accent, strokeWidth: 2 }}
                isAnimationActive={false}
              />
              <ReferenceDot
                x={periapsisAltitudeKm}
                y={circularPeriodMinutes}
                r={5}
                fill={DESIGN_TOKENS.text}
                stroke={DESIGN_TOKENS.accent}
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <details className="surface-inset">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-xs font-medium text-mist transition-colors hover:bg-white/[0.025] hover:text-frost sm:px-5">
          <span>
            More graphs
            <span className="ml-2 font-normal text-dim">
              circular speed and gravitational force
            </span>
          </span>
          <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
        </summary>
        <div className="grid grid-cols-1 gap-5 border-t border-line/60 p-4 sm:p-5 xl:grid-cols-2">
          <ChartCard
            title="Circular velocity vs altitude"
            description={`Circular orbital speed v = √(μ/r) around ${body.name} at each altitude. The ring marks your current periapsis speed at ${formatNumber(periapsisAltitudeKm, 0)} km.`}
            note={`At ${formatNumber(periapsisAltitudeKm, 0)} km: circular speed ${formatFixed(circularSpeedKms, 3)} km/s; your periapsis speed ${formatFixed(periapsisSpeedKms, 3)} km/s.${isCircular ? " They are equal for a circular orbit." : " The ring sits above the circular-speed curve because this ellipse has more energy at periapsis."}`}
            table={
              <SampleTable
                caption={`Circular orbital speed versus altitude above ${body.name}.`}
                headers={["Altitude (km)", "Circular speed (km/s)"]}
                rows={speedTableRows}
              />
            }
          >
            <ChartLegend color={DESIGN_TOKENS.accent}>
              Circular reference curve; dot = your periapsis speed
            </ChartLegend>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart
                data={circularSweep}
                margin={{ top: 10, right: 14, bottom: 8, left: 4 }}
                accessibilityLayer
              >
                <CartesianGrid stroke={GRID_STROKE} vertical={false} />
                <XAxis
                  dataKey="altitudeKm"
                  type="number"
                  domain={[altitudeLimit.min, altitudeLimit.max]}
                  ticks={altitudeTicks}
                  tick={AXIS_TICK}
                  tickLine={false}
                  tickMargin={8}
                  axisLine={AXIS_LINE}
                  height={48}
                  tickFormatter={(value) => compactAltitude(Number(value))}
                >
                  <AxisLabel axis="x" value={`Altitude above ${body.name} (km)`} />
                </XAxis>
                <YAxis
                  width={62}
                  type="number"
                  domain={speedDomain}
                  tickCount={5}
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={6}
                  tickFormatter={(value) => formatFixed(Number(value), 2)}
                >
                  <AxisLabel axis="y" value="Circular speed (km/s)" />
                </YAxis>
                <Tooltip
                  {...TOOLTIP_PROPS}
                  labelFormatter={(label) =>
                    `Altitude: ${formatNumber(Number(label), 0)} km`
                  }
                  formatter={(value) => [
                    `${formatFixed(Number(value), 3)} km/s`,
                    "Circular speed",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="speedKms"
                  name="Circular speed"
                  stroke={DESIGN_TOKENS.accent}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: DESIGN_TOKENS.text, stroke: DESIGN_TOKENS.accent, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                <ReferenceDot
                  x={periapsisAltitudeKm}
                  y={periapsisSpeedKms}
                  r={5}
                  fill={DESIGN_TOKENS.text}
                  stroke={DESIGN_TOKENS.accent}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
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
            <ChartLegend color={DESIGN_TOKENS.warning}>
              Inverse-square gravity curve; dot = force at periapsis
            </ChartLegend>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart
                data={forceSweep}
                margin={{ top: 10, right: 14, bottom: 8, left: 4 }}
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
                  tickCount={4}
                  tick={AXIS_TICK}
                  tickLine={false}
                  tickMargin={8}
                  axisLine={AXIS_LINE}
                  height={48}
                  tickFormatter={(value) => formatNumber(Number(value), 0)}
                >
                  <AxisLabel
                    axis="x"
                    value={`Distance from ${body.name}'s centre (km)`}
                  />
                </XAxis>
                <YAxis
                  width={64}
                  type="number"
                  domain={forceDomain}
                  tickCount={5}
                  tick={AXIS_TICK}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={6}
                  tickFormatter={(value) => formatFixed(Number(value), 1)}
                >
                  <AxisLabel axis="y" value="Gravitational force (kN)" />
                </YAxis>
                <Tooltip
                  {...TOOLTIP_PROPS}
                  labelFormatter={(label) =>
                    `Distance: ${formatNumber(Number(label), 0)} km from centre`
                  }
                  formatter={(value) => [
                    `${formatFixed(Number(value), 2)} kN`,
                    "Gravitational force",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="forceKn"
                  name="Gravitational force"
                  stroke={DESIGN_TOKENS.warning}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, fill: DESIGN_TOKENS.text, stroke: DESIGN_TOKENS.warning, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                <ReferenceDot
                  x={periapsisRadiusKm}
                  y={forceAtPeriapsisKn}
                  r={5}
                  fill={DESIGN_TOKENS.text}
                  stroke={DESIGN_TOKENS.warning}
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </details>
    </div>
  );
}
