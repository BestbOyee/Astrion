"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  DEFAULT_SEARCH_FILTERS,
  SEARCH_FILTER_OPTIONS,
  getKindLabel,
  getSearchSuggestions,
  searchAerospaceEntries,
  type SearchEntry,
  type SearchKindFilter,
  type SearchSort,
} from "@/lib/aerospaceSearch";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { CategoryGlyph } from "./CategoryGlyph";

const KIND_OPTIONS: readonly SearchKindFilter[] = [
  "all",
  "object",
  "mission",
  "component",
  "satellite",
  "organization",
];

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "operational", label: "Operational" },
  { value: "in-development", label: "In development" },
  { value: "planned", label: "Planned" },
  { value: "historical", label: "Historical / inactive" },
] as const;

const ERA_OPTIONS = [
  { value: "all", label: "All eras" },
  { value: "current", label: "Current" },
  { value: "historical", label: "Historical" },
  { value: "planned", label: "Planned / future" },
] as const;

const SORT_OPTIONS: readonly { value: SearchSort; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "name", label: "Name A–Z" },
  { value: "newest", label: "Newest first" },
];

const QUICK_QUERIES = ["Perseverance", "Starship", "X-59", "International Space Station", "Falcon 9", "Saturn V"];

const SELECT_CLASSES =
  "h-10 w-full rounded-md border border-line-strong bg-[#070d18] px-2.5 text-xs text-frost outline-none transition-colors focus:border-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal";

const PAGE_SIZE = 24;

function glyphKind(entry: SearchEntry) {
  if (entry.kind === "object") {
    return entry.category as "spacecraft" | "launch-vehicle" | "aircraft" | "station" | "planetary-system";
  }
  return entry.kind;
}

function statusTone(status: SearchEntry["status"]): BadgeTone {
  if (status === "operational") return "signal";
  if (status === "planned" || status === "in-development") return "warn";
  return "neutral";
}

export interface AerospaceSearchProps {
  readonly initialQuery?: string;
  readonly initialKind?: SearchKindFilter;
  readonly initialCategory?: string;
  readonly initialStatus?: (typeof STATUS_OPTIONS)[number]["value"];
}

export function AerospaceSearch({
  initialQuery = "",
  initialKind = "all",
  initialCategory = "all",
  initialStatus = "all",
}: AerospaceSearchProps) {
  const [query, setQuery] = useState(initialQuery);
  const [kind, setKind] = useState<SearchKindFilter>(initialKind);
  const [category, setCategory] = useState(initialCategory);
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]["value"]>(initialStatus);
  const [era, setEra] = useState<(typeof ERA_OPTIONS)[number]["value"]>("all");
  const [manufacturer, setManufacturer] = useState("all");
  const [operator, setOperator] = useState("all");
  const [country, setCountry] = useState("all");
  const [missionCategory, setMissionCategory] = useState("all");
  const [sort, setSort] = useState<SearchSort>("relevance");

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const filterKey = [query, kind, category, status, era, manufacturer, operator, country, missionCategory, sort].join("|");
  const [pageState, setPageState] = useState({ key: filterKey, count: PAGE_SIZE });
  const visibleCount = pageState.key === filterKey ? pageState.count : PAGE_SIZE;

  const suggestions = useMemo(() => getSearchSuggestions(query, 6), [query]);
  const results = useMemo(
    () =>
      searchAerospaceEntries({
        query,
        kind,
        category,
        status,
        era,
        manufacturer,
        operator,
        country,
        missionCategory,
        sort,
      }),
    [query, kind, category, status, era, manufacturer, operator, country, missionCategory, sort],
  );

  const categoriesForKind = SEARCH_FILTER_OPTIONS.categoriesForKind(kind);
  const categoryOptions = categoriesForKind.some((option) => option.value === category)
    ? categoriesForKind
    : [{ value: "all", label: "All categories" }, ...categoriesForKind];

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setShowSuggestions(false);
        setActiveSuggestion(-1);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  function chooseKind(next: SearchKindFilter) {
    setKind(next);
    const valid = SEARCH_FILTER_OPTIONS.categoriesForKind(next).some(
      (option) => option.value === category,
    );
    if (category !== "all" && !valid) setCategory("all");
  }

  function chooseSuggestion(entry: SearchEntry) {
    setQuery(entry.title);
    setShowSuggestions(false);
    setActiveSuggestion(-1);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!showSuggestions && suggestions.length > 0 && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setShowSuggestions(true);
      setActiveSuggestion(0);
      return;
    }
    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setActiveSuggestion((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setActiveSuggestion((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === "Enter") {
      if (showSuggestions && activeSuggestion >= 0 && suggestions[activeSuggestion]) {
        event.preventDefault();
        chooseSuggestion(suggestions[activeSuggestion]);
      } else {
        setShowSuggestions(false);
      }
    } else if (event.key === "Escape") {
      setShowSuggestions(false);
      setActiveSuggestion(-1);
    }
  }

  function resetFilters() {
    setQuery(DEFAULT_SEARCH_FILTERS.query);
    setKind(DEFAULT_SEARCH_FILTERS.kind);
    setCategory(DEFAULT_SEARCH_FILTERS.category);
    setStatus(DEFAULT_SEARCH_FILTERS.status);
    setEra(DEFAULT_SEARCH_FILTERS.era);
    setManufacturer(DEFAULT_SEARCH_FILTERS.manufacturer);
    setOperator(DEFAULT_SEARCH_FILTERS.operator);
    setCountry(DEFAULT_SEARCH_FILTERS.country);
    setMissionCategory(DEFAULT_SEARCH_FILTERS.missionCategory);
    setSort(DEFAULT_SEARCH_FILTERS.sort);
  }

  const hasActiveFilters =
    Boolean(query.trim()) ||
    kind !== "all" ||
    category !== "all" ||
    status !== "all" ||
    era !== "all" ||
    manufacturer !== "all" ||
    operator !== "all" ||
    country !== "all" ||
    missionCategory !== "all";

  const advancedActiveCount = [manufacturer, operator, country, missionCategory].filter(
    (value) => value !== "all",
  ).length;

  const visibleResults = results.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      <div ref={containerRef} className="rounded-xl border border-line/80 bg-panel/70 p-4 sm:p-5">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setShowSuggestions(false);
          }}
          className="relative"
        >
          <label htmlFor="aerospace-search-input" className="block text-xs font-medium text-mist">
            Search the aerospace database
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <input
                id="aerospace-search-input"
                type="search"
                role="combobox"
                aria-expanded={showSuggestions && suggestions.length > 0}
                aria-controls="aerospace-search-suggestions"
                aria-autocomplete="list"
                aria-activedescendant={
                  activeSuggestion >= 0 ? `aerospace-suggestion-${activeSuggestion}` : undefined
                }
                autoComplete="off"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setShowSuggestions(true);
                  setActiveSuggestion(-1);
                }}
                onFocus={() => {
                  if (query.trim().length >= 2) setShowSuggestions(true);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Try Perseverance, Starship, JWST, Falcon 9, NASA…"
                className="h-11 w-full rounded-md border border-line-strong bg-[#070d18] px-3.5 pr-10 text-sm text-frost placeholder:text-dim/80 outline-none transition-colors focus:border-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setShowSuggestions(false);
                  }}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-dim transition-colors hover:bg-white/[0.05] hover:text-frost"
                >
                  ×
                </button>
              ) : null}

              {showSuggestions && suggestions.length > 0 ? (
                <ul
                  id="aerospace-search-suggestions"
                  role="listbox"
                  aria-label="Search suggestions"
                  className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 max-h-80 overflow-auto rounded-lg border border-line-strong bg-[#080f1c] p-1.5 shadow-2xl shadow-black/50"
                >
                  {suggestions.map((suggestion, index) => (
                    <li
                      key={suggestion.id}
                      id={`aerospace-suggestion-${index}`}
                      role="option"
                      aria-selected={index === activeSuggestion}
                    >
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => chooseSuggestion(suggestion)}
                        className={`flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left transition-colors ${
                          index === activeSuggestion
                            ? "bg-signal/[0.12] text-frost"
                            : "text-mist hover:bg-white/[0.04] hover:text-frost"
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-sm">{suggestion.title}</span>
                          <span className="block truncate text-[11px] text-dim">
                            {suggestion.kindLabel} · {suggestion.categoryLabel}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-dim">
                          {suggestion.kindLabel}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <Button type="submit" size="md" className="h-11">
              Search
            </Button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-dim">Try</span>
          {QUICK_QUERIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setQuery(item);
                setShowSuggestions(false);
              }}
              className="rounded-full border border-line bg-white/[0.02] px-2.5 py-1 text-[11px] text-mist transition-colors hover:border-signal/50 hover:text-signal-strong"
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-5 border-t border-line/70 pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by content type">
            {KIND_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => chooseKind(option)}
                aria-pressed={kind === option}
                className={`rounded-md border px-3 py-1.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal ${
                  kind === option
                    ? "border-signal/60 bg-signal/[0.12] text-signal-strong"
                    : "border-line bg-white/[0.02] text-mist hover:border-line-strong hover:text-frost"
                }`}
              >
                {getKindLabel(option)}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-mist">Category</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={SELECT_CLASSES}
              >
                <option value="all">All categories</option>
                {categoryOptions
                  .filter((option) => option.value !== "all")
                  .map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-mist">
                Operational status
              </span>
              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value as (typeof STATUS_OPTIONS)[number]["value"])
                }
                className={SELECT_CLASSES}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-mist">
                Historical vs current
              </span>
              <select
                value={era}
                onChange={(event) =>
                  setEra(event.target.value as (typeof ERA_OPTIONS)[number]["value"])
                }
                className={SELECT_CLASSES}
              >
                {ERA_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-mist">Sort</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SearchSort)}
                className={SELECT_CLASSES}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <details className="mt-4 rounded-lg border border-line/70 bg-white/[0.015]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-medium text-mist transition-colors hover:text-frost">
              <span>
                Advanced filters
                {advancedActiveCount > 0 ? (
                  <span className="ml-2 rounded-full border border-signal/30 bg-signal/[0.08] px-2 py-0.5 font-mono text-[10px] text-signal">
                    {advancedActiveCount} active
                  </span>
                ) : null}
              </span>
              <span className="font-mono text-[10px] text-dim">manufacturer · operator · country</span>
            </summary>
            <div className="grid gap-3 border-t border-line/70 p-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-mist">Manufacturer</span>
                <select
                  value={manufacturer}
                  onChange={(event) => setManufacturer(event.target.value)}
                  className={SELECT_CLASSES}
                >
                  <option value="all">All manufacturers</option>
                  {SEARCH_FILTER_OPTIONS.manufacturers.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-mist">Operator</span>
                <select
                  value={operator}
                  onChange={(event) => setOperator(event.target.value)}
                  className={SELECT_CLASSES}
                >
                  <option value="all">All operators</option>
                  {SEARCH_FILTER_OPTIONS.operators.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-mist">Country / region</span>
                <select
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                  className={SELECT_CLASSES}
                >
                  <option value="all">All countries / regions</option>
                  {SEARCH_FILTER_OPTIONS.countries.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-medium text-mist">Mission category</span>
                <select
                  value={missionCategory}
                  onChange={(event) => setMissionCategory(event.target.value)}
                  className={SELECT_CLASSES}
                >
                  <option value="all">All mission categories</option>
                  {SEARCH_FILTER_OPTIONS.missionCategories.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </details>

          {hasActiveFilters ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs text-signal underline decoration-signal/40 underline-offset-4 transition-colors hover:text-signal-strong"
              >
                Reset all filters
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-mist" role="status" aria-live="polite">
          {results.length} {results.length === 1 ? "result" : "results"}
          {results.length > visibleCount ? ` · showing first ${visibleCount}` : ""}
        </p>
        <p className="text-[11px] text-dim">
          Object status reflects the latest cited source; components and organizations have no
          operational status.
        </p>
      </div>

      {results.length === 0 ? (
        <div className="rounded-xl border border-line/80 bg-panel/60 px-5 py-10 text-center">
          <p className="text-base font-medium text-frost">No matching records</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-mist">
            Try a broader query, choose another content type, or reset the filters. Historical and
            planned systems are included and labeled.
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={resetFilters} className="mt-4">
            Reset all filters
          </Button>
        </div>
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visibleResults.map((entry) => (
              <li key={entry.id}>
                <Link
                  href={entry.href}
                  className="group flex h-full flex-col rounded-xl border border-line/80 bg-panel/70 p-4 transition-colors hover:border-signal/45 hover:bg-panel-raised/70"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line-strong bg-white/[0.02] text-signal">
                        <CategoryGlyph kind={glyphKind(entry)} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.13em] text-dim">
                          {entry.kindLabel} · {entry.categoryLabel}
                        </p>
                        <h2 className="mt-1 text-[15px] font-medium leading-5 tracking-[-0.01em] text-frost transition-colors group-hover:text-signal-strong">
                          {entry.title}
                        </h2>
                      </div>
                    </div>
                    {entry.statusLabel ? (
                      <Badge tone={statusTone(entry.status)} className="shrink-0">
                        {entry.statusLabel}
                      </Badge>
                    ) : null}
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-mist">
                    {entry.description}
                  </p>

                  {entry.technicalSummary.length > 0 ? (
                    <ul className="mt-3 space-y-1 border-t border-line/60 pt-2.5 text-[11px] leading-5 text-dim">
                      {entry.technicalSummary.slice(0, 2).map((line) => (
                        <li key={line} className="truncate">
                          {line}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {entry.missionNames.length > 0 ? (
                    <p className="mt-2 text-[11px] leading-5 text-mist">
                      <span className="text-dim">Missions: </span>
                      {entry.missionNames.slice(0, 2).join(" · ")}
                      {entry.missionNames.length > 2 ? ` +${entry.missionNames.length - 2}` : ""}
                    </p>
                  ) : null}

                  <span className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs">
                    <span className="text-dim">
                      {entry.era === "historical"
                        ? "Historical"
                        : entry.era === "planned"
                          ? "Planned"
                          : entry.era === "current"
                            ? "Current"
                            : "Reference record"}
                    </span>
                    <span className="font-medium text-signal transition-colors group-hover:text-signal-strong">
                      Open profile →
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {visibleCount < results.length ? (
            <div className="flex justify-center">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPageState({ key: filterKey, count: visibleCount + PAGE_SIZE })}
              >
                Show more results ({results.length - visibleCount} remaining)
              </Button>
            </div>
          ) : null}
        </>
      )}

      <p className="text-xs leading-5 text-dim">
        No licensed photographs or verified 3D models are bundled in the search index. Cards use
        schematic glyphs. Object records link to full profiles; satellite profiles open in the
        existing Discover explorer.
      </p>
    </div>
  );
}
