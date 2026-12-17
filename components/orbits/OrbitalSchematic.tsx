import { useId, useMemo } from "react";
import {
  orbitPathPoints,
  type CircularOrbit,
  type Vec3Kilometers,
} from "@/modules/orbits";
import { projectOrbitPosition } from "@/lib/orbitalProjection";
import { cn } from "@/lib/cn";

import { DESIGN_TOKENS } from "@/lib/designTokens";
/**
 * Presentational 2D orbit schematic shared by the homepage preview and the
 * Explore fallback. The satellite position is supplied by the caller from the
 * orbital model; this component only projects and draws it.
 *
 * Orbit spacing is enlarged for clarity (the orbit is not to scale with Earth).
 */
const VIEW_WIDTH = 540;
const VIEW_HEIGHT = 460;
const CENTER_X = VIEW_WIDTH / 2;
const CENTER_Y = VIEW_HEIGHT / 2;
const EARTH_RADIUS_PX = 156;
const ORBIT_RADIUS_PX = 208;

const TICK_FRACTIONS = [0, 0.25, 0.5, 0.75] as const;

export interface SchematicSatellite {
  id: string;
  name: string;
  orbit: CircularOrbit;
  positionKm: Vec3Kilometers;
  color: string;
  selected?: boolean;
}

interface OrbitalSchematicProps {
  orbit: CircularOrbit;
  positionKm: Vec3Kilometers;
  title: string;
  selected?: boolean;
  /** Accent colour for the primary orbit and marker. */
  color?: string;
  /** Extra satellites drawn in the same schematic frame. */
  satellites?: readonly SchematicSatellite[];
  className?: string;
}

function formatPoint(x: number, y: number): string {
  return `${(CENTER_X + x).toFixed(2)},${(CENTER_Y + y).toFixed(2)}`;
}

function buildOrbitPolygon(orbit: CircularOrbit): string {
  const path = orbitPathPoints(orbit, 160);
  return path
    .slice(0, -1)
    .map((point) => {
      const projected = projectOrbitPosition(point, ORBIT_RADIUS_PX);
      return formatPoint(projected.x, projected.y);
    })
    .join(" ");
}

export function OrbitalSchematic({
  orbit,
  positionKm,
  title,
  selected = false,
  color,
  satellites,
  className,
}: OrbitalSchematicProps) {
  const markerColor = color ?? DESIGN_TOKENS.accentStrong;
  const orbitColor = color ?? DESIGN_TOKENS.accent;
  const companions = satellites ?? [];
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  const { orbitPolygon, ticks } = useMemo(() => {
    const path = orbitPathPoints(orbit, 160);
    const closedPath = path.slice(0, -1);
    return {
      orbitPolygon: closedPath
        .map((point) => {
          const projected = projectOrbitPosition(point, ORBIT_RADIUS_PX);
          return formatPoint(projected.x, projected.y);
        })
        .join(" "),
      ticks: TICK_FRACTIONS.map((fraction) => {
        const point = closedPath[Math.round(fraction * closedPath.length) % closedPath.length];
        const projected = projectOrbitPosition(point, ORBIT_RADIUS_PX);
        return {
          x: CENTER_X + projected.x,
          y: CENTER_Y + projected.y,
        };
      }),
    };
  }, [orbit]);

  const marker = projectOrbitPosition(positionKm, ORBIT_RADIUS_PX);
  const markerX = CENTER_X + marker.x;
  const markerY = CENTER_Y + marker.y;

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      className={cn("block w-full", className)}
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <defs>
        <radialGradient id={`${uid}-globe`} cx="34%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#3b84b8" />
          <stop offset="40%" stopColor="#17466f" />
          <stop offset="76%" stopColor="#0a223b" />
          <stop offset="100%" stopColor="#050f1c" />
        </radialGradient>
        <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="58%" stopColor="#2b8ac4" stopOpacity="0" />
          <stop offset="82%" stopColor="#3898d4" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#3898d4" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-marker`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={DESIGN_TOKENS.accentStrong} stopOpacity="0.34" />
          <stop offset="100%" stopColor={DESIGN_TOKENS.accent} stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}-clip`}>
          <circle cx={CENTER_X} cy={CENTER_Y} r={EARTH_RADIUS_PX} />
        </clipPath>
      </defs>

      {/* Faint instrument ring around the orbit. */}
      <circle
        cx={CENTER_X}
        cy={CENTER_Y}
        r={ORBIT_RADIUS_PX + 22}
        fill="none"
        stroke="#8ab9df"
        strokeOpacity="0.1"
        strokeWidth="1"
        strokeDasharray="2 9"
      />

      {/* Atmospheric halo. */}
      <circle
        cx={CENTER_X}
        cy={CENTER_Y}
        r={EARTH_RADIUS_PX + 44}
        fill={`url(#${uid}-halo)`}
      />

      {/* Stylised Earth disc with a clipped graticule. */}
      <circle
        cx={CENTER_X}
        cy={CENTER_Y}
        r={EARTH_RADIUS_PX}
        fill={`url(#${uid}-globe)`}
        stroke="#8ed8f7"
        strokeOpacity="0.34"
        strokeWidth="1"
      />
      <g
        clipPath={`url(#${uid}-clip)`}
        fill="none"
        stroke="#9adcf7"
        strokeOpacity="0.13"
        strokeWidth="1"
      >
        <line
          x1={CENTER_X - EARTH_RADIUS_PX}
          y1={CENTER_Y}
          x2={CENTER_X + EARTH_RADIUS_PX}
          y2={CENTER_Y}
        />
        <ellipse cx={CENTER_X} cy={CENTER_Y} rx={EARTH_RADIUS_PX} ry={54} />
        <ellipse cx={CENTER_X} cy={CENTER_Y - 84} rx={118} ry={26} />
        <ellipse cx={CENTER_X} cy={CENTER_Y + 84} rx={118} ry={26} />
        <ellipse cx={CENTER_X} cy={CENTER_Y} rx={74} ry={EARTH_RADIUS_PX} />
        <ellipse cx={CENTER_X} cy={CENTER_Y} rx={134} ry={EARTH_RADIUS_PX} />
      </g>

      {/* Extra satellites, when the schematic shows several objects. */}
      {companions.map((satellite) => (
        <polygon
          key={`${satellite.id}-orbit`}
          points={buildOrbitPolygon(satellite.orbit)}
          fill="none"
          stroke={satellite.color}
          strokeOpacity={satellite.selected ? 0.85 : 0.5}
          strokeWidth={satellite.selected ? 1.8 : 1.2}
          strokeLinejoin="round"
        />
      ))}

      {/* Orbital path from sampled inertial positions. */}
      <polygon
        points={orbitPolygon}
        fill="none"
        stroke={orbitColor}
        strokeOpacity={selected ? 0.95 : 0.72}
        strokeWidth={selected ? 1.8 : 1.4}
        strokeLinejoin="round"
      />

      {/* Quiet reference ticks along the orbit. */}
      {ticks.map((tick, index) => (
        <circle
          key={index}
          cx={tick.x}
          cy={tick.y}
          r="1.6"
          fill={markerColor}
          fillOpacity="0.55"
        />
      ))}

      {/* Companion satellite markers. */}
      {companions.map((satellite) => {
        const projected = projectOrbitPosition(
          satellite.positionKm,
          ORBIT_RADIUS_PX,
        );
        const x = CENTER_X + projected.x;
        const y = CENTER_Y + projected.y;
        return (
          <g
            key={`${satellite.id}-marker`}
            transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}
          >
            {satellite.selected ? (
              <circle
                r="25"
                fill="none"
                stroke={satellite.color}
                strokeOpacity="0.82"
                strokeWidth="1.2"
              />
            ) : null}
            <circle r="20" fill={satellite.color} fillOpacity="0.14" />
            <circle
              r="11.5"
              fill="#06121f"
              fillOpacity="0.8"
              stroke={satellite.color}
              strokeOpacity="0.75"
              strokeWidth="1"
            />
            <circle r="4.2" fill={satellite.color} />
          </g>
        );
      })}

      {/* Primary satellite marker. */}
      <g transform={`translate(${markerX.toFixed(2)} ${markerY.toFixed(2)})`}>
        {selected ? (
          <circle
            r="25"
            fill="none"
            stroke={markerColor}
            strokeOpacity="0.78"
            strokeWidth="1.2"
          />
        ) : null}
        <circle r="20" fill={`url(#${uid}-marker)`} />
        <circle
          r="11.5"
          fill="#06121f"
          fillOpacity="0.75"
          stroke={orbitColor}
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        <circle r="4.2" fill="#d9f7ff" />
        <path
          d="M-17 0h-5M17 0h5M0-17v-5M0 17v5"
          stroke={markerColor}
          strokeOpacity="0.55"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}
