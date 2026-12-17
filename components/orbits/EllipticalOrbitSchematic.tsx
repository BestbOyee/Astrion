import {
  EARTH_MEAN_RADIUS_KM,
  ellipsePlanePoints,
  type EllipticalOrbit,
} from "@/modules/orbits";
import { cn } from "@/lib/cn";

import { DESIGN_TOKENS } from "@/lib/designTokens";
/**
 * Presentational 2D schematic of a bound elliptical orbit in its own plane.
 * Earth sits at one focus, perigee lies on the right, and apogee on the left.
 * Geometry points come from `ellipsePlanePoints`; this component only scales
 * and draws them. The ellipse is fitted to the frame, and Earth is drawn as a
 * fixed-size symbol, so the view is labeled not to scale.
 */

const VIEW_WIDTH = 560;
const VIEW_HEIGHT = 380;
const PAD_X = 42;
const PAD_Y = 46;
const EARTH_SYMBOL_RADIUS = 20;

interface EllipticalOrbitSchematicProps {
  orbit: EllipticalOrbit;
  title: string;
  className?: string;
}

export function EllipticalOrbitSchematic({
  orbit,
  title,
  className,
}: EllipticalOrbitSchematicProps) {
  const points = ellipsePlanePoints(orbit, 180);
  const usableWidth = VIEW_WIDTH - 2 * PAD_X;
  const usableHeight = VIEW_HEIGHT - 2 * PAD_Y;
  const scale = Math.min(
    usableWidth / (2 * orbit.semiMajorAxisKm),
    usableHeight / (2 * orbit.semiMinorAxisKm),
  );

  const centerX = VIEW_WIDTH / 2;
  const centerY = VIEW_HEIGHT / 2 + 4;
  const earthX = centerX + orbit.focalDistanceKm * scale;
  const perigeeX = centerX + orbit.semiMajorAxisKm * scale;
  const apogeeX = centerX - orbit.semiMajorAxisKm * scale;

  const pathData = points
    .map((point, index) => {
      const x = centerX + (point.xKm + orbit.focalDistanceKm) * scale;
      const y = centerY - point.yKm * scale;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");

  const uid = `ellipse-${Math.round(orbit.semiMajorAxisKm)}-${Math.round(
    orbit.eccentricity * 1000,
  )}`;
  const isCircular = orbit.eccentricity === 0;

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={title}
      className={cn("block h-auto w-full", className)}
    >
      <title>{title}</title>
      <defs>
        <radialGradient id={`${uid}-globe`} cx="34%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#3b84b8" />
          <stop offset="42%" stopColor="#17466f" />
          <stop offset="78%" stopColor="#0a223b" />
          <stop offset="100%" stopColor="#050f1c" />
        </radialGradient>
        <clipPath id={`${uid}-clip`}>
          <circle cx={earthX} cy={centerY} r={EARTH_SYMBOL_RADIUS} />
        </clipPath>
      </defs>

      <rect width={VIEW_WIDTH} height={VIEW_HEIGHT} fill={DESIGN_TOKENS.background} />

      <g
        aria-hidden="true"
        className="hidden sm:block"
        fill={DESIGN_TOKENS.textSubtle}
        fontSize={10}
        letterSpacing="1.4"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        <text x={16} y={24}>
          ORBIT PLANE · NOT TO SCALE
        </text>
      </g>

      {/* Line of apsides through Earth. */}
      <line
        x1={apogeeX}
        y1={centerY}
        x2={perigeeX}
        y2={centerY}
        stroke="#9cc7e8"
        strokeOpacity={0.16}
        strokeWidth={1}
        strokeDasharray="3 5"
      />

      {/* Orbit path from sampled geometry. */}
      <path
        d={pathData}
        fill="none"
        stroke={DESIGN_TOKENS.accent}
        strokeOpacity={0.82}
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Earth symbol at the focus (fixed size, not to scale). */}
      <circle
        cx={earthX}
        cy={centerY}
        r={EARTH_SYMBOL_RADIUS + 9}
        fill="#3898d4"
        fillOpacity={0.11}
      />
      <circle
        cx={earthX}
        cy={centerY}
        r={EARTH_SYMBOL_RADIUS}
        fill={`url(#${uid}-globe)`}
        stroke="#8ed8f7"
        strokeOpacity={0.36}
        strokeWidth={1}
      />
      <g
        clipPath={`url(#${uid}-clip)`}
        fill="none"
        stroke="#9adcf7"
        strokeOpacity={0.15}
        strokeWidth={1}
      >
        <line
          x1={earthX - EARTH_SYMBOL_RADIUS}
          y1={centerY}
          x2={earthX + EARTH_SYMBOL_RADIUS}
          y2={centerY}
        />
        <ellipse
          cx={earthX}
          cy={centerY}
          rx={EARTH_SYMBOL_RADIUS}
          ry={7}
        />
        <ellipse
          cx={earthX}
          cy={centerY}
          rx={8}
          ry={EARTH_SYMBOL_RADIUS}
        />
      </g>

      {/* Perigee and apogee markers with text labels. */}
      <circle
        cx={perigeeX}
        cy={centerY}
        r={4}
        fill={DESIGN_TOKENS.accent}
        stroke={DESIGN_TOKENS.background}
        strokeWidth={1.4}
      />
      <circle
        cx={apogeeX}
        cy={centerY}
        r={4}
        fill={DESIGN_TOKENS.warning}
        stroke={DESIGN_TOKENS.background}
        strokeWidth={1.4}
      />
      <g
        aria-hidden="true"
        className="hidden sm:block"
        fill="#a9bdd4"
        fontSize={11}
        textAnchor="middle"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        <text x={perigeeX} y={centerY + 34}>
          Perigee
        </text>
        <text x={apogeeX} y={centerY + 34}>
          Apogee
        </text>
      </g>

      <g
        aria-hidden="true"
        className="hidden sm:block"
        fill={DESIGN_TOKENS.textSubtle}
        fontSize={10}
        letterSpacing="1.2"
        textAnchor="middle"
        fontFamily="var(--font-geist-mono), ui-monospace, monospace"
      >
        <text x={VIEW_WIDTH / 2} y={VIEW_HEIGHT - 14}>
          {isCircular
            ? "Circular reference · Earth at the centre"
            : `Earth at one focus · radius ${Math.round(EARTH_MEAN_RADIUS_KM).toLocaleString("en-US")} km shown as a symbol`}
        </text>
      </g>
    </svg>
  );
}
