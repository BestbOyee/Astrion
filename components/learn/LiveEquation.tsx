import { cn } from "@/lib/cn";

interface LiveEquationProps {
  /** Symbolic equation, for example "v = √(μ / r)". */
  formula: string;
  /** Current values substituted into the right side. */
  substitution: string;
  /** Calculated result with units. */
  result: string;
  /** Optional short description of the quantity. */
  label?: string;
  className?: string;
}

/**
 * One equation row in a lesson's live calculation panel. It is presentational:
 * the lesson lab supplies values calculated by `modules/orbits`, so the
 * numbers always match the sliders and the 3D scene.
 */
export function LiveEquation({
  formula,
  substitution,
  result,
  label,
  className,
}: LiveEquationProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line/70 bg-abyss/60 px-3.5 py-3",
        className,
      )}
    >
      {label ? (
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
          {label}
        </p>
      ) : null}
      <p className="font-mono text-[12px] leading-5 text-frost sm:text-[13px]">
        {formula}
      </p>
      <p className="mt-1 break-words font-mono text-[11px] leading-5 text-dim">
        {substitution}
      </p>
      <p className="mt-1 font-mono text-[13px] font-medium tabular-nums text-signal sm:text-sm">
        = {result}
      </p>
    </div>
  );
}
