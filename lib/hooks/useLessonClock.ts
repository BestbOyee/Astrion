"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";

const MAX_FRAME_DELTA_SECONDS = 0.1;
const MIN_UPDATE_INTERVAL_MS = 32;

export interface LessonClock {
  /** Mutable simulated time in seconds. 3D scenes read this once per frame. */
  timeRef: RefObject<number>;
  /** Throttled simulated time for React readouts (seconds). */
  elapsedSeconds: number;
  playing: boolean;
  togglePlaying: () => void;
  reset: () => void;
}

export interface UseLessonClockOptions {
  /** Simulated seconds per real second. */
  timeScale?: number;
  /** How often React state refreshes with the simulated time. Defaults to 100 ms. */
  intervalMs?: number;
  /** False pauses the clock while its visualization is offscreen or the tab is hidden. */
  active?: boolean;
}

/**
 * Small manual clock for Learn lesson scenes. It starts paused so lesson
 * pages do not move on their own. Pressing Play advances the shared time
 * reference that the 3D scene reads in useFrame. Learn scenes use this
 * instead of `useOrbitSimulation` because elliptical lessons have no single
 * circular orbit to track, but each scene still has exactly one clock.
 */
export function useLessonClock({
  timeScale = 60,
  intervalMs = 100,
  active = true,
}: UseLessonClockOptions = {}): LessonClock {
  const timeRef = useRef(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [playing, setPlaying] = useState(false);

  const resolvedInterval = Math.max(MIN_UPDATE_INTERVAL_MS, intervalMs);

  useEffect(() => {
    if (!playing || !active) return;

    let frameId = 0;
    let lastFrameTime = performance.now();
    let lastUpdateTime = 0;

    const step = (now: number) => {
      const deltaSeconds = Math.min(
        Math.max((now - lastFrameTime) / 1000, 0),
        MAX_FRAME_DELTA_SECONDS,
      );
      lastFrameTime = now;
      timeRef.current += deltaSeconds * timeScale;

      if (now - lastUpdateTime >= resolvedInterval) {
        lastUpdateTime = now;
        setElapsedSeconds(timeRef.current);
      }

      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [playing, active, timeScale, resolvedInterval]);

  const togglePlaying = useCallback(() => {
    setPlaying((value) => !value);
  }, []);

  const reset = useCallback(() => {
    timeRef.current = 0;
    setElapsedSeconds(0);
  }, []);

  return { timeRef, elapsedSeconds, playing, togglePlaying, reset };
}
