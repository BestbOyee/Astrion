"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  SAVED_INVESTIGATION_LIMITS,
  type LabParams,
} from "@/content/orbitalLab";
import {
  createSavedInvestigation,
  defaultInvestigationTitle,
  parseSavedInvestigations,
  SAVED_INVESTIGATIONS_STORAGE_KEY,
  serializeSavedInvestigations,
  type SavedInvestigation,
} from "@/lib/savedInvestigations";

const CHANGE_EVENT = "astrion:saved-investigations-change";
const EMPTY: SavedInvestigation[] = [];

let cachedRaw: string | null | undefined;
let cachedList: SavedInvestigation[] = EMPTY;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(SAVED_INVESTIGATIONS_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getClientSnapshot(): SavedInvestigation[] {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedList = parseSavedInvestigations(raw);
  }
  return cachedList;
}

function getServerSnapshot(): SavedInvestigation[] {
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (
      event.key === SAVED_INVESTIGATIONS_STORAGE_KEY ||
      event.key === null
    ) {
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

function writeList(next: SavedInvestigation[]): void {
  const raw = serializeSavedInvestigations(next);
  window.localStorage.setItem(SAVED_INVESTIGATIONS_STORAGE_KEY, raw);
  cachedRaw = raw;
  cachedList = next;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function createId(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }
  return `saved-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface SaveInvestigationResult {
  ok: boolean;
  saved?: SavedInvestigation;
  error?: string;
}

export interface SavedInvestigationsController {
  investigations: SavedInvestigation[];
  save: (input: { title: string; note: string; params: LabParams }) => SaveInvestigationResult;
  remove: (id: string) => void;
}

/**
 * Local-only saved investigations stored in localStorage. Reads use
 * useSyncExternalStore so the server render and first client render agree,
 * then the list updates from the browser snapshot.
 */
export function useSavedInvestigations(): SavedInvestigationsController {
  const investigations = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  const save = useCallback(
    (input: { title: string; note: string; params: LabParams }) => {
      try {
        const current = getClientSnapshot();
        if (current.length >= SAVED_INVESTIGATION_LIMITS.maxEntries) {
          return {
            ok: false,
            error: `You can store up to ${SAVED_INVESTIGATION_LIMITS.maxEntries} saved investigations. Delete one before adding another.`,
          };
        }
        const title =
          input.title.trim().slice(0, SAVED_INVESTIGATION_LIMITS.maxTitleLength) ||
          defaultInvestigationTitle(input.params);
        const note = input.note
          .trim()
          .slice(0, SAVED_INVESTIGATION_LIMITS.maxNoteLength);
        const saved = createSavedInvestigation({
          id: createId(),
          title,
          note,
          savedAt: new Date().toISOString(),
          params: input.params,
        });
        writeList([saved, ...current]);
        return { ok: true, saved };
      } catch {
        return {
          ok: false,
          error:
            "Could not save in this browser. Local storage may be blocked or full.",
        };
      }
    },
    [],
  );

  const remove = useCallback((id: string) => {
    try {
      const current = getClientSnapshot();
      const next = current.filter((item) => item.id !== id);
      if (next.length !== current.length) writeList(next);
    } catch {
      // If storage is blocked, there is nothing to remove.
    }
  }, []);

  return { investigations, save, remove };
}
