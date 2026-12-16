import Link from "next/link";
import {
  getAvailabilitySummary,
  type PlatformSection,
} from "@/content/sections";
import { buttonClasses } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { Panel } from "@/components/ui/Panel";
import { SectionLabel } from "@/components/ui/SectionLabel";

interface PlannedSectionViewProps {
  section: PlatformSection;
}

/**
 * Honest placeholder for sections that are mapped but not built yet.
 * It explains what is planned and points to the live Explore experience.
 */
export function PlannedSectionView({ section }: PlannedSectionViewProps) {
  return (
    <div className="page-glow">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_0.72fr] lg:gap-16">
          <div>
            <SectionLabel index={section.index}>Platform section</SectionLabel>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
              <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl">
                {section.name}
              </h1>
              <Badge tone="warn">In development</Badge>
            </div>

            <p className="mt-5 max-w-2xl text-lg leading-8 text-mist">
              {section.summary}
            </p>

            <div className="mt-9 max-w-2xl rounded-xl border border-solar/25 bg-solar/[0.045] p-5 sm:p-6">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-solar">
                Not available yet
              </p>
              <p className="mt-3 text-sm leading-6 text-mist">
                This section is planned, not built. {getAvailabilitySummary()}{" "}
                This page exists so that navigation is complete and the current
                scope is clear.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/explore" className={buttonClasses({ size: "md" })}>
                  Open Explore
                  <ArrowUpRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/"
                  className={buttonClasses({ variant: "secondary" })}
                >
                  Back to home
                </Link>
              </div>
            </div>
          </div>

          <aside aria-label={`${section.name} plans`} className="lg:pt-1">
            <Panel className="p-6 sm:p-7">
              <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-dim">
                Planned capabilities
              </h2>
              <ol className="mt-5 divide-y divide-line/60">
                {section.capabilities.map((capability, index) => (
                  <li
                    key={capability}
                    className="flex gap-4 py-4 first:pt-0 last:pb-0"
                  >
                    <span className="pt-0.5 font-mono text-[11px] text-dim">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm leading-6 text-mist">
                      {capability}
                    </span>
                  </li>
                ))}
              </ol>
            </Panel>
            <p className="mt-4 text-xs leading-5 text-dim">
              Plans describe the intended scope of this section. They are not a
              delivery schedule.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
