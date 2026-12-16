"use client";

import { useId, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import {
  SAVED_INVESTIGATION_LIMITS,
  type LabParams,
} from "@/content/orbitalLab";
import { formatFixed, formatNumber } from "@/lib/format";
import { useSavedInvestigations } from "@/lib/hooks/useSavedInvestigations";
import {
  defaultInvestigationTitle,
  type SavedInvestigation,
} from "@/lib/savedInvestigations";
import { getCentralBody, type BoundOrbit } from "@/modules/orbital-mechanics";

export interface SavedInvestigationsProps {
  params: LabParams;
  orbit: BoundOrbit;
  /** Restore a saved parameter snapshot into the lab. */
  onLoadSaved: (params: LabParams, title: string) => void;
}

function formatSavedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown time";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function SavedSummary({ saved }: { saved: SavedInvestigation }) {
  const body = getCentralBody(saved.params.bodyId);
  const shape =
    saved.params.eccentricity < 1e-6
      ? "circular"
      : `e = ${formatFixed(saved.params.eccentricity, 2)}`;
  return (
    <p className="mt-1 font-mono text-[11px] leading-5 tabular-nums text-dim">
      {body.name} · {formatNumber(saved.params.periapsisAltitudeKm, 0)} km
      periapsis · {shape} ·{" "}
      {formatNumber(saved.params.spacecraftMassKg, 0)} kg
    </p>
  );
}

/**
 * Account-free local saving for lab snapshots and notes. Data stays in the
 * browser's localStorage; it is never uploaded or sent to a server.
 */
export function SavedInvestigations({
  params,
  orbit,
  onLoadSaved,
}: SavedInvestigationsProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const { investigations, save, remove } = useSavedInvestigations();
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");

  const defaultTitle = defaultInvestigationTitle(params);
  const shapeSummary =
    orbit.classification === "circular"
      ? "circular"
      : `e = ${formatFixed(orbit.eccentricity, 2)}`;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = save({ title, note, params });
    if (result.ok && result.saved) {
      setTitle("");
      setNote("");
      setStatus(
        `Saved “${result.saved.title}” in this browser. The snapshot keeps the current body, periapsis altitude, eccentricity, and mass.`,
      );
    } else {
      setStatus(result.error ?? "Could not save this investigation.");
    }
  };

  const handleLoad = (saved: SavedInvestigation) => {
    onLoadSaved(saved.params, saved.title);
    setStatus(`Loaded “${saved.title}” into the lab.`);
  };

  const handleDelete = (saved: SavedInvestigation) => {
    remove(saved.id);
    setStatus(`Deleted “${saved.title}” from this browser.`);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
      <section
        aria-labelledby={`${uid}-save-heading`}
        className="rounded-2xl border border-line/80 bg-panel/70"
      >
        <div className="border-b border-line/60 px-5 py-4 sm:px-6">
          <h3
            id={`${uid}-save-heading`}
            className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim"
          >
            Save current setup
          </h3>
          <p className="mt-2 text-sm leading-6 text-mist">
            Current lab: {getCentralBody(params.bodyId).name},{" "}
            {formatNumber(params.periapsisAltitudeKm, 0)} km periapsis,{" "}
            {shapeSummary}, {formatNumber(params.spacecraftMassKg, 0)} kg.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5 sm:px-6">
          <div>
            <label
              htmlFor={`${uid}-title`}
              className="text-sm font-medium text-frost"
            >
              Title <span className="font-normal text-dim">(optional)</span>
            </label>
            <input
              id={`${uid}-title`}
              type="text"
              value={title}
              maxLength={SAVED_INVESTIGATION_LIMITS.maxTitleLength}
              placeholder={defaultTitle}
              onChange={(event) => setTitle(event.currentTarget.value)}
              className="mt-2 h-10 w-full rounded-md border border-line-strong bg-abyss px-3 text-sm text-frost placeholder:text-dim/80 transition-colors hover:border-signal/45"
            />
          </div>

          <div>
            <label
              htmlFor={`${uid}-note`}
              className="text-sm font-medium text-frost"
            >
              Notes <span className="font-normal text-dim">(optional)</span>
            </label>
            <textarea
              id={`${uid}-note`}
              value={note}
              rows={3}
              maxLength={SAVED_INVESTIGATION_LIMITS.maxNoteLength}
              placeholder="What did you change, and what did you find?"
              onChange={(event) => setNote(event.currentTarget.value)}
              className="mt-2 w-full resize-y rounded-md border border-line-strong bg-abyss px-3 py-2.5 text-sm leading-6 text-frost placeholder:text-dim/80 transition-colors hover:border-signal/45"
            />
            <p className="mt-1.5 text-[11px] leading-5 text-dim">
              {note.length} / {SAVED_INVESTIGATION_LIMITS.maxNoteLength}{" "}
              characters
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="sm">
              Save current setup
            </Button>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
              {investigations.length} / {SAVED_INVESTIGATION_LIMITS.maxEntries}{" "}
              saved
            </span>
          </div>

          <p className="border-t border-line/60 pt-3.5 text-[11px] leading-5 text-dim">
            Saved only in this browser&apos;s local storage. There is no
            account and nothing is uploaded. Clearing site data or using
            another browser removes access to these snapshots.
          </p>
        </form>
      </section>

      <section
        aria-labelledby={`${uid}-list-heading`}
        className="overflow-hidden rounded-2xl border border-line/80 bg-panel/70"
      >
        <div className="border-b border-line/60 px-5 py-4 sm:px-6">
          <h3
            id={`${uid}-list-heading`}
            className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim"
          >
            Saved in this browser
          </h3>
          <p className="mt-2 text-sm leading-6 text-mist">
            Load a snapshot to restore its body, periapsis altitude,
            eccentricity, and spacecraft mass. Notes stay with the snapshot.
          </p>
        </div>

        <p
          role="status"
          aria-live="polite"
          className={
            status
              ? "border-b border-line/60 bg-signal/[0.05] px-5 py-2.5 text-xs leading-5 text-mist sm:px-6"
              : "sr-only"
          }
        >
          {status}
        </p>

        {investigations.length === 0 ? (
          <div className="px-5 py-8 text-sm leading-6 text-mist sm:px-6">
            <p className="font-medium text-frost">No saved investigations yet.</p>
            <p className="mt-1.5">
              Change the lab, add a note about what you tested, and save the
              setup. It will stay here next time you open this page in the
              same browser.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line/60">
            {investigations.map((saved) => (
              <li
                key={saved.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-6"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-6 text-frost">
                    {saved.title}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-dim">
                    {formatSavedDate(saved.savedAt)}
                  </p>
                  <SavedSummary saved={saved} />
                  {saved.note ? (
                    <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-mist">
                      {saved.note}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleLoad(saved)}
                    aria-label={`Load saved investigation: ${saved.title}`}
                  >
                    Load
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(saved)}
                    aria-label={`Delete saved investigation: ${saved.title}`}
                    className="text-solar hover:bg-solar/[0.08] hover:text-solar"
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
