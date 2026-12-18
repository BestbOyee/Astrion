"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { PathwayId } from "@/content/pathways";
import {
  PATHWAY_PROGRESS_STORAGE_KEY,
  mergePathwayProgress,
  parsePathwayBackup,
  parsePathwayProgress,
  resetPathwayProgress,
  serializePathwayProgress,
  setPathwayStepCompletion,
  type PathwayProgress,
} from "@/lib/pathwayProgress";

const CHANGE_EVENT = "astrion:pathways-progress-change";
const EMPTY: PathwayProgress = {};

let cachedRaw: string | null | undefined;
let cachedProgress: PathwayProgress = EMPTY;
/**
 * In-memory snapshot when storage is blocked or full. Keep the parsed object
 * stable so useSyncExternalStore sees the same reference until it changes.
 */
let fallbackProgress: PathwayProgress | null = null;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(PATHWAY_PROGRESS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getClientSnapshot(): PathwayProgress {
  if (fallbackProgress !== null) return fallbackProgress;
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedProgress = parsePathwayProgress(raw);
  }
  return cachedProgress;
}

function getServerSnapshot(): PathwayProgress {
  return EMPTY;
}

function getReadyClientSnapshot(): boolean {
  return true;
}

function getReadyServerSnapshot(): boolean {
  return false;
}

function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (
      event.key === PATHWAY_PROGRESS_STORAGE_KEY ||
      event.key === null
    ) {
      fallbackProgress = null;
      cachedRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

function writeProgress(next: PathwayProgress): void {
  const raw = serializePathwayProgress(next);
  const parsed = parsePathwayProgress(raw);
  try {
    window.localStorage.setItem(PATHWAY_PROGRESS_STORAGE_KEY, raw);
    fallbackProgress = null;
    cachedRaw = raw;
    cachedProgress = parsed;
  } catch {
    fallbackProgress = parsed;
    cachedRaw = undefined;
    cachedProgress = parsed;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Account-free pathway progress stored in local storage. Reads use
 * useSyncExternalStore so the server render and first client render agree,
 * then progress updates from the browser snapshot.
 */
export function usePathwayProgress() {
  const progress = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const ready = useSyncExternalStore(
    subscribe,
    getReadyClientSnapshot,
    getReadyServerSnapshot,
  );

  const toggleStep = useCallback(
    (pathwayId: PathwayId, stepId: string, completed: boolean) => {
      try {
        const current = getClientSnapshot();
        const next = setPathwayStepCompletion(
          current,
          pathwayId,
          stepId,
          completed,
        );
        if (next !== current) writeProgress(next);
      } catch {
        // If storage is blocked, the current page keeps its loaded state.
      }
    },
    [],
  );

  const resetPathway = useCallback((pathwayId: PathwayId) => {
    try {
      const current = getClientSnapshot();
      const next = resetPathwayProgress(current, pathwayId);
      if (next !== current) writeProgress(next);
    } catch {
      // If storage is blocked, there is nothing to clear.
    }
  }, []);

  const importProgress = useCallback((raw: string): boolean => {
    const incoming = parsePathwayBackup(raw);
    if (!incoming) return false;
    try {
      const current = getClientSnapshot();
      const next = mergePathwayProgress(current, incoming);
      if (
        serializePathwayProgress(next) !== serializePathwayProgress(current)
      ) {
        writeProgress(next);
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  return { progress, ready, toggleStep, resetPathway, importProgress };
}
