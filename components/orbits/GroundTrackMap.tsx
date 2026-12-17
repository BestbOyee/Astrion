import type { MultiOrbitGroundTrackPoint } from "@/modules/orbits";
import { cn } from "@/lib/cn";

import { DESIGN_TOKENS } from "@/lib/designTokens";
export interface GroundTrackOverlay {
  id: string;
  label: string;
  /** Any CSS color string; also used for the start and end markers. */
  color: string;
  points: readonly MultiOrbitGroundTrackPoint[];
}

interface GroundTrackMapProps {
  tracks: readonly GroundTrackOverlay[];
  /** Accessible description of the map and the tracks shown on it. */
  title: string;
  className?: string;
}

const VIEW_WIDTH = 780;
const VIEW_HEIGHT = 420;
// Leave room on the left and below the 2:1 map for axis labels at 14 units.
const MAP_X = 48;
const MAP_Y = 14;
const MAP_WIDTH = 720;
const MAP_HEIGHT = 360;

const LATITUDE_LINES = [-60, -30, 0, 30, 60] as const;
const LONGITUDE_LINES = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150] as const;

function project(latitudeDeg: number, longitudeDeg: number) {
  return {
    x: MAP_X + ((longitudeDeg + 180) / 360) * MAP_WIDTH,
    y: MAP_Y + ((90 - latitudeDeg) / 180) * MAP_HEIGHT,
  };
}

interface TrackSegment {
  d: string;
  orbitIndex: number;
}

/**
 * Split one track into drawable segments. A new segment starts when the orbit
 * number changes or the track crosses the antimeridian, so no line is drawn
 * across the whole map.
 */
function buildSegments(
  points: readonly MultiOrbitGroundTrackPoint[],
): TrackSegment[] {
  const segments: TrackSegment[] = [];
  let coordinates: string[] = [];
  let segmentOrbit = points[0]?.orbitIndex ?? 0;
  let previous: MultiOrbitGroundTrackPoint | undefined;

  const flush = () => {
    if (coordinates.length > 1) {
      segments.push({ d: coordinates.join(" "), orbitIndex: segmentOrbit });
    }
    coordinates = [];
  };

  for (const point of points) {
    const { x, y } = project(point.latitudeDeg, point.longitudeDeg);
    const orbitChanged =
      previous !== undefined && point.orbitIndex !== previous.orbitIndex;
    const wrapped =
      previous !== undefined &&
      Math.abs(point.longitudeDeg - previous.longitudeDeg) > 180;

    if (orbitChanged || wrapped) {
      flush();
      segmentOrbit = point.orbitIndex;
    }

    coordinates.push(
      `${coordinates.length === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`,
    );
    previous = point;
  }
  flush();
  return segments;
}

/**
 * Static equirectangular world map with sampled ground tracks. The first
 * orbit of each track is dashed; later orbits are solid. Filled and open
 * circles mark the start and end of each track. This component does no
 * physics; points come from `groundTrackOverOrbits`.
 */
export function GroundTrackMap({
  tracks,
  title,
  className,
}: GroundTrackMapProps) {
  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      role="img"
      aria-label={title}
      className={cn("block h-auto w-full", className)}
    >
      <title>{title}</title>

      <rect x={MAP_X} y={MAP_Y} width={MAP_WIDTH} height={MAP_HEIGHT} fill={DESIGN_TOKENS.background} />
      <image
        href="/textures/earth-blue-marble.jpg"
        x={MAP_X}
        y={MAP_Y}
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        preserveAspectRatio="none"
        opacity={0.42}
      />
      <rect
        x={MAP_X}
        y={MAP_Y}
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        fill={DESIGN_TOKENS.background}
        opacity={0.22}
      />

      <g aria-hidden="true">
        {LONGITUDE_LINES.map((longitude) => {
          const { x } = project(0, longitude);
          return (
            <line
              key={`lon-${longitude}`}
              x1={x}
              y1={MAP_Y}
              x2={x}
              y2={MAP_Y + MAP_HEIGHT}
              stroke={longitude === 0 ? DESIGN_TOKENS.accent : "#9cc7e8"}
              strokeOpacity={longitude === 0 ? 0.24 : 0.11}
              strokeWidth={longitude === 0 ? 1.1 : 0.8}
            />
          );
        })}
        {LATITUDE_LINES.map((latitude) => {
          const { y } = project(latitude, 0);
          return (
            <line
              key={`lat-${latitude}`}
              x1={MAP_X}
              y1={y}
              x2={MAP_X + MAP_WIDTH}
              y2={y}
              stroke={latitude === 0 ? DESIGN_TOKENS.accent : "#9cc7e8"}
              strokeOpacity={latitude === 0 ? 0.28 : 0.12}
              strokeWidth={latitude === 0 ? 1.2 : 0.8}
            />
          );
        })}
      </g>

      <rect
        x={MAP_X}
        y={MAP_Y}
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        fill="none"
        stroke={DESIGN_TOKENS.borderStrong}
        strokeWidth={1}
      />

      {tracks.map((track) => {
        if (track.points.length === 0) return null;
        const segments = buildSegments(track.points);
        const first = track.points[0];
        const last = track.points[track.points.length - 1];
        const start = project(first.latitudeDeg, first.longitudeDeg);
        const end = project(last.latitudeDeg, last.longitudeDeg);

        return (
          <g key={track.id}>
            {segments.map((segment, index) => (
              <path
                key={index}
                d={segment.d}
                fill="none"
                stroke={track.color}
                strokeWidth={segment.orbitIndex === 0 ? 1.8 : 2.2}
                strokeDasharray={segment.orbitIndex === 0 ? "5 4" : undefined}
                strokeOpacity={segment.orbitIndex === 0 ? 0.7 : 1}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            <circle
              cx={start.x}
              cy={start.y}
              r={3.4}
              fill={track.color}
              stroke={DESIGN_TOKENS.background}
              strokeWidth={1.2}
            />
            <circle
              cx={end.x}
              cy={end.y}
              r={3}
              fill="none"
              stroke={track.color}
              strokeWidth={1.5}
            />
          </g>
        );
      })}

      <g
        aria-hidden="true"
        className="hidden sm:block"
        fill="#a9bdd4"
        fontSize={14}
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        {LATITUDE_LINES.filter((latitude) => latitude !== 0).map((latitude) => {
          const { y } = project(latitude, 0);
          return (
            <text
              key={`lat-label-${latitude}`}
              x={MAP_X - 10}
              y={y + 5}
              textAnchor="end"
            >
              {Math.abs(latitude)}°{latitude > 0 ? "N" : "S"}
            </text>
          );
        })}
        <text
          x={MAP_X - 10}
          y={project(0, 0).y + 5}
          textAnchor="end"
          fill={DESIGN_TOKENS.accent}
        >
          0°
        </text>
        {LONGITUDE_LINES.filter(
          (longitude) => longitude !== 0 && Math.abs(longitude) % 60 === 0,
        ).map((longitude) => {
          const { x } = project(0, longitude);
          return (
            <text
              key={`lon-label-${longitude}`}
              x={x}
              y={MAP_Y + MAP_HEIGHT + 22}
              textAnchor="middle"
            >
              {Math.abs(longitude)}°{longitude > 0 ? "E" : "W"}
            </text>
          );
        })}
        <text
          x={project(0, 0).x}
          y={MAP_Y + MAP_HEIGHT + 22}
          textAnchor="middle"
          fill={DESIGN_TOKENS.accent}
        >
          0°
        </text>
      </g>
    </svg>
  );
}
