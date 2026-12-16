import type { Metadata } from "next";
import { PlannedSectionView } from "@/components/layout/PlannedSectionView";
import { requirePlannedSection } from "@/content/sections";

const section = requirePlannedSection("resources");

export const metadata: Metadata = {
  title: section.name,
  description: section.summary,
};

export default function ResourcesPage() {
  return <PlannedSectionView section={section} />;
}
