"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AltitudeSweepPoint,
  GroundTrackPoint,
} from "@/modules/orbits";
import {
  formatFixed,
  formatLatitude,
  formatLongitude,
  formatNumber,
} from "@/lib/format";
import { ChartCard } from "./ChartCard";

import { DESIGN_TOKENS } from "@/lib/designTokens";
const AXIS_FONT = "var(--font-geist-mono), ui-monospace, monospace";
const AXIS_TICK = { fill: DESIGN_TOKENS.textMuted, fontSize: 11, fontFamily: AXIS_FONT } as const;
const AXIS_LINE = { stroke: DESIGN_TOKENS.borderStrong } as const;
const GRID_STROKE = DESIGN_TOKENS.border;
const TOOLTIP_PROPS = {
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

function formatAltitudeTick(value: number): string {
  return value >= 1000 ? `${Math.round(value / 1000)}k` : String(Math.round(value));
}

function SampleTable({
  caption,
  headers,
  rows,
}: {
  caption: string;
  headers: readonly [string, string] | readonly [string, string, string];
  rows: readonly (readonly [string, string] | readonly [string, string, string])[];
}) {
  return (
    <table className="w-full border-collapse text-left font-mono text-[11px]">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-line/70 text-dim">
          {headers.map((header) => (
            <th key={header} scope="col" className="py-2 pr-4 font-medium last:pr-0">
              {header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-line/50">
        {rows.map((row) => (
          <tr key={row.join("|")} className="text-mist">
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

interface AltitudeSweepChartProps {
  kind: "period" | "speed";
  data: AltitudeSweepPoint[];
  currentAltitudeKm: number;
  currentPeriodMinutes: number;
  currentSpeedKmPerSecond: number;
}

/**
 * Recharts line chart for how period or speed changes with altitude. The
 * curve comes from `altitudeSweep` in the science module; this component only
 * plots it and adds a marker at the current lab altitude.
 */
export function AltitudeSweepChart({
  kind,
  data,
  currentAltitudeKm,
  currentPeriodMinutes,
  currentSpeedKmPerSecond,
}: AltitudeSweepChartProps) {
  const isPeriod = kind === "period";
  const title = isPeriod ? "Period vs altitude" : "Speed vs altitude";
  const description = isPeriod
    ? "Time for one circular orbit across the lab's altitude range. The highlighted marker sits at your current altitude. Inclination does not change period in this model."
    : "Circular orbital speed across the same altitude range. Higher orbits are slower. Inclination does not change speed in this model.";
  const valueLabel = isPeriod ? "Period" : "Speed";
  const dataKey = isPeriod ? "periodMinutes" : "speedKmPerSecond";
  const currentValue = isPeriod
    ? currentPeriodMinutes
    : currentSpeedKmPerSecond;
  const formatValue = (value: number) =>
    isPeriod ? `${formatNumber(value, 1)} min` : `${formatFixed(value, 2)} km/s`;

  const minAltitude = data[0]?.altitudeKm ?? 0;
  const maxAltitude = data[data.length - 1]?.altitudeKm ?? 0;
  const tableRows = data
    .filter(
      (_point, index) => index % 10 === 0 || index === data.length - 1,
    )
    .map(
      (point) =>
        [
          `${Math.round(point.altitudeKm).toLocaleString("en-US")}`,
          formatValue(point[dataKey]),
        ] as const,
    );

  return (
    <ChartCard
      title={title}
      description={description}
      note={`Marker: ${Math.round(currentAltitudeKm).toLocaleString("en-US")} km → ${formatValue(currentValue)}.`}
      table={
        <SampleTable
          caption={`${title} sample values from the plotted curve.`}
          headers={["Altitude (km)", isPeriod ? "Period (min)" : "Speed (km/s)"]}
          rows={tableRows}
        />
      }
    >
      <ResponsiveContainer width="100%" height={240}>
        <LineChart
          data={data}
          margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
          accessibilityLayer
        >
          <CartesianGrid stroke={GRID_STROKE} vertical={false} />
          <XAxis
            dataKey="altitudeKm"
            type="number"
            domain={[minAltitude, maxAltitude]}
            tickCount={5}
            allowDecimals={false}
            tick={AXIS_TICK}
            tickLine={false}
            tickMargin={8}
            axisLine={AXIS_LINE}
            tickFormatter={(value) => formatAltitudeTick(Number(value))}
          />
          <YAxis
            width={46}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickMargin={6}
            domain={["auto", "auto"]}
            tickFormatter={(value) =>
              formatFixed(Number(value), isPeriod ? 0 : 1)
            }
          />
          <Tooltip
            {...TOOLTIP_PROPS}
            labelFormatter={(label) =>
              `Altitude: ${Math.round(Number(label)).toLocaleString("en-US")} km`
            }
            formatter={(value) => formatValue(Number(value))}
          />
          <Line
            type="monotone"
            dataKey={dataKey}
            name={valueLabel}
            stroke={DESIGN_TOKENS.accent}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: DESIGN_TOKENS.text, stroke: DESIGN_TOKENS.accent, strokeWidth: 2 }}
            isAnimationActive={false}
          />
          <ReferenceDot
            x={currentAltitudeKm}
            y={currentValue}
            r={5}
            fill={DESIGN_TOKENS.text}
            stroke={DESIGN_TOKENS.accent}
            strokeWidth={2}
            ifOverflow="extendDomain"
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="mt-1 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
        Altitude (km)
      </p>
    </ChartCard>
  );
}

interface LatitudeProfileChartProps {
  points: GroundTrackPoint[];
  periodMinutes: number;
  peakLatitudeDeg: number;
}

/**
 * Recharts line chart for sub-satellite latitude during one orbit. It starts
 * at the ascending node and uses the same `groundTrackSamples` model output.
 */
export function LatitudeProfileChart({
  points,
  periodMinutes,
  peakLatitudeDeg,
}: LatitudeProfileChartProps) {
  const tableRows = points
    .filter(
      (_point, index) =>
        index % 15 === 0 || index === points.length - 1,
    )
    .map(
      (point) =>
        [
          formatFixed(point.elapsedMinutes, 1),
          formatLatitude(point.latitudeDeg),
          formatLongitude(point.longitudeDeg),
        ] as const,
    );

  return (
    <ChartCard
      title="Latitude through one orbit"
      description="Sub-satellite latitude for one full orbit from the current inputs. For inclination i, the peak latitude magnitude is i for 0°–90° and 180° − i for 90°–180°."
      note={`Current orbit: peak latitude ${formatFixed(peakLatitudeDeg, 1)}° · period ${formatNumber(periodMinutes, 1)} min.`}
      table={
        <SampleTable
          caption="Latitude and longitude samples through one orbit."
          headers={["Time (min)", "Latitude", "Longitude"]}
          rows={tableRows}
        />
      }
    >
      <ResponsiveContainer width="100%" height={230}>
        <LineChart
          data={points}
          margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
          accessibilityLayer
        >
          <CartesianGrid stroke={GRID_STROKE} vertical={false} />
          <XAxis
            dataKey="elapsedMinutes"
            type="number"
            domain={[0, periodMinutes]}
            tickCount={5}
            allowDecimals={false}
            tick={AXIS_TICK}
            tickLine={false}
            tickMargin={8}
            axisLine={AXIS_LINE}
            tickFormatter={(value) => formatFixed(Number(value), 0)}
          />
          <YAxis
            width={40}
            domain={[-90, 90]}
            ticks={[-90, -45, 0, 45, 90]}
            tick={AXIS_TICK}
            tickLine={false}
            axisLine={false}
            tickMargin={6}
            tickFormatter={(value) => `${Number(value)}°`}
          />
          <Tooltip
            {...TOOLTIP_PROPS}
            labelFormatter={(label) =>
              `Time: ${formatFixed(Number(label), 1)} min`
            }
            formatter={(value) => `${formatFixed(Number(value), 1)}°`}
          />
          <ReferenceLine y={0} stroke={DESIGN_TOKENS.borderStrong} strokeDasharray="3 3" />
          <Line
            type="monotone"
            dataKey="latitudeDeg"
            name="Latitude"
            stroke={DESIGN_TOKENS.accent}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: DESIGN_TOKENS.text, stroke: DESIGN_TOKENS.accent, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
      <p className="mt-1 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
        Time into orbit (min)
      </p>
    </ChartCard>
  );
}
