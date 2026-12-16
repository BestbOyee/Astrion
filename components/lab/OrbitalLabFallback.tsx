"use client";

import { useId, useMemo } from "react";
import { BODY_VISUALS } from "@/content/orbitalLab";
import { formatFixed, formatNumber } from "@/lib/format";
import { describeOrbitHeadline } from "@/lib/orbitalLab";
import {
  getCentralBody,
  metresToKilometres,
  orbitPlanePointsM,
  type BoundOrbit,
  type KeplerState,
  type TransferPlan,
} from "@/modules/orbital-mechanics";
import type { OrbitViewSettings } from "./viewTypes";

interface OrbitalLabFallbackProps {
  orbit: BoundOrbit;
  telemetry: KeplerState;
  settings: OrbitViewSettings;
  maneuverPlan?: TransferPlan | null;
}

function pointsToPath(
  points: readonly { xM: number; yM: number }[],
  radiusUnits: number,
): string {
  return points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${(point.xM / radiusUnits).toFixed(4)} ${(
          -point.yM / radiusUnits
        ).toFixed(4)}`,
    )
    .join(" ");
}

/**
 * 2D SVG view of the same orbit and propagated spacecraft state used by the
 * 3D scene. It is a schematic fallback for browsers without WebGL 2: orbit
 * distances are drawn to scale relative to the body radius, while the
 * spacecraft and markers are enlarged for visibility.
 */
export function OrbitalLabFallback({
  orbit,
  telemetry,
  settings,
  maneuverPlan = null,
}: OrbitalLabFallbackProps) {
  const rawId = useId();
  const gradientId = `lab-body-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const body = getCentralBody(orbit.bodyId);
  const visual = BODY_VISUALS[orbit.bodyId];
  const radiusUnits = orbit.bodyMeanRadiusM;

  const path = useMemo(
    () => pointsToPath(orbitPlanePointsM(orbit, 220), radiusUnits),
    [orbit, radiusUnits],
  );
  const plannedPaths = useMemo(
    () =>
      maneuverPlan
        ? maneuverPlan.paths.map((planned) => ({
            id: planned.id,
            role: planned.role,
            d: pointsToPath(orbitPlanePointsM(planned.orbit, 220), radiusUnits),
            apoapsisRadiusM: planned.orbit.apoapsisRadiusM,
          }))
        : [],
    [maneuverPlan, radiusUnits],
  );

  const apoapsisUnits = orbit.apoapsisRadiusM / radiusUnits;
  const largestApoapsisUnits = plannedPaths.reduce(
    (largest, planned) =>
      Math.max(largest, planned.apoapsisRadiusM / radiusUnits),
    apoapsisUnits,
  );
  const halfSpan = Math.max(1.25, largestApoapsisUnits * 1.16);
  const periapsisUnits = orbit.periapsisRadiusM / radiusUnits;
  const spacecraftX = telemetry.positionM.xM / radiusUnits;
  const spacecraftY = -telemetry.positionM.yM / radiusUnits;
  const markerRadius = halfSpan * 0.018;
  const spacecraftRadius = halfSpan * 0.025;
  const fontSize = halfSpan * 0.064;
  const isEllipse = orbit.classification === "elliptical";

  const label = [
    `2D orbital schematic around ${body.name}: ${describeOrbitHeadline(orbit)}.`,
    isEllipse
      ? `Periapsis altitude ${formatNumber(metresToKilometres(orbit.periapsisAltitudeM), 0)} kilometres; apoapsis altitude ${formatNumber(metresToKilometres(orbit.apoapsisAltitudeM), 0)} kilometres.`
      : `Circular orbit at ${formatNumber(metresToKilometres(orbit.periapsisAltitudeM), 0)} kilometres altitude.`,
    `Current spacecraft radius ${formatNumber(metresToKilometres(telemetry.radiusM), 0)} kilometres and speed ${formatFixed(telemetry.speedMps / 1000, 3)} kilometres per second. Exact values are in the results panel.`,
    maneuverPlan
      ? `A planned ${maneuverPlan.kind === "hohmann" ? "Hohmann" : "bi-elliptic"} transfer and its circular target orbit are overlaid as dashed paths.`
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      viewBox={`${-halfSpan} ${-halfSpan} ${2 * halfSpan} ${2 * halfSpan}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
      className="h-full w-full"
    >
      <defs>
        <radialGradient id={gradientId} cx="38%" cy="32%" r="78%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="36%" stopColor={visual.color} stopOpacity="1" />
          <stop offset="100%" stopColor="#020509" stopOpacity="0.72" />
        </radialGradient>
      </defs>

      {/* Central body glow and sphere: one scene unit equals the mean radius. */}
      <circle r={1.08} fill={visual.glowColor} opacity={0.12} />
      <circle r={1} fill={`url(#${gradientId})`} />

      {plannedPaths.map((planned) => (
        <path
          key={planned.id}
          d={planned.d}
          fill="none"
          stroke={planned.role === "target" ? "#65d3a6" : "#dfb264"}
          strokeWidth={1.8}
          strokeDasharray="7 5"
          strokeLinejoin="round"
          opacity={0.9}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {settings.showTrajectory ? (
        <path
          d={`${path} Z`}
          fill="none"
          stroke="#7fe0f7"
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ) : null}

      {isEllipse && settings.showApsides ? (
        <g>
          <circle
            cx={periapsisUnits}
            cy={0}
            r={markerRadius}
            fill="#65d3a6"
            stroke="#04070d"
            strokeWidth={halfSpan * 0.003}
          />
          <text
            x={periapsisUnits + markerRadius * 1.8}
            y={-markerRadius * 1.5}
            textAnchor="start"
            fill="#a8b8cb"
            fontSize={fontSize}
            fontFamily="var(--font-geist-mono), monospace"
          >
            Periapsis
          </text>
          <circle
            cx={-apoapsisUnits}
            cy={0}
            r={markerRadius}
            fill="#dfb264"
            stroke="#04070d"
            strokeWidth={halfSpan * 0.003}
          />
          <text
            x={-apoapsisUnits - markerRadius * 1.8}
            y={-markerRadius * 1.5}
            textAnchor="end"
            fill="#a8b8cb"
            fontSize={fontSize}
            fontFamily="var(--font-geist-mono), monospace"
          >
            Apoapsis
          </text>
        </g>
      ) : null}

      {settings.showRadius ? (
        <line
          x1={0}
          y1={0}
          x2={spacecraftX}
          y2={spacecraftY}
          stroke="#8fb8d8"
          strokeWidth={1.4}
          strokeDasharray="4 4"
          opacity={0.8}
          vectorEffect="non-scaling-stroke"
        />
      ) : null}

      {/* Spacecraft position: a HUD-style marker stays visible on top of the body. */}
      <g>
        <circle
          cx={spacecraftX}
          cy={spacecraftY}
          r={spacecraftRadius * 1.9}
          fill="none"
          stroke="#63d2ee"
          strokeOpacity={0.45}
          strokeWidth={1.2}
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={spacecraftX}
          cy={spacecraftY}
          r={spacecraftRadius}
          fill="#e9f1fa"
          stroke="#63d2ee"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </g>
    </svg>
  );
}
