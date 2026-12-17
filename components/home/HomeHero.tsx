import Link from "next/link";
import { REFERENCE_ORBIT } from "@/content/referenceMission";
import { BRAND } from "@/lib/brand";
import {
  formatFixed,
  formatPeriodMinutes,
} from "@/lib/format";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { HeroOrbitVisual } from "./HeroOrbitVisual";

export function HomeHero() {
  const stats = [
    {
      label: "Reference altitude",
      value: formatFixed(REFERENCE_ORBIT.altitudeKm, 1),
      unit: "km",
    },
    {
      label: "Orbital period",
      value: formatPeriodMinutes(REFERENCE_ORBIT.periodSeconds),
      unit: "min",
    },
    {
      label: "Orbital speed",
      value: formatFixed(REFERENCE_ORBIT.speedKmPerSecond, 2),
      unit: "km/s",
    },
    {
      label: "Orbital model",
      value: "Two-body",
      unit: "circular",
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-line/60">
      <div
        aria-hidden="true"
        className="hero-grid pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 -top-40 h-[680px] w-[680px] rounded-full bg-[radial-gradient(circle,rgba(48,130,196,0.16),transparent_65%)]"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 pb-14 pt-14 sm:px-8 sm:pb-16 sm:pt-20 lg:pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-signal">
              Open engineering lab
              <span className="px-2.5 text-dim" aria-hidden="true">
                /
              </span>
              <span className="text-mist">For every student</span>
            </p>

            <h1 className="mt-6 text-balance text-[2.65rem] font-semibold leading-[1.03] tracking-[-0.04em] text-frost sm:text-[3.35rem] lg:text-[3.6rem] xl:text-[3.9rem]">
              Aerospace engineering,{" "}
              <span className="text-signal">within reach.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-mist sm:text-[17px] sm:leading-8">
              {BRAND.name} gives every student a free aerospace lab in the
              browser. Explore a 3D Earth and real mission data, change orbital
              parameters with your own hands, and understand the physics behind
              the results. No university equipment, no special software, no
              account.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/explore" className={buttonClasses({ size: "md" })}>
                Explore Earth orbit
                <ArrowUpRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="#platform"
                className={buttonClasses({ variant: "secondary" })}
              >
                See the platform
              </Link>
            </div>

            <p className="mt-5 flex items-center gap-2.5 text-xs text-dim">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-ok"
              />
              Open access. No account. No payment. Works on any device.
            </p>
          </div>

          <HeroOrbitVisual />
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line/70 bg-line/60 sm:mt-16 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-abyss px-4 py-4 sm:px-5 sm:py-5">
              <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-dim">
                {stat.label}
              </dt>
              <dd className="mt-2 font-mono text-[17px] leading-none text-frost sm:text-lg">
                {stat.value}
                <span className="ml-1.5 text-[11px] tracking-normal text-dim">
                  {stat.unit}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
