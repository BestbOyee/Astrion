import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AEROSPACE_OBJECTS, CATEGORY_META, OBJECT_BY_SLUG } from "@/content/aerospace";
import { ObjectProfile } from "@/components/aerospace/ObjectProfile";

export function generateStaticParams() {
  return AEROSPACE_OBJECTS.map((object) => ({ slug: object.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const object = OBJECT_BY_SLUG.get(slug);
  if (!object) return { title: "Aerospace object" };
  return {
    title: `${object.name} — ${CATEGORY_META[object.category].label}`,
    description: object.purpose,
  };
}

export default async function AerospaceObjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const object = OBJECT_BY_SLUG.get(slug);
  if (!object) notFound();
  return <ObjectProfile object={object} />;
}
