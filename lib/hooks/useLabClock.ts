"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  propagateBoundOrbit,
  type BoundOrbit,
  type KeplerState,
} from "@/modules/orbital-mechanics";
import { useReducedMotionPreference } from "./useReducedMotionPreference";

export interface UseLabClockOptions {
  /** Current validated orbit. Changes update the propagated position at the same elapsed time. */
  orbit: BoundOrbit;
  /** Simulated seconds per real second. Defaults to 60. */
  initialTimeScale?: number;
  minTimeScale?: number;
  maxTimeScale?: number;
  /** How often React readouts refresh; the 3D scene reads timeRef every frame. */
  telemetryIntervalMs?: number;
  /** Auto-start after hydration unless the user prefers reduced motion. */
  autoPlay?: boolean;
  /** False pauses the clock while its visualization is offscreen or the tab is hidden. */
  active?: boolean;
}

export interface LabClock {
  /** Mutable simulated time in seconds. 3D scenes read this once per frame. */
  timeRef: RefObject<number>;
  /** Propagated state at telemetrySeconds; derived from the current orbit. */
  telemetry: KeplerState;
  playing: boolean;
  togglePlaying: () => void;
  /** Set simulated time back to zero and force a paused redraw. */
  reset: () => void;
  /** Simulated seconds advanced per real second. */
  timeScale: number;
  setTimeScale: (value: number) => void;
  reducedMotion: boolean;
  /** Increments whenever the clock resets, so paused views can redraw. */
  revision: number;
}

const MAX_FRAME_DELTA_SECONDS = 0.1;
const DEFAULT_TELEMETRY_INTERVAL_MS = 100;

/**
 * Simulation clock for the orbital mechanics lab. It is separate from the
 * scientific engine: the engine only receives an elapsed time and returns a
 * propagated state. The mutable ref keeps 3D animation smooth without React
 * renders on every frame, while `telemetry` refreshes numeric readouts and
 * the 2D fallback at a lower rate.
 */
export function useLabClock({
  orbit,
  initialTimeScale = 60,
  minTimeScale = 1,
  maxTimeScale = 600,
  telemetryIntervalMs = DEFAULT_TELEMETRY_INTERVAL_MS,
  autoPlay = true,
  active = true,
}: UseLabClockOptions): LabClock {
  const safeInitialScale =
    Number.isFinite(initialTimeScale) &&
    initialTimeScale >= minTimeScale &&
    initialTimeScale <= maxTimeScale
      ? initialTimeScale
      : Math.min(maxTimeScale, Math.max(minTimeScale, 60));
  const intervalMs = Number.isFinite(telemetryIntervalMs)
    ? Math.max(16, telemetryIntervalMs)
    : DEFAULT_TELEMETRY_INTERVAL_MS;

  const timeRef = useRef<number>(0);
  const [telemetrySeconds, setTelemetrySeconds] = useState(0);
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [timeScale, setTimeScaleState] = useState(safeInitialScale);
  const [revision, setRevision] = useState(0);
  const { hydrated, reducedMotion } = useReducedMotionPreference();

  // Server HTML and hydration render paused; motion starts only after the
  // client preference is known.
  const playing = userPlaying ?? (hydrated && autoPlay && !reducedMotion);

  // Deriving telemetry from the current orbit keeps paused results exact when
  // orbit parameters change, without an extra state-sync effect.
  const telemetry = useMemo(
    () => propagateBoundOrbit(orbit, telemetrySeconds),
    [orbit, telemetrySeconds],
  );

  // Pause if the operating system switches reduced motion on.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      setTelemetrySeconds(timeRef.current);
      setUserPlaying(null);
    };
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  // Advance simulated time only while playing and visible.
  useEffect(() => {
    if (!playing || !active) return;

    let frameId = 0;
    let lastFrameTime = performance.now();
    let lastTelemetryTime = 0;

    const step = (now: number) => {
      const deltaSeconds = Math.min(
        Math.max((now - lastFrameTime) / 1000, 0),
        MAX_FRAME_DELTA_SECONDS,
      );
      lastFrameTime = now;
      timeRef.current += deltaSeconds * timeScale;

      if (now - lastTelemetryTime >= intervalMs) {
        lastTelemetryTime = now;
        setTelemetrySeconds(timeRef.current);
      }

      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [playing, active, timeScale, intervalMs]);

  const togglePlaying = useCallback(() => {
    const nextPlaying = !playing;
    if (!nextPlaying) {
      // Capture the exact pause time for readouts and the 2D fallback.
      setTelemetrySeconds(timeRef.current);
    }
    setUserPlaying(nextPlaying);
  }, [playing]);

  const reset = useCallback(() => {
    timeRef.current = 0;
    setTelemetrySeconds(0);
    setRevision((value) => value + 1);
  }, []);

  const setTimeScale = useCallback(
    (value: number) => {
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < minTimeScale ||
        value > maxTimeScale
      ) {
        return;
      }
      setTimeScaleState(value);
    },
    [minTimeScale, maxTimeScale],
  );

  return {
    timeRef,
    telemetry,
    playing,
    togglePlaying,
    reset,
    timeScale,
    setTimeScale,
    reducedMotion,
    revision,
  };
}
