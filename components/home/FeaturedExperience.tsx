import Link from "next/link";
import { REFERENCE_MISSION, REFERENCE_ORBIT } from "@/content/referenceMission";
import { BRAND } from "@/lib/brand";
import { EARTH_MU_KM3_S2 } from "@/modules/orbits";
import {
  formatDegrees,
  formatFixed,
  formatPeriodMinutes,
} from "@/lib/format";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon, CheckIcon } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";

const EXPERIENCE_POINTS = [
  "Rotate and zoom the Earth with a mouse, trackpad, or touch.",
  "Select a satellite to read its orbit parameters and model-calculated state.",
  "Change the simulation speed from real time to 300×.",
];

const MODEL_ROWS = [
  {
    label: "Mean altitude",
    value: `${formatFixed(REFERENCE_ORBIT.altitudeKm, 1)} km`,
  },
  {
    label: "Inclination",
    value: formatDegrees(REFERENCE_ORBIT.inclinationDeg),
  },
  {
    label: "Orbital period",
    value: `${formatPeriodMinutes(REFERENCE_ORBIT.periodSeconds)} min`,
  },
  {
    label: "Orbital speed",
    value: `${formatFixed(REFERENCE_ORBIT.speedKmPerSecond, 2)} km/s`,
  },
  {
    label: "Gravitational parameter μ",
    value: `${EARTH_MU_KM3_S2} km³/s²`,
  },
  {
    label: "Model",
    value: "Circular two-body",
  },
];

export function FeaturedExperience() {
  return (
    <section
      aria-labelledby="featured-heading"
      className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24"
    >
      <div className="overflow-hidden rounded-2xl border border-line/80 bg-panel/60">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="p-6 sm:p-9 lg:p-12">
            <SectionLabel>Featured experience</SectionLabel>
            <h2
              id="featured-heading"
              className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-frost sm:text-4xl"
            >
              Start with a satellite in orbit.
            </h2>
            <p className="mt-4 max-w-xl text-[15px] leading-7 text-mist">
              The Earth orbit viewport is the first working experience in
              {BRAND.name}. Orbit a textured 3D Earth, follow{" "}
              {REFERENCE_MISSION.name} along its path, and inspect simulated
              position data calculated from a two-body model.
            </p>

            <ul className="mt-7 space-y-3.5">
              {EXPERIENCE_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm leading-6 text-mist"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-signal/25 bg-signal/[0.07] text-signal">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href="/explore" className={buttonClasses()}>
                Open Earth orbit viewport
                <ArrowUpRightIcon className="h-4 w-4" />
              </Link>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
                Available now · No account
              </span>
            </div>
          </div>

          <div className="border-t border-line/70 bg-[#050b14]/80 p-6 sm:p-9 lg:border-l lg:border-t-0 lg:p-11">
            <div className="flex items-center justify-between gap-3 border-b border-line/60 pb-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
                Reference orbit
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-signal">
                {REFERENCE_MISSION.name}
              </span>
            </div>

            <dl className="divide-y divide-line/50">
              {MODEL_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-6 py-3.5"
                >
                  <dt className="text-sm text-mist">{row.label}</dt>
                  <dd className="text-right font-mono text-[13px] text-frost">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 border-t border-line/60 pt-4 text-xs leading-5 text-dim">
              Values are calculated from the model, not stored lookup numbers.
              Earth oblateness (J2), drag, and third-body effects are omitted.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
