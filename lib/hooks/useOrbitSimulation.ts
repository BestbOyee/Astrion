"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import {
  stateAtTime,
  type CircularOrbit,
  type OrbitState,
} from "@/modules/orbits";
import { useReducedMotionPreference } from "./useReducedMotionPreference";

/** Orbit state plus simulation clock metadata. */
export interface SimulationTelemetry extends OrbitState {
  /** Simulated seconds since the simulation clock started. */
  elapsedSeconds: number;
  /** Number of completed orbital periods (floor of elapsed time / period). */
  orbitCount: number;
}

export interface UseOrbitSimulationOptions {
  /** Validated orbital model. Keep this reference stable for the hook's lifetime. */
  orbit: CircularOrbit;
  /** Simulated seconds per real second. Defaults to 60. */
  initialTimeScale?: number;
  /** Initial clock time. Applied once when the component mounts. */
  initialTimeSeconds?: number;
  /** How often React state (telemetry, 2D schematics) refreshes. Defaults to 100 ms. */
  telemetryIntervalMs?: number;
  /** Run after hydration unless the user prefers reduced motion. */
  autoPlay?: boolean;
  /** False pauses the clock while its visualization is offscreen or the tab is hidden. */
  active?: boolean;
}

export interface OrbitSimulation {
  /** Mutable simulated time in seconds. 3D scenes read this once per frame. */
  timeRef: RefObject<number>;
  telemetry: SimulationTelemetry;
  playing: boolean;
  togglePlaying: () => void;
  reset: () => void;
  timeScale: number;
  setTimeScale: (value: number) => void;
  reducedMotion: boolean;
  /** Increments whenever the clock is reset, so paused 3D scenes can redraw. */
  revision: number;
}

const MIN_TIME_SCALE = 0.01;
const MAX_TIME_SCALE = 1000;
const MAX_FRAME_DELTA_SECONDS = 0.1;
const MIN_TELEMETRY_INTERVAL_MS = 16;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function buildTelemetry(
  orbit: CircularOrbit,
  elapsedSeconds: number,
): SimulationTelemetry {
  const safeElapsed =
    Number.isFinite(elapsedSeconds) && elapsedSeconds > 0 ? elapsedSeconds : 0;
  return {
    ...stateAtTime(orbit, safeElapsed),
    elapsedSeconds: safeElapsed,
    orbitCount: Math.floor(safeElapsed / orbit.periodSeconds),
  };
}

/**
 * One simulation clock shared by the 3D scene, 2D schematic, and readouts.
 *
 * The clock advances on requestAnimationFrame, independent of WebGL, so the
 * same state keeps the 2D fallback running if the 3D view fails.
 *
 * Playing state is derived: the user's explicit choice, otherwise autoPlay
 * once the client is hydrated and only if reduced motion is not requested.
 * Server HTML and hydration render paused, so there is no mismatch and motion
 * never starts before the device preference is known.
 */
export function useOrbitSimulation({
  orbit,
  initialTimeScale = 60,
  initialTimeSeconds = 0,
  telemetryIntervalMs = 100,
  autoPlay = true,
  active = true,
}: UseOrbitSimulationOptions): OrbitSimulation {
  const safeInitialTime =
    Number.isFinite(initialTimeSeconds) && initialTimeSeconds > 0
      ? initialTimeSeconds
      : 0;
  const safeInitialScale =
    Number.isFinite(initialTimeScale) &&
    initialTimeScale >= MIN_TIME_SCALE &&
    initialTimeScale <= MAX_TIME_SCALE
      ? initialTimeScale
      : 60;
  const intervalMs = Number.isFinite(telemetryIntervalMs)
    ? Math.max(MIN_TELEMETRY_INTERVAL_MS, telemetryIntervalMs)
    : 100;

  const timeRef = useRef<number>(safeInitialTime);

  const [telemetry, setTelemetry] = useState<SimulationTelemetry>(() =>
    buildTelemetry(orbit, safeInitialTime),
  );
  // null = no explicit user choice yet.
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  const [timeScale, setTimeScaleState] = useState(safeInitialScale);
  const [revision, setRevision] = useState(0);
  const { hydrated, reducedMotion } = useReducedMotionPreference();

  const playing =
    userPlaying ?? (hydrated && autoPlay && !reducedMotion);

  // If the operating system switches reduced motion on, pause even if the
  // user had pressed Play. State is updated inside the event callback only.
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);

    const handleChange = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      // Capture the exact pause position before dropping the Play override.
      setTelemetry(buildTelemetry(orbit, timeRef.current));
      setUserPlaying(null);
    };

    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, [orbit]);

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
        setTelemetry(buildTelemetry(orbit, timeRef.current));
      }

      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [playing, active, timeScale, intervalMs, orbit]);

  const togglePlaying = useCallback(() => {
    const nextPlaying = !playing;
    if (!nextPlaying) {
      // Keep readouts and the 2D schematic aligned with the exact pause time.
      setTelemetry(buildTelemetry(orbit, timeRef.current));
    }
    setUserPlaying(nextPlaying);
  }, [playing, orbit]);

  const reset = useCallback(() => {
    timeRef.current = 0;
    setTelemetry(buildTelemetry(orbit, 0));
    setRevision((value) => value + 1);
  }, [orbit]);

  const setTimeScale = useCallback((value: number) => {
    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < MIN_TIME_SCALE ||
      value > MAX_TIME_SCALE
    ) {
      return;
    }
    setTimeScaleState(value);
  }, []);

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
