"use client";

import { useSyncExternalStore } from "react";
import { isWebGL2Available } from "@/lib/webgl";

/**
 * WebGL support does not change during a session, so the capability check is
 * cached and exposed as an external store. The server snapshot is null
 * ("still checking"), avoiding a hydration mismatch and a setState-in-effect.
 */
let cachedSupport: boolean | null = null;

function subscribe(): () => void {
  return () => {};
}

function getSnapshot(): boolean {
  if (cachedSupport === null) {
    cachedSupport = isWebGL2Available();
  }
  return cachedSupport;
}

function getServerSnapshot(): boolean | null {
  return null;
}

/** Returns null while checking, then true when WebGL 2 is available. */
export function useWebGL2Support(): boolean | null {
  return useSyncExternalStore<boolean | null>(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
}
