import Link from "next/link";
import { ORBITAL_MECHANICS_PATH } from "@/content/lessons";
import { getPathwayForLesson } from "@/content/pathways";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/Icons";

interface LearningPathProps {
  /** Matches one of the live lesson ids in `ORBITAL_MECHANICS_PATH`. */
  currentLessonId: string;
}

/**
 * Side rail that shows the current lesson, other available lessons, and
 * clearly marked future lessons.
 */
export function LearningPath({ currentLessonId }: LearningPathProps) {
  const pathway = getPathwayForLesson(currentLessonId);

  return (
    <aside
      id="learning-path"
      aria-label="Learning path"
      className="scroll-mt-24 lg:sticky lg:top-24 lg:h-fit"
    >
      <div className="surface-card p-5">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-dim">
          Learning path
        </p>
        <h2 className="mt-2 text-base font-medium tracking-[-0.01em] text-frost">
          Orbital mechanics
        </h2>

        <ol className="mt-4 space-y-2.5">
          {ORBITAL_MECHANICS_PATH.map((item) => {
            const isLive = item.status === "live";
            const isCurrent = item.id === currentLessonId;

            return (
              <li
                key={item.id}
                className={cn(
                  "rounded-lg border px-3.5 py-3",
                  isCurrent
                    ? "border-signal/35 bg-signal/[0.06]"
                    : isLive
                      ? "border-line-strong bg-abyss/40"
                      : "border-line/70 bg-abyss/40",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-dim">
                    {item.index}
                  </span>
                  {isCurrent ? (
                    <Badge tone="signal">Current lesson</Badge>
                  ) : isLive ? (
                    <Badge tone="neutral">Available</Badge>
                  ) : (
                    <Badge tone="neutral">Planned</Badge>
                  )}
                </div>
                <p
                  className={cn(
                    "mt-2 text-sm font-medium leading-5",
                    isCurrent
                      ? "text-frost"
                      : isLive
                        ? "text-frost"
                        : "text-mist",
                  )}
                >
                  {isLive && item.href ? (
                    <Link
                      href={item.href}
                      aria-current={isCurrent ? "page" : undefined}
                      className="rounded-sm underline decoration-signal/25 underline-offset-4 transition-colors hover:text-signal hover:decoration-signal"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    item.title
                  )}
                </p>
                <p className="mt-1 text-[11px] leading-5 text-dim">
                  {item.meta}
                </p>
              </li>
            );
          })}
        </ol>

        <p className="mt-4 text-xs leading-5 text-dim">
          Three guided pathways connect these lessons to labs, real missions,
          and engineering decisions.
        </p>
      </div>

      {pathway ? (
        <div className="mt-4 surface-card p-5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
            Guided pathway
          </p>
          <h2 className="mt-2 text-base font-medium tracking-[-0.01em] text-frost">
            {pathway.title}
          </h2>
          <p className="mt-1.5 text-xs leading-5 text-mist">
            This lesson is Step 1 of {pathway.steps.length}. Continue to a lab,
            a real spacecraft or mission, and an engineering application.
          </p>
          <Link
            href={`/learn/pathways/${pathway.slug}`}
            className="mt-3 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
          >
            Open pathway
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      ) : null}

      <div className="mt-4 surface-inset p-4">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-dim">
          Try it next
        </p>
        <ul className="mt-2.5 space-y-2">
          <li>
            <Link
              href="/experiment"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
            >
              Open the circular orbit lab
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </li>
          <li>
            <Link
              href="/experiment#ellipse-lab"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-mist transition-colors hover:text-frost"
            >
              Try the apogee-raising extension
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </li>
          <li>
            <Link
              href="/challenges"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-mist transition-colors hover:text-frost"
            >
              Try the polar orbit challenge
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </li>
          <li>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-mist transition-colors hover:text-frost"
            >
              See the 3D Earth viewport
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </li>
        </ul>
      </div>
    </aside>
  );
}
