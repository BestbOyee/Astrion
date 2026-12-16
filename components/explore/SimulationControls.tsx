"use client";

import { useId } from "react";
import { formatElapsed } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import {
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
} from "@/components/ui/Icons";

/** Simulation rates offered in the UI. Values are simulated seconds per real second. */
const SPEED_OPTIONS = [
  { value: 1, label: "1× real time" },
  { value: 30, label: "30×" },
  { value: 60, label: "60×" },
  { value: 300, label: "300×" },
] as const;

interface SimulationControlsProps {
  playing: boolean;
  onTogglePlaying: () => void;
  timeScale: number;
  onTimeScaleChange: (value: number) => void;
  onReset: () => void;
  elapsedSeconds: number;
  orbitCount: number;
  disabled?: boolean;
}

export function SimulationControls({
  playing,
  onTogglePlaying,
  timeScale,
  onTimeScaleChange,
  onReset,
  elapsedSeconds,
  orbitCount,
  disabled = false,
}: SimulationControlsProps) {
  const speedId = useId();

  return (
    <div className="flex flex-col gap-3 border-t border-line/70 bg-[#060d18]/90 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          onClick={onTogglePlaying}
          disabled={disabled}
          aria-label={playing ? "Pause simulation" : "Play simulation"}
        >
          {playing ? (
            <PauseIcon className="h-4 w-4" />
          ) : (
            <PlayIcon className="h-4 w-4" />
          )}
          {playing ? "Pause" : "Play"}
        </Button>

        <div className="flex items-center gap-2 sm:pl-1">
          <label
            htmlFor={speedId}
            className="hidden font-mono text-[10px] uppercase tracking-[0.16em] text-dim sm:inline"
          >
            Speed
          </label>
          <select
            id={speedId}
            aria-label="Simulation speed"
            value={timeScale}
            disabled={disabled}
            onChange={(event) => onTimeScaleChange(Number(event.currentTarget.value))}
            className="h-9 rounded-md border border-line-strong bg-panel px-2 font-mono text-[12px] text-frost transition-colors hover:border-signal/50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {SPEED_OPTIONS.map((option) => (
              <option key={option.value} value={option.value} className="bg-panel text-frost">
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          size="sm"
          variant="ghost"
          onClick={onReset}
          disabled={disabled}
          aria-label="Reset simulation"
        >
          <RotateCcwIcon className="h-4 w-4" />
          Reset
        </Button>
      </div>

      <dl className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px]">
        <div className="flex items-baseline gap-2">
          <dt className="text-[10px] uppercase tracking-[0.16em] text-dim">
            Sim time
          </dt>
          <dd className="tabular-nums text-frost">
            T+ {formatElapsed(elapsedSeconds)}
          </dd>
        </div>
        <div className="flex items-baseline gap-2">
          <dt className="text-[10px] uppercase tracking-[0.16em] text-dim">
            Orbits
          </dt>
          <dd className="tabular-nums text-frost">{orbitCount}</dd>
        </div>
      </dl>
    </div>
  );
}
