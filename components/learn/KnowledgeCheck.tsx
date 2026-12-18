"use client";

import { useId, useState, type FormEvent } from "react";
import type { KnowledgeCheckQuestion } from "@/content/lessons";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";

interface KnowledgeCheckProps {
  questions: readonly KnowledgeCheckQuestion[];
  /** Shown with the score when every answer is correct. */
  completionMessage?: string;
  /** Shown under the result instead of the default local-only note. */
  storageNote?: string;
  /** Called once when a submitted attempt answers every question correctly. */
  onAllCorrect?: () => void;
}

/**
 * Local-only knowledge check. Answers live in component state and are never
 * sent or stored. Each lesson passes its own questions.
 */
export function KnowledgeCheck({
  questions,
  completionMessage = "All answers are correct. Try the Experiment lab to see the same ideas in action.",
  storageNote = "This check runs only in your browser; nothing is saved.",
  onAllCorrect,
}: KnowledgeCheckProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const answeredCount = questions.filter(
    (question) => answers[question.id] !== undefined,
  ).length;
  const allAnswered = answeredCount === questions.length;
  const score = questions.filter(
    (question) => answers[question.id] === question.correctIndex,
  ).length;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!allAnswered) return;
    setSubmitted(true);
    if (score === questions.length) onAllCorrect?.();
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <form
      aria-label="Knowledge check"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      {questions.map((question, questionIndex) => {
        const questionCorrect = answers[question.id] === question.correctIndex;

        return (
          <fieldset
            key={question.id}
            disabled={submitted}
            className="surface-card p-4 sm:p-5"
          >
            <legend className="sr-only">
              Question {questionIndex + 1} of {questions.length}
            </legend>
            <p className="text-sm font-medium leading-6 text-frost">
              {questionIndex + 1}. {question.prompt}
            </p>

            <div className="mt-3 grid gap-2">
              {question.options.map((option, optionIndex) => {
                const optionId = `${uid}-${question.id}-${optionIndex}`;
                const selected = answers[question.id] === optionIndex;
                const isCorrectOption =
                  submitted && optionIndex === question.correctIndex;
                const isWrongSelection =
                  submitted && selected && optionIndex !== question.correctIndex;

                return (
                  <label
                    key={option}
                    htmlFor={optionId}
                    className={cn(
                      "flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm leading-6 transition-colors",
                      submitted ? "cursor-default" : "cursor-pointer",
                      isCorrectOption
                        ? "border-ok/45 bg-ok/[0.07]"
                        : isWrongSelection
                          ? "border-danger/50 bg-danger/[0.06]"
                          : selected
                            ? "border-signal/50 bg-signal/[0.07]"
                            : "border-line/80 bg-white/[0.02] hover:border-line-strong",
                    )}
                  >
                    <input
                      id={optionId}
                      type="radio"
                      name={`${uid}-${question.id}`}
                      value={optionIndex}
                      checked={selected}
                      disabled={submitted}
                      onChange={() =>
                        setAnswers((previous) => ({
                          ...previous,
                          [question.id]: optionIndex,
                        }))
                      }
                      className="mt-1 h-4 w-4 shrink-0 accent-signal"
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1",
                        selected || isCorrectOption
                          ? "text-frost"
                          : "text-mist",
                      )}
                    >
                      {option}
                    </span>
                    {isCorrectOption ? (
                      <span className="flex shrink-0 items-center gap-1 self-center font-mono text-[11px] uppercase tracking-[0.1em] text-ok">
                        <CheckIcon className="h-3.5 w-3.5" />
                        Correct
                      </span>
                    ) : isWrongSelection ? (
                      <span className="flex shrink-0 items-center gap-1 self-center font-mono text-[11px] uppercase tracking-[0.1em] text-danger">
                        <CloseIcon className="h-3.5 w-3.5" />
                        Your answer
                      </span>
                    ) : null}
                  </label>
                );
              })}
            </div>

            {submitted ? (
              <div
                className={cn(
                  "mt-3 rounded-lg border px-3.5 py-3 text-xs leading-5",
                  questionCorrect
                    ? "border-ok/25 bg-ok/[0.05]"
                    : "border-danger/25 bg-danger/[0.05]",
                )}
              >
                <p className="flex items-center gap-2 font-medium text-frost">
                  {questionCorrect ? (
                    <CheckIcon className="h-4 w-4 text-ok" />
                  ) : (
                    <CloseIcon className="h-4 w-4 text-danger" />
                  )}
                  {questionCorrect ? "Correct" : "Not quite"}
                </p>
                <p className="mt-1.5 text-mist">{question.explanation}</p>
              </div>
            ) : null}
          </fieldset>
        );
      })}

      <div className="surface-inset px-4 py-4 sm:px-5">
        {submitted ? (
          <div role="status" aria-live="polite">
            <p className="text-sm font-medium text-frost">
              You answered {score} of {questions.length} correctly.
            </p>
            <p className="mt-1 text-xs leading-5 text-mist">
              {score === questions.length
                ? completionMessage
                : "Read the explanations above, then try again when you are ready."}{" "}
              {storageNote}
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-5 text-mist">
              {allAnswered
                ? "All questions answered. Check your answers when ready."
                : `Answer every question to check (${answeredCount} of ${questions.length} answered).`}
            </p>
            <Button type="submit" disabled={!allAnswered}>
              Check answers
            </Button>
          </div>
        )}

        {submitted ? (
          <div className="mt-4">
            <Button type="button" variant="secondary" onClick={handleReset}>
              Try again
            </Button>
          </div>
        ) : null}
      </div>
    </form>
  );
}
