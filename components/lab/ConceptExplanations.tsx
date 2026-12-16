import { CONCEPT_EXPLANATIONS } from "@/content/orbitalLab";
import { ChevronDownIcon } from "@/components/ui/Icons";

/** Collapsible physics background for the orbital lab. */
export function ConceptExplanations() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {CONCEPT_EXPLANATIONS.map((concept) => (
        <details
          key={concept.id}
          className="group h-fit rounded-2xl border border-line/80 bg-panel/60"
        >
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 transition-colors hover:bg-white/[0.025] sm:px-6">
            <span>
              <span className="block text-sm font-medium text-frost">
                {concept.title}
              </span>
              <span className="mt-1 block text-xs leading-5 text-dim">
                {concept.summary}
              </span>
            </span>
            <ChevronDownIcon className="mt-0.5 h-4 w-4 shrink-0 text-dim transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-3 border-t border-line/60 px-5 py-4 text-sm leading-6 text-mist sm:px-6">
            {concept.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
