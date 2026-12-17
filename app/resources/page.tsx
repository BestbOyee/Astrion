import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon, ChevronDownIcon } from "@/components/ui/Icons";
import {
  RESOURCE_CATEGORIES,
  RESOURCE_COUNT,
  RESOURCES_REVIEWED,
} from "@/content/resources";

export const metadata: Metadata = {
  title: "Free orbital mechanics and aerospace resources",
  description:
    "A curated index of free textbooks, lecture notes, courses, NASA and JPL reference data, and technical reports on orbital mechanics, with access notes and links to related ASTRION lessons and labs.",
};

const CURATION_NOTES = [
  {
    label: "What is included",
    body: "Resources that are free to read without payment, directly relevant to orbital mechanics or space engineering, and hosted by universities, NASA/JPL, or open-education publishers. Paid textbooks and subscription-only courses are left out.",
  },
  {
    label: "How links were checked",
    body: "Each address was opened during the review. Access notes describe what the page or report offered at that time; publishers can move files or change features later.",
  },
  {
    label: "How to use the index",
    body: "Start from a lesson or lab question, then open a matching resource here. Related links on every card point back to the ASTRION page where the topic is applied.",
  },
] as const;

export default function ResourcesPage() {
  return (
    <div className="page-glow border-b border-line/60">
      <div className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12 lg:py-14">
        <header className="mb-7 flex flex-col gap-5 lg:mb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <div className="max-w-3xl">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-signal">
              Explore
              <span className="px-2 text-dim" aria-hidden="true">
                /
              </span>
              <span className="text-mist">Resources</span>
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
              <h1 className="text-3xl font-semibold tracking-[-0.035em] text-frost sm:text-4xl lg:text-[2.7rem]">
                Free aerospace learning resources
              </h1>
              <Badge tone="signal">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-signal"
                />
                Curated and sourced
              </Badge>
            </div>
            <p className="mt-4 max-w-2xl text-base leading-7 text-mist">
              A short, checked index of free books, lecture notes, courses,
              NASA and JPL reference data, and technical reports. Every entry
              says how to access it and links to the ASTRION lesson, lab, or
              mission page where the topic is applied.
            </p>
          </div>

          <div className="flex max-w-lg flex-col items-start gap-2 lg:items-end lg:text-right">
            <Badge tone="signal">
              {RESOURCE_COUNT} free resources · {RESOURCE_CATEGORIES.length}{" "}
              categories
            </Badge>
            <p className="text-xs leading-5 text-dim">
              Links open on external sites in a new tab. Checked{" "}
              {RESOURCES_REVIEWED}.
            </p>
          </div>
        </header>

        <details className="group mb-8 rounded-2xl border border-line/80 bg-panel/60">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-frost transition-colors hover:bg-white/[0.025] sm:px-6">
            How this index is curated
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <div className="grid gap-4 border-t border-line/60 p-4 sm:grid-cols-3 sm:p-5">
            {CURATION_NOTES.map((note) => (
              <section key={note.label} aria-label={note.label}>
                <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-signal">
                  {note.label}
                </h2>
                <p className="mt-2 text-sm leading-6 text-mist">{note.body}</p>
              </section>
            ))}
          </div>
        </details>

        <div className="space-y-12 sm:space-y-14">
          {RESOURCE_CATEGORIES.map((category) => (
            <section
              key={category.id}
              id={`category-${category.id}`}
              aria-labelledby={`${category.id}-heading`}
              className="scroll-mt-24"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                {category.index} / Free collection
              </p>
              <h2
                id={`${category.id}-heading`}
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
              >
                {category.name}
              </h2>
              <p className="mt-3 max-w-3xl text-[15px] leading-7 text-mist">
                {category.description}
              </p>

              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {category.items.map((item) => (
                  <li key={item.id} className="min-w-0">
                    <article
                      aria-labelledby={`resource-${item.id}`}
                      className="flex h-full flex-col rounded-2xl border border-line/80 bg-panel/70 p-5 sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-mono text-[10px] uppercase leading-5 tracking-[0.14em] text-dim">
                          {item.source}
                        </p>
                        <Badge
                          tone="neutral"
                          className="shrink-0 whitespace-nowrap"
                        >
                          {item.access}
                        </Badge>
                      </div>

                      <h3
                        id={`resource-${item.id}`}
                        className="mt-2 text-lg font-semibold leading-snug tracking-[-0.015em] text-frost"
                      >
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-6 text-mist">
                        {item.description}
                      </p>

                      <ul
                        aria-label="Topics"
                        className="mt-4 flex flex-wrap gap-1.5"
                      >
                        {item.topics.map((topic) => (
                          <li
                            key={topic}
                            className="rounded border border-line/70 bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] leading-4 text-dim"
                          >
                            {topic}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto pt-5">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className={buttonClasses({
                            variant: "secondary",
                            size: "sm",
                          })}
                        >
                          {item.linkLabel}
                          <ArrowUpRightIcon className="h-4 w-4" />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </div>

                      <div className="mt-4 border-t border-line/60 pt-3.5">
                        <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-dim">
                          Related in ASTRION
                        </p>
                        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
                          {item.related.map((link) => (
                            <li key={link.href}>
                              <Link
                                href={link.href}
                                className="text-xs font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section
          aria-labelledby="resources-notes-heading"
          className="mt-12 scroll-mt-24 border-t border-line/60 pt-10 sm:mt-14"
        >
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                Using this index
              </p>
              <h2
                id="resources-notes-heading"
                className="mt-2.5 text-2xl font-semibold tracking-[-0.025em] text-frost sm:text-[1.75rem]"
              >
                What this page does and does not do
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-4 text-sm leading-6 text-mist marker:text-dim">
                <li>
                  <span className="font-medium text-frost">
                    No hosting or tracking.
                  </span>{" "}
                  ASTRION does not fetch, mirror, or store these resources.
                  Buttons and titles go straight to the provider&apos;s site in
                  a new tab.
                </li>
                <li>
                  <span className="font-medium text-frost">
                    Access can change.
                  </span>{" "}
                  Access labels describe the review in {RESOURCES_REVIEWED}.
                  Some sites use cookies or offer extra features behind a free
                  account, so check each provider&apos;s current terms.
                </li>
                <li>
                  <span className="font-medium text-frost">
                    Independent project.
                  </span>{" "}
                  ASTRION is not affiliated with or endorsed by NASA, JPL, MIT
                  OpenCourseWare, OpenStax, the University of Connecticut, the
                  University of Florida, or other providers listed here.
                </li>
                <li>
                  <span className="font-medium text-frost">
                    Depth varies.
                  </span>{" "}
                  Items range from introductory chapters to graduate lecture
                  notes and specialist reports. The topics and descriptions
                  help you pick a level that fits the question you are
                  investigating.
                </li>
              </ul>
            </div>

            <aside
              aria-label="Apply the resources in ASTRION"
              className="rounded-2xl border border-line/80 bg-panel/70 p-5 lg:h-fit"
            >
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-dim">
                Put the resources to work
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <Link
                  href="/experiment/orbital-mechanics"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Orbital mechanics lab
                </Link>
                <Link
                  href="/learn/elliptical-orbits"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Lesson 03: Elliptical orbits
                </Link>
                <Link
                  href="/experiment"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Circular orbit lab
                </Link>
                <Link
                  href="/discover"
                  className={buttonClasses({ variant: "secondary", size: "sm" })}
                >
                  Discover real missions
                </Link>
              </div>
              <p className="mt-4 text-xs leading-5 text-dim">
                Read a derivation, test the idea in a lab, then compare it with
                real mission data and reports.
              </p>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
