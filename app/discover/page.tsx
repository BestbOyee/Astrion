import type { Metadata } from "next";
import { PlannedSectionView } from "@/components/layout/PlannedSectionView";
import { requirePlannedSection } from "@/content/sections";

const section = requirePlannedSection("discover");

export const metadata: Metadata = {
  title: section.name,
  description: section.summary,
};

export default function DiscoverPage() {
  return <PlannedSectionView section={section} />;
}
