"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import type { RefObject } from "react";
import { WebGLBoundary } from "@/components/3d/WebGLBoundary";
import { RotateCcwIcon } from "@/components/ui/Icons";
import { useWebGL2Support } from "@/lib/hooks/useWebGL2Support";
import { formatElapsed, formatFixed, formatNumber } from "@/lib/format";
import {
  getCentralBody,
  metresToKilometres,
  radiansToDegrees,
  type BoundOrbit,
  type KeplerState,
  type TransferPlan,
} from "@/modules/orbital-mechanics";
import { OrbitalLabFallback } from "./OrbitalLabFallback";
import type { OrbitViewSettings } from "./viewTypes";

const OrbitalLabScene = dynamic(
  () => import("./OrbitalLabScene").then((module) => module.OrbitalLabScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">
          Loading 3D view…
        </span>
      </div>
    ),
  },
);

export interface OrbitLabViewportProps {
  orbit: BoundOrbit;
  telemetry: KeplerState;
  /** Mutable clock read by the 3D scene each frame. */
  simulationTimeRef: RefObject<number>;
  playing: boolean;
  /** Increments when the paused clock resets, so the scene redraws. */
  invalidateSignal: number;
  settings: OrbitViewSettings;
  /** Planned transfer overlay, or null when the toggle is off. */
  maneuverPlan?: TransferPlan | null;
}

/**
 * Viewport for the orbital lab. The 3D Canvas is loaded dynamically so
 * Three.js stays out of the initial bundle. Without WebGL 2 (or if the scene
 * throws), the SVG fallback shows the same orbit and propagated position.
 */
export function OrbitLabViewport({
  orbit,
  telemetry,
  simulationTimeRef,
  playing,
  invalidateSignal,
  settings,
  maneuverPlan = null,
}: OrbitLabViewportProps) {
  const webgl = useWebGL2Support();
  const [sceneFailed, setSceneFailed] = useState(false);
  const [resetViewSignal, setResetViewSignal] = useState(0);
  const use3d = webgl === true && !sceneFailed;
  const body = getCentralBody(orbit.bodyId);
  const handleSceneError = useCallback(() => setSceneFailed(true), []);

  const fallback = (
    <OrbitalLabFallback
      orbit={orbit}
      telemetry={telemetry}
      settings={settings}
      maneuverPlan={maneuverPlan}
    />
  );

  const currentRadiusKm = metresToKilometres(telemetry.radiusM);
  const currentSpeedKms = telemetry.speedMps / 1000;
  const trueAnomalyDeg = radiansToDegrees(telemetry.trueAnomalyRad);

  return (
    <>
      <div className="absolute inset-0 flex items-center justify-center p-3 pt-12 sm:p-5 sm:pt-14">
        {use3d ? (
          <WebGLBoundary fallback={fallback} onError={handleSceneError}>
            <OrbitalLabScene
              orbit={orbit}
              simulationTimeRef={simulationTimeRef}
              playing={playing}
              resetViewSignal={resetViewSignal}
              invalidateSignal={invalidateSignal}
              settings={settings}
              maneuverPlan={maneuverPlan}
            />
          </WebGLBoundary>
        ) : (
          fallback
        )}
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3 sm:p-4">
        <div className="flex flex-wrap gap-2">
          <span className="whitespace-nowrap rounded-md border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mist backdrop-blur-sm">
            <span className="sm:hidden">{use3d ? "3D" : "2D"}</span>
            <span className="hidden sm:inline">
              {use3d ? "Interactive 3D" : "2D schematic"}
            </span>{" "}
            · {body.name}
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mist backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full border border-signal bg-signal/15"
            />
            Spacecraft
          </span>
          {maneuverPlan ? (
            <>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mist backdrop-blur-sm">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full border border-[#dfb264] bg-[#dfb264]/20"
                />
                Transfer
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-mist backdrop-blur-sm">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full border border-[#65d3a6] bg-[#65d3a6]/20"
                />
                Target orbit
              </span>
            </>
          ) : null}
          <span className="hidden whitespace-nowrap rounded-md border border-line/60 bg-abyss/75 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-dim backdrop-blur-sm sm:inline-block">
            Orbit to scale · markers enlarged
          </span>
        </div>

        {use3d ? (
          <button
            type="button"
            onClick={() => setResetViewSignal((value) => value + 1)}
            aria-label="Reset view"
            className="pointer-events-auto inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-line-strong bg-abyss/80 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-mist backdrop-blur-sm transition-colors hover:border-signal/50 hover:text-frost"
          >
            <RotateCcwIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset view</span>
          </button>
        ) : null}
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-10 max-w-[calc(100%-1.5rem)] truncate rounded-md border border-line/60 bg-abyss/80 px-2.5 py-1.5 font-mono text-[10px] tabular-nums tracking-[0.02em] text-mist backdrop-blur-sm"
      >
        t {formatElapsed(telemetry.elapsedSeconds)} · r {formatNumber(currentRadiusKm, 0)} km ·
        v {formatFixed(currentSpeedKms, 3)} km/s · ν {formatNumber(trueAnomalyDeg, 0)}°
      </p>
      <p className="sr-only">
        Simulated spacecraft state: elapsed simulation time{" "}
        {formatElapsed(telemetry.elapsedSeconds)}, radius{" "}
        {formatNumber(currentRadiusKm, 1)} kilometres from the body centre,
        speed {formatFixed(currentSpeedKms, 3)} kilometres per second, true
        anomaly {formatNumber(trueAnomalyDeg, 1)} degrees from periapsis.
      </p>

      <p id="lab-viewport-help" className="sr-only">
        In the 3D view, drag to rotate the camera and scroll or pinch to zoom.
        In the 2D schematic, the central body is at the centre and periapsis is
        on the right. The current spacecraft position is marked in both views.
        Exact values are listed in the results panel.
      </p>
    </>
  );
}
