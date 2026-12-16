import {
  AEROSPACE_COMPONENTS,
  AEROSPACE_OBJECTS,
  CATEGORY_META,
  COMPONENT_TYPE_META,
  COMPONENT_BY_ID,
  MISSION_BY_ID,
  MISSION_CATEGORY_META,
  MISSIONS,
  MISSION_STATUS_META,
  OBJECT_BY_ID,
  ORGANIZATIONS,
  ORGANIZATION_TYPE_LABEL,
  STATUS_META,
  getCountriesForObject,
  getMissionsForObject,
  getObjectsForComponent,
  getObjectsForOrganization,
  getOrganizationsForObject,
  type AerospaceCategory,
  type ComponentType,
  type EraFilter,
  type MissionCategory,
  type SearchEntryKind,
} from "@/content/aerospace";
import { MISSION_PROFILES, ORBIT_REGIME_LABELS } from "@/content/missions";

export interface SearchEntry {
  readonly id: string;
  readonly sourceId: string;
  readonly kind: SearchEntryKind;
  readonly kindLabel: string;
  readonly slug: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly href: string;
  readonly category: string;
  readonly categoryLabel: string;
  readonly status?: "operational" | "in-development" | "planned" | "historical";
  readonly statusLabel?: string;
  readonly era?: EraFilter;
  readonly manufacturerIds: readonly string[];
  readonly operatorIds: readonly string[];
  readonly countries: readonly string[];
  readonly missionCategories: readonly MissionCategory[];
  readonly missionNames: readonly string[];
  readonly technicalSummary: readonly string[];
  readonly tags: readonly string[];
  readonly searchText: string;
  readonly firstDate: string;
}

export type SearchKindFilter = "all" | SearchEntryKind;
export type SearchSort = "relevance" | "name" | "newest";

export interface SearchFilters {
  readonly query: string;
  readonly kind: SearchKindFilter;
  readonly category: string;
  readonly status: "all" | "operational" | "in-development" | "planned" | "historical";
  readonly era: "all" | EraFilter;
  readonly manufacturer: string;
  readonly operator: string;
  readonly country: string;
  readonly missionCategory: string;
  readonly sort: SearchSort;
}

export const DEFAULT_SEARCH_FILTERS: SearchFilters = {
  query: "",
  kind: "all",
  category: "all",
  status: "all",
  era: "all",
  manufacturer: "all",
  operator: "all",
  country: "all",
  missionCategory: "all",
  sort: "relevance",
};

const KIND_LABELS: Record<SearchEntryKind, string> = {
  object: "Object",
  mission: "Mission",
  component: "Component",
  satellite: "Satellite profile",
  organization: "Organization",
};

const MISSION_STATUS_GROUP: Record<
  string,
  "operational" | "in-development" | "planned" | "historical"
> = {
  active: "operational",
  completed: "historical",
  planned: "planned",
  "in-development": "in-development",
};

function extractFirstDate(value: string): string {
  const match = value.match(/\d{4}-\d{2}-\d{2}/);
  if (match) return match[0];
  const year = value.match(/\d{4}/);
  return year ? `${year[0]}-01-01` : "";
}

function orgNames(ids: readonly string[]): string[] {
  return ids
    .map((id) => ORGANIZATIONS.find((org) => org.id === id)?.name)
    .filter((name): name is string => Boolean(name));
}

function organizationIdsInText(text: string): string[] {
  const lower = text.toLowerCase();
  const ids: string[] = [];
  for (const org of ORGANIZATIONS) {
    const names = [org.name, ...(org.aliases ?? [])];
    if (names.some((name) => lower.includes(name.toLowerCase()))) {
      ids.push(org.id);
    }
  }
  return ids;
}

function joinSearchText(parts: readonly (string | undefined | null)[]): string {
  return parts
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(" ")
    .toLowerCase();
}

function buildObjectEntry(object: (typeof AEROSPACE_OBJECTS)[number]): SearchEntry {
  const missions = getMissionsForObject(object.id);
  const missionNames = missions.map((mission) => mission.name);
  const organizations = getOrganizationsForObject(object);
  const components = AEROSPACE_COMPONENTS.filter((component) =>
    component.usedOnObjectIds.includes(object.id),
  );
  const technicalSummary = [
    object.subtype,
    ...object.specs.slice(0, 2).map((spec) => `${spec.label}: ${spec.value}`),
  ];

  return {
    id: `object:${object.id}`,
    sourceId: object.id,
    kind: "object",
    kindLabel: KIND_LABELS.object,
    slug: object.slug,
    title: object.name,
    subtitle: `${CATEGORY_META[object.category].label} · ${object.subtype}`,
    description: object.purpose,
    href: `/aerospace/objects/${object.slug}`,
    category: object.category,
    categoryLabel: CATEGORY_META[object.category].label,
    status: object.status,
    statusLabel: STATUS_META[object.status].label,
    era: STATUS_META[object.status].era,
    manufacturerIds: object.manufacturerIds,
    operatorIds: object.operatorIds,
    countries: getCountriesForObject(object),
    missionCategories: [...new Set(missions.map((mission) => mission.category))],
    missionNames,
    technicalSummary,
    tags: object.tags,
    searchText: joinSearchText([
      object.name,
      ...object.alternateNames,
      object.subtype,
      object.purpose,
      object.description,
      object.operatingEnvironment,
      object.statusDetail,
      ...object.tags,
      ...organizations.map((org) => `${org.name} ${(org.aliases ?? []).join(" ")}`),
      ...missionNames,
      ...components.map((component) => component.name),
    ]),
    firstDate: extractFirstDate(object.firstFlightOrLaunch),
  };
}

function buildMissionEntry(mission: (typeof MISSIONS)[number]): SearchEntry {
  const objects = mission.objectIds
    .map((id) => OBJECT_BY_ID.get(id))
    .filter((object): object is NonNullable<typeof object> => Boolean(object));
  const orgs = mission.organizationIds
    .map((id) => ORGANIZATIONS.find((org) => org.id === id))
    .filter((org): org is NonNullable<typeof org> => Boolean(org));
  const statusGroup = MISSION_STATUS_GROUP[mission.status] ?? "planned";

  return {
    id: `mission:${mission.id}`,
    sourceId: mission.id,
    kind: "mission",
    kindLabel: KIND_LABELS.mission,
    slug: mission.slug,
    title: mission.name,
    subtitle: `${MISSION_CATEGORY_META[mission.category].label} · ${mission.destination}`,
    description: mission.statusDetail,
    href: `/aerospace/missions/${mission.slug}`,
    category: mission.category,
    categoryLabel: MISSION_CATEGORY_META[mission.category].label,
    status: statusGroup,
    statusLabel: MISSION_STATUS_META[mission.status].label,
    era:
      statusGroup === "historical"
        ? "historical"
        : statusGroup === "planned"
          ? "planned"
          : "current",
    manufacturerIds: [],
    operatorIds: mission.organizationIds,
    countries: [...new Set(orgs.map((org) => org.country))],
    missionCategories: [mission.category],
    missionNames: [mission.name],
    technicalSummary: [
      `Launch: ${mission.launchDate}`,
      `Destination: ${mission.destination}`,
      `Duration: ${mission.duration}`,
    ],
    tags: mission.tags ?? [],
    searchText: joinSearchText([
      mission.name,
      ...(mission.alternateNames ?? []),
      mission.destination,
      mission.statusDetail,
      mission.results,
      ...mission.objectives,
      ...mission.instruments,
      ...orgs.map((org) => `${org.name} ${(org.aliases ?? []).join(" ")}`),
      ...objects.map((object) => object.name),
      ...(mission.tags ?? []),
    ]),
    firstDate: extractFirstDate(mission.launchDate),
  };
}

function buildComponentEntry(component: (typeof AEROSPACE_COMPONENTS)[number]): SearchEntry {
  const objects = getObjectsForComponent(component);
  const missionNames = [
    ...new Set(
      objects.flatMap((object) =>
        getMissionsForObject(object.id).map((mission) => mission.name),
      ),
    ),
  ];
  const missionCategories = [
    ...new Set(
      objects.flatMap((object) =>
        getMissionsForObject(object.id).map((mission) => mission.category),
      ),
    ),
  ];
  const manufacturerNames = orgNames(component.manufacturerIds);
  const countries = component.manufacturerIds
    .map((id) => ORGANIZATIONS.find((org) => org.id === id)?.country)
    .filter((country): country is string => Boolean(country));

  return {
    id: `component:${component.id}`,
    sourceId: component.id,
    kind: "component",
    kindLabel: KIND_LABELS.component,
    slug: component.slug,
    title: component.name,
    subtitle: COMPONENT_TYPE_META[component.type].label,
    description: component.function,
    href: `/aerospace/components/${component.slug}`,
    category: component.type,
    categoryLabel: COMPONENT_TYPE_META[component.type].label,
    manufacturerIds: component.manufacturerIds,
    operatorIds: [],
    countries: [...new Set(countries)],
    missionCategories,
    missionNames,
    technicalSummary: component.specs.slice(0, 2).map((spec) => `${spec.label}: ${spec.value}`),
    tags: component.tags ?? [],
    searchText: joinSearchText([
      component.name,
      component.function,
      component.operatingPrinciple,
      ...component.specs.flatMap((spec) => [spec.label, spec.value]),
      ...manufacturerNames,
      ...objects.map((object) => object.name),
      ...missionNames,
      ...(component.tags ?? []),
    ]),
    firstDate: "",
  };
}

function buildOrganizationEntry(org: (typeof ORGANIZATIONS)[number]): SearchEntry {
  const objects = getObjectsForOrganization(org.id);
  const missions = MISSIONS.filter((mission) => mission.organizationIds.includes(org.id));
  const components = AEROSPACE_COMPONENTS.filter((component) =>
    component.manufacturerIds.includes(org.id),
  );

  return {
    id: `organization:${org.id}`,
    sourceId: org.id,
    kind: "organization",
    kindLabel: KIND_LABELS.organization,
    slug: org.slug,
    title: org.name,
    subtitle: `${ORGANIZATION_TYPE_LABEL[org.type]} · ${org.country}`,
    description: org.description,
    href: `/aerospace/organizations/${org.slug}`,
    category: org.type,
    categoryLabel: ORGANIZATION_TYPE_LABEL[org.type],
    countries: [org.country],
    manufacturerIds: org.type === "manufacturer" ? [org.id] : [],
    operatorIds: org.type === "operator" ? [org.id] : [],
    missionCategories: [...new Set(missions.map((mission) => mission.category))],
    missionNames: missions.map((mission) => mission.name),
    technicalSummary: [
      `Type: ${ORGANIZATION_TYPE_LABEL[org.type]}`,
      `Country: ${org.country}`,
      `Linked objects: ${objects.length}`,
    ],
    tags: [org.type, org.country, ...(org.aliases ?? [])],
    searchText: joinSearchText([
      org.name,
      ...(org.aliases ?? []),
      org.description,
      org.country,
      ORGANIZATION_TYPE_LABEL[org.type],
      ...objects.map((object) => object.name),
      ...missions.map((mission) => mission.name),
      ...components.map((component) => component.name),
    ]),
    firstDate: "",
  };
}

function buildSatelliteEntry(profile: (typeof MISSION_PROFILES)[number]): SearchEntry {
  const operatorIds = organizationIdsInText(profile.operator);
  const orgs = operatorIds
    .map((id) => ORGANIZATIONS.find((org) => org.id === id))
    .filter((org): org is NonNullable<typeof org> => Boolean(org));
  const year = extractFirstDate(profile.launchLabel);

  return {
    id: `satellite:${profile.id}`,
    sourceId: profile.id,
    kind: "satellite",
    kindLabel: KIND_LABELS.satellite,
    slug: profile.id,
    title: profile.name,
    subtitle: `${ORBIT_REGIME_LABELS[profile.regime]} · ${profile.purpose}`,
    description: profile.summary,
    href: `/discover#mission-${profile.id}`,
    category: "satellite",
    categoryLabel: "Satellite profile (Discover)",
    manufacturerIds: [],
    operatorIds,
    countries: [...new Set(orgs.map((org) => org.country))],
    missionCategories:
      profile.purpose === "Earth observation" || profile.purpose === "Weather"
        ? ["earth-observation"]
        : profile.purpose === "Human spaceflight"
          ? ["human-spaceflight"]
          : profile.purpose === "Astronomy"
            ? ["astrophysics"]
            : [],
    missionNames: [profile.name],
    technicalSummary: [
      `Orbit: ${ORBIT_REGIME_LABELS[profile.regime]}`,
      `Model altitude: ${profile.altitudeKm} km`,
      `Inclination: ${profile.inclinationDeg}°`,
    ],
    tags: [profile.purpose, profile.regime, "satellite"],
    searchText: joinSearchText([
      profile.name,
      profile.operator,
      profile.status,
      profile.summary,
      profile.purpose,
      profile.regime,
      ORBIT_REGIME_LABELS[profile.regime],
      "satellite",
      ...orgs.map((org) => `${org.name} ${(org.aliases ?? []).join(" ")}`),
    ]),
    firstDate: year,
  };
}

export const SEARCH_ENTRIES: readonly SearchEntry[] = [
  ...AEROSPACE_OBJECTS.map(buildObjectEntry),
  ...MISSIONS.map(buildMissionEntry),
  ...AEROSPACE_COMPONENTS.map(buildComponentEntry),
  ...ORGANIZATIONS.map(buildOrganizationEntry),
  ...MISSION_PROFILES.filter(
    (profile) => !OBJECT_BY_ID.has(profile.id) || !MISSIONS.some((mission) => mission.id === profile.id),
  )
    .filter((profile) => !["iss", "hubble", "landsat-9"].includes(profile.id))
    .map(buildSatelliteEntry),
];

function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function scoreEntry(entry: SearchEntry, tokens: string[], query: string): number | null {
  if (tokens.length === 0) return 0;
  if (!tokens.every((token) => entry.searchText.includes(token))) return null;

  const title = entry.title.toLowerCase();
  const subtitle = entry.subtitle.toLowerCase();
  let score = 10;
  if (title === query) score += 120;
  else if (title.startsWith(query)) score += 70;
  else if (title.includes(query)) score += 45;
  for (const token of tokens) {
    if (title.includes(token)) score += 14;
    if (subtitle.includes(token)) score += 5;
    if (entry.tags.some((tag) => tag.toLowerCase() === token)) score += 8;
  }
  return score;
}

const STATUS_RANK: Record<string, number> = {
  object: 0,
  mission: 1,
  satellite: 2,
  component: 3,
  organization: 4,
};

export function searchAerospaceEntries(
  partial: Partial<SearchFilters> = {},
  entries: readonly SearchEntry[] = SEARCH_ENTRIES,
): SearchEntry[] {
  const filters: SearchFilters = { ...DEFAULT_SEARCH_FILTERS, ...partial };
  const query = filters.query.toLowerCase().trim();
  const tokens = tokenize(query);

  const scored: { entry: SearchEntry; score: number }[] = [];
  for (const entry of entries) {
    if (filters.kind !== "all" && entry.kind !== filters.kind) continue;
    if (filters.category !== "all" && entry.category !== filters.category) continue;
    if (filters.status !== "all" && entry.status !== filters.status) continue;
    if (filters.era !== "all" && entry.era !== filters.era) continue;
    if (filters.manufacturer !== "all" && !entry.manufacturerIds.includes(filters.manufacturer)) {
      continue;
    }
    if (filters.operator !== "all" && !entry.operatorIds.includes(filters.operator)) continue;
    if (filters.country !== "all" && !entry.countries.includes(filters.country)) continue;
    if (
      filters.missionCategory !== "all" &&
      !entry.missionCategories.includes(filters.missionCategory as MissionCategory)
    ) {
      continue;
    }
    const score = scoreEntry(entry, tokens, query);
    if (score === null) continue;
    scored.push({ entry, score });
  }

  scored.sort((a, b) => {
    if (filters.sort === "name") {
      return a.entry.title.localeCompare(b.entry.title);
    }
    if (filters.sort === "newest") {
      const dateCompare = b.entry.firstDate.localeCompare(a.entry.firstDate);
      if (dateCompare !== 0) return dateCompare;
      return a.entry.title.localeCompare(b.entry.title);
    }
    if (b.score !== a.score) return b.score - a.score;
    const kindCompare = STATUS_RANK[a.entry.kind] - STATUS_RANK[b.entry.kind];
    if (kindCompare !== 0) return kindCompare;
    return a.entry.title.localeCompare(b.entry.title);
  });

  return scored.map((item) => item.entry);
}

export function getSearchSuggestions(
  query: string,
  limit = 6,
  entries: readonly SearchEntry[] = SEARCH_ENTRIES,
): SearchEntry[] {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  return searchAerospaceEntries({ query: trimmed, sort: "relevance" }, entries).slice(0, limit);
}

export interface SearchFilterOptions {
  readonly objectCategories: readonly { value: string; label: string }[];
  readonly missionCategories: readonly { value: string; label: string }[];
  readonly componentTypes: readonly { value: string; label: string }[];
  readonly organizationTypes: readonly { value: string; label: string }[];
  readonly satelliteCategories: readonly { value: string; label: string }[];
  readonly manufacturers: readonly { value: string; label: string }[];
  readonly operators: readonly { value: string; label: string }[];
  readonly countries: readonly string[];
  readonly categoriesForKind: (kind: SearchKindFilter) => readonly { value: string; label: string }[];
}

const OBJECT_CATEGORY_OPTIONS = Object.entries(CATEGORY_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const MISSION_CATEGORY_OPTIONS = Object.entries(MISSION_CATEGORY_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const COMPONENT_TYPE_OPTIONS = Object.entries(COMPONENT_TYPE_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const ORGANIZATION_TYPE_OPTIONS = Object.entries(ORGANIZATION_TYPE_LABEL).map(([value, label]) => ({
  value,
  label,
}));

const SATELLITE_CATEGORY_OPTIONS = [{ value: "satellite", label: "Satellite profile (Discover)" }];

const manufacturerIds = new Set<string>();
const operatorIds = new Set<string>();
const countrySet = new Set<string>();
for (const entry of SEARCH_ENTRIES) {
  entry.manufacturerIds.forEach((id) => manufacturerIds.add(id));
  entry.operatorIds.forEach((id) => operatorIds.add(id));
  entry.countries.forEach((country) => countrySet.add(country));
}

export const SEARCH_FILTER_OPTIONS: SearchFilterOptions = {
  objectCategories: OBJECT_CATEGORY_OPTIONS,
  missionCategories: MISSION_CATEGORY_OPTIONS,
  componentTypes: COMPONENT_TYPE_OPTIONS,
  organizationTypes: ORGANIZATION_TYPE_OPTIONS,
  satelliteCategories: SATELLITE_CATEGORY_OPTIONS,
  manufacturers: ORGANIZATIONS.filter((org) => manufacturerIds.has(org.id))
    .map((org) => ({ value: org.id, label: org.name }))
    .sort((a, b) => a.label.localeCompare(b.label)),
  operators: ORGANIZATIONS.filter((org) => operatorIds.has(org.id))
    .map((org) => ({ value: org.id, label: org.name }))
    .sort((a, b) => a.label.localeCompare(b.label)),
  countries: [...countrySet].sort((a, b) => a.localeCompare(b)),
  categoriesForKind: (kind) => {
    if (kind === "object") return OBJECT_CATEGORY_OPTIONS;
    if (kind === "mission") return MISSION_CATEGORY_OPTIONS;
    if (kind === "component") return COMPONENT_TYPE_OPTIONS;
    if (kind === "organization") return ORGANIZATION_TYPE_OPTIONS;
    if (kind === "satellite") return SATELLITE_CATEGORY_OPTIONS;
    return [
      ...OBJECT_CATEGORY_OPTIONS,
      ...SATELLITE_CATEGORY_OPTIONS,
      ...MISSION_CATEGORY_OPTIONS,
      ...COMPONENT_TYPE_OPTIONS,
      ...ORGANIZATION_TYPE_OPTIONS,
    ];
  },
};

export function getSearchEntryByKindAndSource(
  kind: SearchEntryKind,
  sourceId: string,
): SearchEntry | undefined {
  return SEARCH_ENTRIES.find((entry) => entry.kind === kind && entry.sourceId === sourceId);
}

export function getComponentForEntry(entry: SearchEntry) {
  return entry.kind === "component" ? COMPONENT_BY_ID.get(entry.sourceId) : undefined;
}

export function getMissionForEntry(entry: SearchEntry) {
  return entry.kind === "mission" ? MISSION_BY_ID.get(entry.sourceId) : undefined;
}

export function getKindLabel(kind: SearchEntryKind | "all"): string {
  return kind === "all" ? "All results" : KIND_LABELS[kind];
}

export type { AerospaceCategory, ComponentType };
