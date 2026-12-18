"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { usePathwayProgress } from "@/lib/hooks/usePathwayProgress";
import { serializePathwayProgress } from "@/lib/pathwayProgress";

/**
 * Account-free JSON backup for local pathway progress. Downloading and loading
 * happens entirely in the browser; nothing is uploaded.
 */
export function PathwayProgressBackup() {
  const { progress, ready, importProgress } = usePathwayProgress();
  const [status, setStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownload = () => {
    try {
      const blob = new Blob([serializePathwayProgress(progress)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "astrion-pathway-progress.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setStatus("Progress backup downloaded.");
    } catch {
      setStatus("Could not create the backup file in this browser.");
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (importProgress(text)) {
        setStatus("Progress backup loaded and merged with this browser.");
      } else {
        setStatus("That file is not a valid ASTRION pathway backup.");
      }
    } catch {
      setStatus("ASTRION could not read that file.");
    }
    event.currentTarget.value = "";
  };

  return (
    <details className="surface-inset mb-5 px-4 py-3">
      <summary className="cursor-pointer rounded-sm text-xs font-medium text-mist transition-colors hover:text-frost">
        Back up or transfer progress
      </summary>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="max-w-2xl text-xs leading-5 text-dim">
          Download a small JSON file to keep your step marks after clearing
          browser data, or merge a backup from another device. Nothing leaves
          your browser.
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!ready}
            onClick={handleDownload}
          >
            Download backup
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!ready}
            onClick={() => fileInputRef.current?.click()}
          >
            Load backup
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            aria-label="Load pathway progress backup file"
            className="sr-only"
            onChange={handleFileChange}
          />
        </div>
      </div>
      {status ? (
        <p role="status" className="mt-2 text-xs leading-5 text-signal">
          {status}
        </p>
      ) : null}
    </details>
  );
}
