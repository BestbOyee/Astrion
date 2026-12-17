"use client";

import { useState, type ReactNode } from "react";
import type { DiagramKind, EngineeringSystem } from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";

import { DESIGN_TOKENS } from "@/lib/designTokens";
interface Hotspot {
  readonly x: number;
  readonly y: number;
}

const POSITIONS: Record<DiagramKind, readonly Hotspot[]> = {
  capsule: [
    { x: 50, y: 24 },
    { x: 50, y: 58 },
    { x: 26, y: 52 },
    { x: 50, y: 82 },
    { x: 74, y: 52 },
  ],
  spaceplane: [
    { x: 38, y: 38 },
    { x: 62, y: 52 },
    { x: 44, y: 70 },
    { x: 78, y: 42 },
    { x: 24, y: 62 },
  ],
  probe: [
    { x: 50, y: 44 },
    { x: 25, y: 62 },
    { x: 75, y: 62 },
    { x: 50, y: 18 },
    { x: 82, y: 24 },
  ],
  "space-telescope": [
    { x: 50, y: 30 },
    { x: 50, y: 64 },
    { x: 32, y: 54 },
    { x: 68, y: 54 },
    { x: 50, y: 86 },
  ],
  rocket: [
    { x: 50, y: 18 },
    { x: 50, y: 42 },
    { x: 50, y: 66 },
    { x: 24, y: 78 },
    { x: 76, y: 78 },
  ],
  shuttle: [
    { x: 48, y: 34 },
    { x: 62, y: 52 },
    { x: 35, y: 58 },
    { x: 74, y: 38 },
    { x: 42, y: 82 },
  ],
  aircraft: [
    { x: 27, y: 50 },
    { x: 48, y: 50 },
    { x: 68, y: 50 },
    { x: 88, y: 35 },
    { x: 38, y: 76 },
  ],
  "space-station": [
    { x: 25, y: 50 },
    { x: 50, y: 42 },
    { x: 50, y: 68 },
    { x: 75, y: 50 },
    { x: 50, y: 24 },
  ],
  rover: [
    { x: 50, y: 48 },
    { x: 22, y: 56 },
    { x: 78, y: 56 },
    { x: 68, y: 26 },
    { x: 30, y: 78 },
  ],
  helicopter: [
    { x: 50, y: 26 },
    { x: 50, y: 48 },
    { x: 34, y: 68 },
    { x: 68, y: 68 },
    { x: 78, y: 40 },
  ],
  orbiter: [
    { x: 50, y: 44 },
    { x: 24, y: 58 },
    { x: 76, y: 58 },
    { x: 50, y: 16 },
    { x: 50, y: 82 },
  ],
  lander: [
    { x: 50, y: 38 },
    { x: 26, y: 62 },
    { x: 74, y: 62 },
    { x: 50, y: 74 },
    { x: 50, y: 18 },
  ],
};

const STROKE = DESIGN_TOKENS.accent;
const FILL = "rgba(99, 210, 238, 0.12)";
const ACCENT = DESIGN_TOKENS.warning;
const MUTED = DESIGN_TOKENS.borderStrong;

function Shape({ kind }: { kind: DiagramKind }): ReactNode {
  switch (kind) {
    case "capsule":
      return (
        <>
          <path d="M200 46c-34 18-52 50-52 82v14h104v-14c0-32-18-64-52-82Z" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M160 128h80v22h-80z" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.6" />
          <path d="M158 102 116 82v42l44-6M242 102l42-20v42l-44-6" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M148 150h16l12 34h-40ZM236 150h16l12 34h-40Z" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M200 46V20" stroke={ACCENT} strokeWidth="1.6" strokeDasharray="4 4" />
        </>
      );
    case "spaceplane":
      return (
        <>
          <path d="M100 120c20-38 54-58 100-58s80 20 100 58c-28 10-58 16-100 16s-72-6-100-16Z" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M150 104 96 70l44 34M250 104l54-34-44 34" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M180 138l-18 42h76l-18-42" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
        </>
      );
    case "probe":
      return (
        <>
          <circle cx="200" cy="108" r="44" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M200 64V26" stroke={STROKE} strokeWidth="1.8" />
          <path d="M162 30c22-20 54-20 76 0" fill="none" stroke={ACCENT} strokeWidth="2" />
          <path d="M156 108h-58M244 108h58" stroke={STROKE} strokeWidth="1.6" />
          <rect x="64" y="88" width="58" height="40" rx="3" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <rect x="278" y="88" width="58" height="40" rx="3" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M234 132l42 38" stroke={ACCENT} strokeWidth="1.6" strokeDasharray="4 4" />
          <circle cx="282" cy="174" r="5" fill={ACCENT} />
        </>
      );
    case "space-telescope":
      return (
        <>
          <path d="M126 74h148l26 44H100l26-44Z" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <g fill="rgba(99,210,238,0.08)" stroke={ACCENT} strokeWidth="1.2">
            <path d="M200 76l20 12v24l-20 12-20-12V88l20-12Z" />
            <path d="M164 84l14 8v20l-14 8-14-8V92l14-8ZM236 84l14 8v20l-14 8-14-8V92l14-8Z" />
          </g>
          <path d="M84 142h232l-22 36H106l-22-36Z" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.8" />
          <path d="M112 178h176" stroke={ACCENT} strokeWidth="1.4" />
          <path d="M200 120v58" stroke={MUTED} strokeWidth="1.4" strokeDasharray="3 3" />
        </>
      );
    case "rocket":
      return (
        <>
          <path d="M200 22c24 20 34 54 34 90v52h-68v-52c0-36 10-70 34-90Z" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M166 96 134 130v36l32-18M234 96l32 34v36l-32-18" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M166 126h68M166 150h68M182 172h36l-8 22h-20l-8-22Z" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.6" />
          <path d="M168 180 154 204M232 180l14 24" stroke={STROKE} strokeWidth="1.6" />
          <circle cx="200" cy="70" r="8" fill="rgba(99,210,238,0.2)" stroke={STROKE} strokeWidth="1.4" />
        </>
      );
    case "shuttle":
      return (
        <>
          <path d="M160 40h48v126h-48z" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M184 16c10 8 18 16 18 24h-36c0-8 8-16 18-24Z" fill={FILL} stroke={STROKE} strokeWidth="1.8" />
          <path d="M184 166c22 8 44 16 62 36h-62Z" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M154 108 116 138v34h56M214 108l38 30v34h-56" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M136 86h16v46h-16zM232 86h16v46h-16z" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.4" />
        </>
      );
    case "aircraft":
      return (
        <>
          <path d="M42 96c30-8 66-12 112-12h102c24 0 44 6 58 16-14 10-34 16-58 16H154c-46 0-82-4-112-12Z" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M166 100 144 34h26l38 66M210 100l40-66h26l-22 66M160 124l-28 38h30l26-38M226 124l30 38h-30l-24-38" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <circle cx="270" cy="72" r="13" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.6" />
          <circle cx="142" cy="72" r="13" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.6" />
        </>
      );
    case "space-station":
      return (
        <>
          <rect x="160" y="82" width="80" height="56" rx="8" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <rect x="110" y="96" width="50" height="28" rx="6" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <rect x="240" y="96" width="50" height="28" rx="6" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <circle cx="200" cy="110" r="12" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.4" />
          <path d="M110 110H42M290 110h68" stroke={STROKE} strokeWidth="1.6" />
          <rect x="20" y="58" width="40" height="104" rx="3" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <rect x="340" y="58" width="40" height="104" rx="3" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M40 58v104M360 58v104M40 90h40M40 130h40M320 90h40M320 130h40" stroke={MUTED} strokeWidth="1" />
          <path d="M200 82V42M176 42h48" stroke={STROKE} strokeWidth="1.6" />
        </>
      );
    case "rover":
      return (
        <>
          <rect x="112" y="78" width="176" height="52" rx="8" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M112 94h176M136 130v24M264 130v24" stroke={STROKE} strokeWidth="1.6" />
          <g fill="rgba(99,210,238,0.08)" stroke={STROKE} strokeWidth="2">
            <circle cx="126" cy="166" r="18" />
            <circle cx="200" cy="170" r="18" />
            <circle cx="274" cy="166" r="18" />
          </g>
          <path d="M242 78V36M222 36h40M242 36l26-14" stroke={STROKE} strokeWidth="1.6" />
          <circle cx="270" cy="20" r="6" fill="rgba(223,178,100,0.2)" stroke={ACCENT} strokeWidth="1.4" />
          <path d="M112 112 76 138v24" stroke={STROKE} strokeWidth="1.6" />
          <circle cx="76" cy="166" r="8" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.4" />
        </>
      );
    case "helicopter":
      return (
        <>
          <path d="M164 118c0-28 16-46 40-46s40 18 40 46-16 38-40 38-40-10-40-38Z" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M204 72V44M124 44h160" stroke={STROKE} strokeWidth="1.8" />
          <path d="M164 140l-32 42M244 140l32 42M186 156h36" stroke={STROKE} strokeWidth="1.6" />
          <path d="M244 116h38l18 18-18 12h-38" fill={FILL} stroke={STROKE} strokeWidth="1.4" />
          <circle cx="204" cy="112" r="10" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.4" />
        </>
      );
    case "orbiter":
      return (
        <>
          <rect x="154" y="74" width="92" height="72" rx="4" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <rect x="64" y="86" width="76" height="48" rx="3" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <rect x="260" y="86" width="76" height="48" rx="3" fill={FILL} stroke={STROKE} strokeWidth="1.6" />
          <path d="M200 74V36" stroke={STROKE} strokeWidth="1.6" />
          <path d="M172 42c18-22 38-22 56 0" fill="none" stroke={ACCENT} strokeWidth="2" />
          <path d="M200 146v34M180 180h40" stroke={STROKE} strokeWidth="1.6" />
          <circle cx="200" cy="110" r="14" fill="rgba(99,210,238,0.16)" stroke={ACCENT} strokeWidth="1.2" />
        </>
      );
    case "lander":
    default:
      return (
        <>
          <path d="M200 48 242 92v56h-84V92l42-44Z" fill={FILL} stroke={STROKE} strokeWidth="2" />
          <path d="M158 148 118 188M242 148l40 40M132 188h136" stroke={STROKE} strokeWidth="1.8" />
          <path d="M170 94 128 80v34h42M230 94l42-14v34h-42" fill="rgba(223,178,100,0.12)" stroke={ACCENT} strokeWidth="1.6" />
          <path d="M200 48V24M186 24h28" stroke={STROKE} strokeWidth="1.6" />
          <path d="M276 176h42v16h-42zM290 166h14v10" fill={FILL} stroke={ACCENT} strokeWidth="1.4" />
          <circle cx="286" cy="186" r="5" fill={STROKE} />
          <circle cx="308" cy="186" r="5" fill={STROKE} />
        </>
      );
  }
}

export interface SchematicDiagramProps {
  readonly title: string;
  readonly categoryLabel: string;
  readonly diagramKind: DiagramKind;
  readonly systems: readonly EngineeringSystem[];
  readonly visualNote?: string;
}

export function SchematicDiagram({
  title,
  categoryLabel,
  diagramKind,
  systems,
  visualNote,
}: SchematicDiagramProps) {
  const [selected, setSelected] = useState(0);
  const shown = systems.slice(0, 5);
  const positions = POSITIONS[diagramKind] ?? POSITIONS.probe;
  const active = shown[selected] ?? shown[0];

  return (
    <div className="rounded-xl border border-line/80 bg-navy/70 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-mist">
          {categoryLabel} · 2D schematic
        </p>
        <Badge tone="neutral">No verified 3D model</Badge>
      </div>

      <div className="relative mx-auto aspect-[20/11] w-full max-w-2xl overflow-hidden rounded-lg border border-line/70 bg-[radial-gradient(circle_at_50%_40%,rgba(99,210,238,0.08),transparent_65%)]">
        <svg
          viewBox="0 0 400 220"
          role="img"
          aria-label={`${title}: simplified ${categoryLabel.toLowerCase()} schematic with selectable subsystem markers`}
          className="h-full w-full"
        >
          <title>{`${title} simplified schematic`}</title>
          <defs>
            <pattern id="schematic-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke="rgba(124,168,212,0.1)" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="400" height="220" fill="url(#schematic-grid)" />
          <Shape kind={diagramKind} />
        </svg>

        {shown.map((system, index) => {
          const position = positions[index] ?? positions[positions.length - 1];
          const isActive = index === selected;
          return (
            <button
              key={system.label}
              type="button"
              onClick={() => setSelected(index)}
              aria-label={`Subsystem ${index + 1}: ${system.label}. ${system.summary}`}
              aria-pressed={isActive}
              className={`absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border font-mono text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal ${
                isActive
                  ? "border-signal bg-signal text-abyss shadow-[0_0_0_4px_rgba(99,210,238,0.18)]"
                  : "border-line-strong bg-panel text-frost hover:border-signal/70 hover:text-signal"
              }`}
              style={{ left: `${position.x}%`, top: `${position.y}%` }}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      {shown.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Select a subsystem">
            {shown.map((system, index) => (
              <button
                key={system.label}
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={index === selected}
                className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal ${
                  index === selected
                    ? "border-signal/60 bg-signal/[0.1] text-signal-strong"
                    : "border-line bg-white/[0.02] text-mist hover:border-line-strong hover:text-frost"
                }`}
              >
                <span className="mr-1.5 font-mono text-[11px] text-dim">{index + 1}</span>
                {system.label}
              </button>
            ))}
          </div>
          <div
            className="rounded-lg border border-line/70 bg-white/[0.02] px-3.5 py-3"
            aria-live="polite"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
              Subsystem {selected + 1}
            </p>
            <p className="mt-1 text-sm font-medium text-frost">{active?.label}</p>
            <p className="mt-1 text-sm leading-6 text-mist">{active?.summary}</p>
          </div>
        </div>
      ) : null}

      <p className="mt-4 text-xs leading-5 text-dim">
        {visualNote ??
          "Simplified schematic: not an engineering drawing or scale model. No verified 3D model or licensed photograph is bundled for this object."}
      </p>
    </div>
  );
}
