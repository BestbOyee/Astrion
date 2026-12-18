"use client";

import { useRef } from "react";
import { REFERENCE_ORBIT, REFERENCE_MISSION } from "@/content/referenceMission";
import { useOrbitSimulation } from "@/lib/hooks/useOrbitSimulation";
import { useSceneVisibility } from "@/lib/hooks/useSceneVisibility";
import { formatElapsed } from "@/lib/format";
import { cn } from "@/lib/cn";
import { OrbitalSchematic } from "@/components/orbits/OrbitalSchematic";
import { Button } from "@/components/ui/Button";
import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "@/components/ui/Icons";

/**
 * Homepage hero visual. It runs the same documented orbital model as the
 * Explore viewport, shown as a lightweight 2D schematic so the landing page
 * does not load WebGL.
 */
export function HeroOrbitVisual() {
  const visualRef = useRef<HTMLDivElement>(null);
  const visible = useSceneVisibility(visualRef);
  const { telemetry, playing, togglePlaying, reset, timeScale } =
    useOrbitSimulation({
      orbit: REFERENCE_ORBIT,
      initialTimeScale: 60,
      telemetryIntervalMs: 50,
      autoPlay: false,
      active: visible,
    });

  return (
    <div ref={visualRef} className="surface-card overflow-hidden bg-navy/90">
      <div className="flex items-center justify-between gap-3 border-b border-line/60 px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 rounded-full transition-colors",
              playing ? "bg-signal" : "bg-dim",
            )}
          />
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-mist">
            {playing ? "Model running" : "Model paused"}
          </span>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
          LEO · 51.6°
        </span>
      </div>

      <div className="relative px-2 pb-1 pt-8 sm:px-4 sm:pb-2 sm:pt-7">
        <p className="pointer-events-none absolute left-4 top-4 z-10 font-mono text-[11px] tracking-[0.02em] text-dim sm:left-7 sm:top-5">
          Schematic · orbit spacing enlarged
        </p>
        <OrbitalSchematic
          orbit={REFERENCE_ORBIT}
          positionKm={telemetry.positionKm}
          title={`Schematic of ${REFERENCE_MISSION.name} orbiting Earth`}
        />
      </div>

      <div className="flex flex-col gap-3 border-t border-line/60 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-mono text-[11px]">
          <div className="flex items-baseline gap-2">
            <dt className="text-[11px] uppercase tracking-[0.12em] text-dim">
              Sim time
            </dt>
            <dd className="tabular-nums text-frost">
              T+ {formatElapsed(telemetry.elapsedSeconds)}
            </dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-[11px] uppercase tracking-[0.12em] text-dim">
              Orbit
            </dt>
            <dd className="tabular-nums text-frost">
              {String(telemetry.orbitCount).padStart(2, "0")}
            </dd>
          </div>
          <div className="hidden items-baseline gap-2 min-[420px]:flex">
            <dt className="text-[11px] uppercase tracking-[0.12em] text-dim">
              Rate
            </dt>
            <dd className="tabular-nums text-frost">{timeScale}×</dd>
          </div>
        </dl>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={togglePlaying}
            aria-label={
              playing
                ? "Pause orbital model animation"
                : "Play orbital model animation"
            }
          >
            {playing ? (
              <PauseIcon className="h-4 w-4" />
            ) : (
              <PlayIcon className="h-4 w-4" />
            )}
            {playing ? "Pause" : "Play"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={reset}
            aria-label="Reset orbital model animation"
            title="Reset"
          >
            <RotateCcwIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
