import Link from "next/link";
import type { ComponentType } from "react";
import {
  getAvailabilitySummary,
  SECTIONS,
  type SectionId,
} from "@/content/sections";
import { Badge } from "@/components/ui/Badge";
import {
  ArrowUpRightIcon,
  BookOpenIcon,
  ChallengeIcon,
  CompassIcon,
  FlaskIcon,
  LibraryIcon,
  OrbitIcon,
  RocketIcon,
  type IconProps,
} from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";

const SECTION_ICONS: Record<SectionId, ComponentType<IconProps>> = {
  explore: OrbitIcon,
  learn: BookOpenIcon,
  experiment: FlaskIcon,
  challenges: ChallengeIcon,
  discover: CompassIcon,
  aerospace: RocketIcon,
  resources: LibraryIcon,
};

export function PlatformMap() {
  const hasPlannedSections = SECTIONS.some(
    (section) => section.status === "planned",
  );

  return (
    <section
      id="platform"
      aria-labelledby="platform-heading"
      className="scroll-mt-16 border-y border-line/60 bg-[#050a12]/70"
    >
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <SectionLabel>The platform</SectionLabel>
            <h2
              id="platform-heading"
              className="mt-5 text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-frost sm:text-4xl"
            >
              One lab. Seven connected sections.
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-mist">
              The four-step journey above is the recommended path. Each of the
              seven sections has a distinct job: explore systems, learn
              principles, run experiments, solve design problems, study real
              missions, connect aerospace objects and find open resources.
            </p>
            <p className="mt-4 text-sm leading-6 text-dim">
              {getAvailabilitySummary()}
              {hasPlannedSections
                ? " Sections still in development are labeled clearly."
                : " Every section is available now."}
            </p>
          </div>

          <ol className="border-t border-line/70">
            {SECTIONS.map((section) => {
              const SectionIcon = SECTION_ICONS[section.id];
              const isLive = section.status === "live";

              return (
                <li key={section.id} className="border-b border-line/70">
                  <Link
                    href={section.href}
                    className="group -mx-2 grid grid-cols-[auto_1fr_auto] items-start gap-4 rounded-md px-2 py-5 transition-colors hover:bg-white/[0.025] sm:-mx-3 sm:gap-5 sm:px-3"
                  >
                    <span className="mt-1 font-mono text-[11px] tabular-nums text-dim">
                      {section.index}
                    </span>

                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <span className="text-lg font-medium tracking-[-0.01em] text-frost">
                          {section.name}
                        </span>
                        {isLive ? (
                          <Badge tone="signal">
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-signal"
                            />
                            Available now
                          </Badge>
                        ) : (
                          <Badge tone="neutral">In development</Badge>
                        )}
                      </span>
                      <span className="mt-1.5 block max-w-xl text-sm leading-6 text-mist">
                        {section.summary}
                      </span>
                    </span>

                    <span className="mt-1.5 flex items-center gap-2 text-dim transition-colors group-hover:text-signal">
                      <SectionIcon className="hidden h-[18px] w-[18px] sm:block" />
                      <ArrowUpRightIcon className="h-4 w-4" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
