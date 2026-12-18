import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JourneyNav } from "@/components/journey/JourneyNav";
import { PathwayExperience } from "@/components/pathways/PathwayExperience";
import { Badge } from "@/components/ui/Badge";
import {
  PATHWAYS,
  getPathwayBySlug,
} from "@/content/pathways";

interface PathwayPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PATHWAYS.map((pathway) => ({ slug: pathway.slug }));
}

export async function generateMetadata({
  params,
}: PathwayPageProps): Promise<Metadata> {
  const { slug } = await params;
  const pathway = getPathwayBySlug(slug);
  if (!pathway) return { title: "Pathway not found" };

  return {
    title: pathway.title,
    description: pathway.summary,
  };
}

export default async function PathwayPage({ params }: PathwayPageProps) {
  const { slug } = await params;
  const pathway = getPathwayBySlug(slug);
  if (!pathway) notFound();

  return (
    <div className="page-glow border-b border-line/60">
      <div className="page-shell">
        <header className="max-w-3xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-signal">
            <Link
              href="/learn"
              className="transition-colors hover:text-signal-strong"
            >
              Learn
            </Link>
            <span className="px-2 text-dim" aria-hidden="true">
              /
            </span>
            <Link
              href="/learn/pathways"
              className="transition-colors hover:text-signal-strong"
            >
              Guided pathways
            </Link>
            <span className="px-2 text-dim" aria-hidden="true">
              /
            </span>
            <span className="text-mist">Pathway {pathway.index}</span>
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <h1 className="page-title">{pathway.title}</h1>
            <Badge tone="signal">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-signal"
              />
              Guided pathway
            </Badge>
          </div>

          <p className="page-lede">{pathway.summary}</p>

          <ul aria-label="Pathway details" className="mt-5 flex flex-wrap gap-2">
            {[
              pathway.level,
              `About ${pathway.estimatedMinutes} minutes`,
              `${pathway.steps.length} steps`,
              "Progress saved locally",
            ].map((item) => (
              <li
                key={item}
                className="rounded-full border border-line-strong px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-dim"
              >
                {item}
              </li>
            ))}
          </ul>
        </header>

        <div className="mt-8">
          <PathwayExperience pathway={pathway} />
        </div>

        <JourneyNav current="learn" />
      </div>
    </div>
  );
}
