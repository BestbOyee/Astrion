"use client";

import { useSyncExternalStore } from "react";

type MotionSnapshot = "unknown" | "reduce" | "no-preference";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onStoreChange: () => void): () => void {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", onStoreChange);
  return () => query.removeEventListener("change", onStoreChange);
}

function getSnapshot(): MotionSnapshot {
  return window.matchMedia(QUERY).matches ? "reduce" : "no-preference";
}

/**
 * "unknown" is used for server rendering and hydration. This lets components
 * render a safe paused state first, then update after hydration without a
 * hydration mismatch or a state update inside an effect.
 */
function getServerSnapshot(): MotionSnapshot {
  return "unknown";
}

export interface ReducedMotionState {
  /** True once the client preference has been read after hydration. */
  hydrated: boolean;
  reducedMotion: boolean;
}

/** Read the operating system's reduced-motion preference as an external store. */
export function useReducedMotionPreference(): ReducedMotionState {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return {
    hydrated: snapshot !== "unknown",
    reducedMotion: snapshot === "reduce",
  };
}
