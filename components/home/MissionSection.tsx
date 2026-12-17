import { BRAND } from "@/lib/brand";

/** Short closing note on access and model honesty. */
export function MissionSection() {
  return (
    <section
      aria-labelledby="mission-heading"
      className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-14"
    >
      <div className="flex flex-col gap-4 border-t border-line/60 pt-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
            Why {BRAND.name}
          </p>
          <h2
            id="mission-heading"
            className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-frost"
          >
            Free, open, and honest about the model.
          </h2>
        </div>
        <p className="max-w-xl text-sm leading-6 text-mist">
          Every tool runs in the browser with no account. Simulations state
          their assumptions, show calculated results, and keep a 2D alternative
          for every 3D view.
        </p>
      </div>
    </section>
  );
}
