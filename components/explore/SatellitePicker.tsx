"use client";

import type { ExploreSatellite } from "@/content/exploreSatellites";
import { formatFixed, formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

interface SatellitePickerProps {
  satellites: readonly ExploreSatellite[];
  selectedId: string | null;
  onToggle: (id: string) => void;
}

/**
 * Keyboard-accessible list of the satellites in the Explore viewport. Each
 * button selects its satellite; pressing the selected one again clears the
 * selection. Colours match the 3D orbit paths and 2D schematic markers.
 */
export function SatellitePicker({
  satellites,
  selectedId,
  onToggle,
}: SatellitePickerProps) {
  return (
    <fieldset className="mt-4">
      <legend className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-dim">
        Satellites in view · {satellites.length}
      </legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {satellites.map((satellite) => {
          const isSelected = selectedId === satellite.id;
          return (
            <button
              key={satellite.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${isSelected ? "Deselect" : "Select"} ${satellite.name}, ${formatNumber(satellite.orbit.altitudeKm, 0)} kilometres altitude, ${formatFixed(satellite.orbit.inclinationDeg, 1)} degrees inclination`}
              onClick={() => onToggle(satellite.id)}
              className={cn(
                "inline-flex items-center gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors",
                isSelected
                  ? "border-signal/60 bg-signal/[0.08]"
                  : "border-line/80 bg-panel/50 hover:border-line-strong hover:bg-white/[0.03]",
              )}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: satellite.color }}
              />
              <span className="flex flex-col">
                <span
                  className={cn(
                    "text-xs font-medium",
                    isSelected ? "text-frost" : "text-mist",
                  )}
                >
                  {satellite.name}
                </span>
                <span className="font-mono text-[10px] tabular-nums text-dim">
                  {formatNumber(satellite.orbit.altitudeKm, 0)} km ·{" "}
                  {formatFixed(satellite.orbit.inclinationDeg, 1)}°
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] leading-5 text-dim">
        Select a satellite on the globe or from this list. Press a selected
        satellite again to clear the selection.
      </p>
    </fieldset>
  );
}
