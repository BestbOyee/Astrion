import { BRAND } from "@/lib/brand";

/** Short closing note on access and model honesty. */
export function MissionSection() {
  return (
    <section
      aria-labelledby="mission-heading"
      className="section-shell"
    >
      <div className="flex flex-col gap-4 border-t border-line/60 pt-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
            Why {BRAND.name}
          </p>
          <h2 id="mission-heading" className="section-title mt-3">
            Free, open, and honest about the model.
          </h2>
        </div>
        <p className="max-w-xl text-sm leading-6 text-mist">
          Aerospace learning should not require a fast laptop or an account.
          Every tool runs in the browser for free. Simulations state their
          assumptions, show calculated results, and keep a 2D alternative for
          every 3D view.
        </p>
      </div>
    </section>
  );
}
