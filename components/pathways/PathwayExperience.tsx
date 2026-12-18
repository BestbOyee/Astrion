"use client";

import Link from "next/link";
import {
  PATHWAY_STEP_KIND_LABELS,
  type Pathway,
  type PathwayStep,
} from "@/content/pathways";
import { KnowledgeCheck } from "@/components/learn/KnowledgeCheck";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
} from "@/components/ui/Icons";
import { usePathwayProgress } from "@/lib/hooks/usePathwayProgress";
import { withPathwayContext } from "@/lib/pathwayLinks";
import {
  countCompletedSteps,
  getCompletedStepIds,
  getNextIncompleteStep,
} from "@/lib/pathwayProgress";
import { cn } from "@/lib/cn";

function StepTrack({
  pathway,
  completedIds,
  ready,
}: {
  pathway: Pathway;
  completedIds: readonly string[];
  ready: boolean;
}) {
  const completed = new Set(completedIds);
  const nextStep = ready
    ? pathway.steps.find((step) => !completed.has(step.id))
    : undefined;

  return (
    <ol
      aria-label="Pathway progression"
      className="mt-5 grid grid-cols-5 gap-1"
    >
      {pathway.steps.map((step, index) => {
        const done = ready && completed.has(step.id);
        const isNext = ready && nextStep?.id === step.id;
        return (
          <li
            key={step.id}
            className="flex min-w-0 flex-col items-center text-center"
          >
            <div className="flex w-full items-center" aria-hidden="true">
              <span
                className={cn(
                  "h-0.5 flex-1 rounded-full",
                  index === 0
                    ? "bg-transparent"
                    : done || completed.has(pathway.steps[index - 1].id)
                      ? "bg-signal/50"
                      : "bg-line-strong",
                )}
              />
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-medium tabular-nums",
                  done
                    ? "border-ok/50 bg-ok/[0.12] text-ok"
                    : isNext
                      ? "border-signal/60 bg-signal/[0.12] text-signal"
                      : "border-line-strong bg-navy/70 text-dim",
                )}
              >
                {done ? (
                  <CheckIcon className="h-3.5 w-3.5" />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cn(
                  "h-0.5 flex-1 rounded-full",
                  index === pathway.steps.length - 1
                    ? "bg-transparent"
                    : done
                      ? "bg-signal/50"
                      : "bg-line-strong",
                )}
              />
            </div>
            <span className="mt-2 hidden max-w-full text-[11px] leading-4 text-dim sm:block">
              {step.shortLabel}
            </span>
            <span className="sr-only">
              Step {index + 1}: {step.title}.{" "}
              {done
                ? "Completed."
                : isNext
                  ? "Next step."
                  : "Remaining."}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function PathwayStepCard({
  pathway,
  step,
  index,
  done,
  isNext,
  ready,
  onToggle,
}: {
  pathway: Pathway;
  step: PathwayStep;
  index: number;
  done: boolean;
  isNext: boolean;
  ready: boolean;
  onToggle: (stepId: string, completed: boolean) => void;
}) {
  const stepHref = withPathwayContext(step.href, pathway.id, step.id);
  const kindLabel = PATHWAY_STEP_KIND_LABELS[step.kind];
  const hasQuestionCheck = Boolean(step.questions?.length);
  const hasChallengeCheck = step.href.startsWith("/challenges");
  const autoCompletes = hasQuestionCheck || hasChallengeCheck;
  const autoCompleteHint = hasQuestionCheck
    ? "Complete automatically after a correct answer."
    : "Complete automatically when all four Challenge 01 requirements are met.";
  const autoCompleteDone = hasQuestionCheck
    ? "Completed automatically after a correct answer."
    : "Completed automatically when all four Challenge 01 requirements were met.";

  return (
    <li id={`step-${step.id}`} className="scroll-mt-28">
      <article
        aria-labelledby={`step-${step.id}-title`}
        className={cn(
          "surface-card p-5 sm:p-6",
          done
            ? "border-ok/25"
            : isNext
              ? "border-signal/40"
              : "border-line/80",
        )}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[12px] font-medium tabular-nums",
                done
                  ? "border-ok/45 bg-ok/[0.1] text-ok"
                  : isNext
                    ? "border-signal/55 bg-signal/[0.1] text-signal"
                    : "border-line-strong bg-navy/60 text-dim",
              )}
            >
              {done ? (
                <CheckIcon className="h-4 w-4" />
              ) : (
                String(index + 1).padStart(2, "0")
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                <Badge tone={step.kind === "apply" ? "signal" : "neutral"}>
                  {kindLabel}
                </Badge>
                <span className="font-mono text-[11px] text-dim">
                  {step.durationMinutes} min
                </span>
              </div>
              <h3
                id={`step-${step.id}-title`}
                className="mt-2 text-xl font-semibold tracking-[-0.02em] text-frost"
              >
                {step.title}
              </h3>
            </div>
          </div>

          <Badge
            tone={done ? "ok" : isNext ? "signal" : "neutral"}
            className="shrink-0 self-start"
          >
            {done ? "Completed" : isNext ? "Next step" : "Remaining"}
          </Badge>
        </div>

        <p className="mt-4 text-sm leading-6 text-mist">{step.task}</p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="surface-inset px-4 py-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
              Investigate
            </p>
            <p className="mt-1.5 text-xs leading-5 text-mist">
              {step.investigate}
            </p>
          </div>
          <div className="surface-inset px-4 py-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-dim">
              Why it happens
            </p>
            <p className="mt-1.5 text-xs leading-5 text-mist">{step.why}</p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 border-t border-line/60 pt-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
            <Link
              href={stepHref}
              className={buttonClasses({
                variant: step.kind === "apply" ? "primary" : "secondary",
                size: "sm",
              })}
            >
              {step.actionLabel}
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
            {step.secondaryLinks?.map((link) => (
              <Link
                key={link.href}
                href={withPathwayContext(link.href, pathway.id, step.id)}
                className="rounded-sm text-xs font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {autoCompletes ? (
            <p className="max-w-[17rem] self-start text-xs leading-5 text-dim sm:text-right">
              {done ? autoCompleteDone : autoCompleteHint}
            </p>
          ) : (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-pressed={done}
              disabled={!ready}
              aria-label={
                done
                  ? `Mark step ${index + 1} as not complete: ${step.title}`
                  : `Mark step ${index + 1} complete: ${step.title}`
              }
              onClick={() => onToggle(step.id, !done)}
              className="self-start sm:self-auto"
            >
              {done ? <CheckIcon className="h-4 w-4" /> : null}
              {done ? "Completed" : "Mark complete"}
            </Button>
          )}
        </div>

        {step.questions && step.questions.length > 0 ? (
          <div className="mt-5 border-t border-line/60 pt-5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-signal">
              Engineering check
            </p>
            <p className="mt-1.5 text-xs leading-5 text-dim">
              Answer the question to complete this step automatically. Your
              answer stays in this browser and is not saved.
            </p>
            <div className="mt-4">
              <KnowledgeCheck
                questions={step.questions}
                completionMessage="Correct. This step is now marked complete."
                storageNote="Your answers are not saved; only this step's completion is stored in this browser."
                onAllCorrect={() => onToggle(step.id, true)}
              />
            </div>
          </div>
        ) : null}
      </article>
    </li>
  );
}

/**
 * Client-side pathway runner: shows objectives, progress, linked steps, and
 * optional application checks. Progress is stored only in local storage.
 */
export function PathwayExperience({ pathway }: { pathway: Pathway }) {
  const { progress, ready, toggleStep, resetPathway } = usePathwayProgress();
  const completedIds = getCompletedStepIds(progress, pathway.id);
  const completedCount = countCompletedSteps(progress, pathway);
  const total = pathway.steps.length;
  const complete = ready && completedCount === total;
  const nextStep = ready ? getNextIncompleteStep(progress, pathway) : undefined;
  const nextNumber = nextStep
    ? pathway.steps.findIndex((step) => step.id === nextStep.id) + 1
    : null;
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  return (
    <div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-stretch">
        <section
          aria-labelledby="pathway-objectives-heading"
          className="surface-card p-5 sm:p-6"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
            Learning objectives
          </p>
          <h2
            id="pathway-objectives-heading"
            className="mt-2 text-xl font-semibold tracking-[-0.02em] text-frost"
          >
            By the end, you can
          </h2>
          <ul className="mt-4 space-y-2.5">
            {pathway.objectives.map((objective, index) => (
              <li
                key={objective}
                className="flex gap-3 text-sm leading-6 text-mist"
              >
                <span className="shrink-0 font-mono text-[11px] leading-6 text-signal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{objective}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-line/60 pt-4 text-xs leading-5 text-dim">
            <span className="font-medium text-mist">Model limit:</span>{" "}
            {pathway.modelNote}
          </p>
        </section>

        <section
          aria-labelledby="pathway-progress-heading"
          className="surface-card p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
                Your progress
              </p>
              <h2
                id="pathway-progress-heading"
                className="mt-2 text-xl font-semibold tracking-[-0.02em] text-frost"
              >
                {complete
                  ? "Pathway complete"
                  : ready
                    ? `${completedCount} of ${total} steps complete`
                    : "Checking local progress…"}
              </h2>
            </div>
            {complete ? (
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ok/40 bg-ok/[0.1] text-ok"
              >
                <CheckIcon className="h-4 w-4" />
              </span>
            ) : null}
          </div>

          <div
            role="progressbar"
            aria-label={`${pathway.title} progress`}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={ready ? completedCount : 0}
            aria-valuetext={
              ready
                ? `${completedCount} of ${total} steps complete`
                : "Progress not loaded yet"
            }
            className="mt-4 h-2 overflow-hidden rounded-full bg-line"
          >
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-300",
                complete ? "bg-ok" : "bg-signal",
              )}
              style={{ width: `${ready ? percent : 0}%` }}
            />
          </div>

          <StepTrack
            pathway={pathway}
            completedIds={completedIds}
            ready={ready}
          />

          <p className="mt-4 text-xs leading-5 text-dim">
            {complete
              ? "Every step is marked complete. Review any step or reset your progress below."
              : nextStep && nextNumber
                ? `Next: Step ${nextNumber} · ${nextStep.title}`
                : "Open a step below, try the activity, then mark it complete. Application checks complete automatically. Progress is saved only in this browser."}
          </p>

          {ready && completedCount > 0 ? (
            <div className="mt-4 border-t border-line/60 pt-4">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => resetPathway(pathway.id)}
              >
                Reset progress
              </Button>
            </div>
          ) : null}
        </section>
      </div>

      <section aria-labelledby="pathway-steps-heading" className="mt-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-signal">
              Pathway steps
            </p>
            <h2
              id="pathway-steps-heading"
              className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-frost"
            >
              From concept to application
            </h2>
          </div>
          <p className="max-w-md text-xs leading-5 text-dim sm:text-right">
            Each link opens an existing lesson or lab with a way back to this
            pathway. Mark exploration steps complete after you finish the
            activity; application checks complete automatically.
          </p>
        </div>

        <ol className="mt-5 space-y-4">
          {pathway.steps.map((step, index) => (
            <PathwayStepCard
              key={step.id}
              pathway={pathway}
              step={step}
              index={index}
              done={ready && completedIds.includes(step.id)}
              isNext={ready && nextStep?.id === step.id}
              ready={ready}
              onToggle={(stepId, completed) =>
                toggleStep(pathway.id, stepId, completed)
              }
            />
          ))}
        </ol>
      </section>

      <div className="mt-6 flex flex-col gap-4 surface-inset p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="text-sm leading-6 text-mist">
          {complete
            ? "You finished this pathway. Revisit any step, or choose another pathway to connect more concepts."
            : `${Math.max(total - completedCount, 0)} ${
                total - completedCount === 1 ? "step remains" : "steps remain"
              }. Progress stays in this browser and needs no account.`}
        </p>
        <Link
          href="/learn/pathways"
          className={buttonClasses({ variant: "secondary", size: "sm" })}
        >
          All pathways
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
