"use client";

import { useSearchParams } from "next/navigation";
import { AerospaceSearch } from "./AerospaceSearch";
import type { SearchKindFilter } from "@/lib/aerospaceSearch";

const VALID_KINDS: readonly SearchKindFilter[] = [
  "all",
  "object",
  "mission",
  "component",
  "satellite",
  "organization",
];

const VALID_STATUSES = ["all", "operational", "in-development", "planned", "historical"] as const;
type StatusValue = (typeof VALID_STATUSES)[number];

export function SearchPageClient() {
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const kindParam = params.get("kind");
  const kind: SearchKindFilter = VALID_KINDS.includes(kindParam as SearchKindFilter)
    ? (kindParam as SearchKindFilter)
    : "all";
  const category = params.get("category") ?? "all";
  const statusParam = params.get("status");
  const status: StatusValue = VALID_STATUSES.includes(statusParam as StatusValue)
    ? (statusParam as StatusValue)
    : "all";

  return (
    <AerospaceSearch
      key={`${query}|${kind}|${category}|${status}`}
      initialQuery={query}
      initialKind={kind}
      initialCategory={category}
      initialStatus={status}
    />
  );
}
