import type { LabExplanation } from "@/lib/orbitalLab";

/** Explains the latest parameter change using the current calculated orbit. */
export function DynamicExplanation({
  explanation,
}: {
  explanation: LabExplanation;
}) {
  return (
    <section
      aria-labelledby="lab-explanation-heading"
      className="rounded-2xl border border-line/80 bg-panel/60 px-4 py-4 sm:px-5 sm:py-5"
    >
      <p
        id="lab-explanation-heading"
        className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-dim"
      >
        What this means
      </p>
      <h2 className="mt-2 text-base font-medium tracking-[-0.01em] text-frost">
        {explanation.title}
      </h2>
      <div className="mt-2.5 space-y-2.5 text-sm leading-6 text-mist">
        {explanation.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}
