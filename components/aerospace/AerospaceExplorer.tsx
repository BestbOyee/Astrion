"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AEROSPACE_CATEGORIES,
  AEROSPACE_OBJECTS,
  CATEGORY_META,
  STATUS_META,
  VERIFICATION_LABEL,
  getCategorySpecs,
  getComponentsForObject,
  getObject,
  getOrganizationName,
  type AerospaceCategory,
} from "@/content/aerospace";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CategoryGlyph } from "./CategoryGlyph";
import { SchematicDiagram } from "./SchematicDiagram";

const CATEGORY_TABS: readonly { value: "all" | AerospaceCategory; label: string }[] = [
  { value: "all", label: "All types" },
  ...AEROSPACE_CATEGORIES.map((category) => ({
    value: category,
    label: CATEGORY_META[category].label,
  })),
];

export interface AerospaceExplorerProps {
  readonly initialObjectId?: string;
}

export function AerospaceExplorer({ initialObjectId = "orion" }: AerospaceExplorerProps) {
  const initialObject = getObject(initialObjectId) ?? AEROSPACE_OBJECTS[0];
  const [category, setCategory] = useState<"all" | AerospaceCategory>(initialObject.category);
  const [selectedId, setSelectedId] = useState(initialObject.id);

  const filteredObjects = useMemo(
    () =>
      category === "all"
        ? AEROSPACE_OBJECTS
        : AEROSPACE_OBJECTS.filter((object) => object.category === category),
    [category],
  );

  const selected = getObject(selectedId) ?? filteredObjects[0];
  const index = filteredObjects.findIndex((object) => object.id === selected.id);
  const specs = getCategorySpecs(selected).slice(0, 6);
  const components = getComponentsForObject(selected.id);

  function chooseCategory(next: "all" | AerospaceCategory) {
    setCategory(next);
    const list =
      next === "all"
        ? AEROSPACE_OBJECTS
        : AEROSPACE_OBJECTS.filter((object) => object.category === next);
    if (!list.some((object) => object.id === selectedId) && list[0]) {
      setSelectedId(list[0].id);
    }
  }

  function step(direction: -1 | 1) {
    if (filteredObjects.length === 0) return;
    const nextIndex = (index + direction + filteredObjects.length) % filteredObjects.length;
    setSelectedId(filteredObjects[nextIndex].id);
  }

  const statusMeta = STATUS_META[selected.status];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line/80 bg-panel/70 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter explorer by object category">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => chooseCategory(tab.value)}
              aria-pressed={category === tab.value}
              className={`rounded-md border px-3 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal ${
                category === tab.value
                  ? "border-signal/60 bg-signal/[0.12] text-signal-strong"
                  : "border-line bg-white/[0.02] text-mist hover:border-line-strong hover:text-frost"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1">
            <span className="mb-1 block text-[11px] font-medium text-mist">Select an object</span>
            <select
              value={selected.id}
              onChange={(event) => setSelectedId(event.target.value)}
              className="h-10 w-full rounded-md border border-line-strong bg-[#070d18] px-2.5 text-sm text-frost outline-none transition-colors focus:border-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
            >
              {filteredObjects.map((object) => (
                <option key={object.id} value={object.id}>
                  {object.name} — {CATEGORY_META[object.category].label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => step(-1)} className="h-10">
              ← Previous
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => step(1)} className="h-10">
              Next →
            </Button>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-dim">
          Object {index + 1} of {filteredObjects.length} in this view. Use the buttons, the select
          menu, Tab and Enter to change objects and subsystems. No WebGL is required.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <SchematicDiagram
          key={selected.id}
          title={selected.name}
          categoryLabel={CATEGORY_META[selected.category].label}
          diagramKind={selected.diagramKind}
          systems={selected.engineeringSystems}
        />

        <div className="rounded-xl border border-line/80 bg-panel/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="signal">{CATEGORY_META[selected.category].label}</Badge>
            <Badge tone={selected.status === "operational" ? "signal" : selected.status === "historical" ? "neutral" : "warn"}>
              {statusMeta.label}
            </Badge>
            <Badge tone="neutral">{VERIFICATION_LABEL[selected.verification]}</Badge>
          </div>
          <div className="mt-3 flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-white/[0.02] text-signal">
              <CategoryGlyph kind={selected.category} className="h-7 w-7" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-frost">{selected.name}</h2>
              <p className="mt-1 text-xs text-dim">
                {selected.subtype} · {selected.firstFlightOrLaunch}
              </p>
            </div>
          </div>

          <p className="mt-3 text-sm leading-6 text-mist">{selected.description}</p>

          <dl className="mt-4 grid gap-x-4 gap-y-2 border-t border-line/60 pt-3 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-dim">Manufacturer</dt>
              <dd className="mt-0.5 text-frost">
                {selected.manufacturerIds.map(getOrganizationName).join(", ")}
              </dd>
            </div>
            <div>
              <dt className="text-dim">Operator</dt>
              <dd className="mt-0.5 text-frost">
                {selected.operatorIds.map(getOrganizationName).join(", ")}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-dim">Operating environment</dt>
              <dd className="mt-0.5 text-frost">{selected.operatingEnvironment}</dd>
            </div>
          </dl>

          {specs.length > 0 ? (
            <div className="mt-4 border-t border-line/60 pt-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
                Key specifications
              </p>
              <dl className="mt-2 space-y-1.5 text-xs">
                {specs.map((spec) => (
                  <div key={spec.label} className="grid grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] gap-2">
                    <dt className="text-dim">{spec.label}</dt>
                    <dd className="text-frost">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          <div className="mt-4 border-t border-line/60 pt-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-signal">
              Linked components
            </p>
            {components.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {components.map((component) => (
                  <li key={component.id}>
                    <Link
                      href={`/aerospace/components/${component.slug}`}
                      className="inline-flex rounded-full border border-line-strong bg-white/[0.02] px-2.5 py-1 text-[11px] text-mist transition-colors hover:border-signal/50 hover:text-signal-strong"
                    >
                      {component.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-dim">
                No component-level records are linked to this object in Phase 3.
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line/60 pt-4">
            <Link
              href={`/aerospace/objects/${selected.slug}`}
              className="inline-flex h-9 items-center rounded-md bg-signal px-3.5 text-[12.5px] font-medium text-abyss transition-colors hover:bg-signal-strong"
            >
              Open full profile
            </Link>
            <Link
              href={`/aerospace/category/${selected.category}`}
              className="inline-flex h-9 items-center rounded-md border border-line-strong px-3.5 text-[12.5px] text-frost transition-colors hover:border-signal/45 hover:text-signal-strong"
            >
              Browse {CATEGORY_META[selected.category].label}
            </Link>
          </div>
        </div>
      </div>

      <p className="text-xs leading-5 text-dim">
        The explorer uses lightweight 2D schematics instead of generic 3D models. Each object has
        its own subsystem notes and sourced specifications; the diagram is illustrative and not a
        scale drawing. Verified 3D models can be added later through the same asset interface.
      </p>
    </div>
  );
}
