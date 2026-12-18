"use client";

import { useState } from "react";
import type { ReactNode, RefObject } from "react";
import { WebGLBoundary } from "@/components/3d/WebGLBoundary";
import { useWebGL2Support } from "@/lib/hooks/useWebGL2Support";
import { formatElapsed } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "@/components/ui/Icons";

interface LessonSceneShellProps {
  /** The dynamically loaded 3D scene. It is mounted only when WebGL 2 exists. */
  scene: ReactNode;
  playing: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  elapsedSeconds: number;
  /** Short note printed under the scene, explaining colours or scale. */
  caption: string;
  legend?: ReactNode;
  /** Text shown in place of the 3D scene when WebGL 2 is not available. */
  fallbackNote: string;
  /** Optional ref used by the parent to pause its clock when the scene is offscreen. */
  containerRef?: RefObject<HTMLDivElement | null>;
}

/**
 * Shared frame for Learn lesson 3D scenes: play/pause and reset controls, a
 * paused-by-default clock readout, and a clear fallback when WebGL 2 is not
 * available. The 2D diagram below each lab always stays available.
 */
export function LessonSceneShell({
  scene,
  playing,
  onTogglePlay,
  onReset,
  elapsedSeconds,
  caption,
  legend,
  fallbackNote,
  containerRef,
}: LessonSceneShellProps) {
  const webglSupported = useWebGL2Support();
  const [failed, setFailed] = useState(false);
  const canUse3D = webglSupported === true && !failed;

  return (
    <div className="mt-5 overflow-hidden surface-inset">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 px-3.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-signal"
          />
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-mist">
            3D view · {playing ? "running" : "paused"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="mr-1 font-mono text-[11px] tabular-nums text-dim">
            T+ {formatElapsed(elapsedSeconds)}
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={onTogglePlay}
            aria-label={
              playing
                ? "Pause 3D lesson animation"
                : "Play 3D lesson animation"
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
            onClick={onReset}
            aria-label="Reset 3D lesson animation"
            title="Reset"
          >
            <RotateCcwIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="space-backdrop relative h-[320px] overflow-hidden sm:h-[380px]"
      >
        {canUse3D ? (
          <WebGLBoundary
            onError={() => setFailed(true)}
            fallback={
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-mist">
                Switching to the 2D view…
              </div>
            }
          >
            {scene}
          </WebGLBoundary>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center px-6 text-center">
            {webglSupported === null ? (
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-mist">
                Preparing 3D view…
              </p>
            ) : (
              <p className="max-w-sm text-xs leading-5 text-mist">
                {fallbackNote}
              </p>
            )}
          </div>
        )}

        {canUse3D ? (
          <p className="pointer-events-none absolute inset-x-0 bottom-0 px-3 py-2.5 text-center font-mono text-[11px] tracking-[0.02em] text-dim">
            <span className="hidden sm:inline">
              Drag or arrow keys rotate · Scroll, pinch, or +/− zoom
            </span>
            <span className="sm:hidden">Drag to rotate · Pinch to zoom</span>
          </p>
        ) : null}
      </div>

      <div className="space-y-2 border-t border-line/70 px-3.5 py-3 sm:px-4">
        {legend ? (
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-mist">
            {legend}
          </div>
        ) : null}
        <p className="text-[11px] leading-5 text-dim">{caption}</p>
      </div>
    </div>
  );
}
