import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { HeroOrbitVisual } from "./HeroOrbitVisual";

export function HomeHero() {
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

      <div className="relative mx-auto max-w-[1280px] px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:pb-20 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14">
          <div className="min-w-0">
            <SectionLabel>{BRAND.name} · Free aerospace learning</SectionLabel>

            <h1 className="mt-5 max-w-2xl text-balance text-[2.65rem] font-semibold leading-[1.04] tracking-[-0.04em] text-frost sm:text-[3.35rem] lg:text-[3.5rem]">
              Explore the engineering{" "}
              <span className="text-signal">behind space.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-mist sm:text-[17px] sm:leading-8">
              Discover spacecraft, investigate orbital mechanics, and learn
              aerospace engineering through interactive experiences. Free, no
              account, and built for ordinary school laptops and phones.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/explore"
                className={buttonClasses({
                  size: "md",
                  className: "h-12 px-5 text-[15px]",
                })}
              >
                Start Exploring
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/experiment/orbital-mechanics"
                className={buttonClasses({
                  variant: "secondary",
                  size: "md",
                  className: "h-12 px-5 text-[15px]",
                })}
              >
                Try an Experiment
                <ArrowUpRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <p className="mt-4 font-mono text-[11px] tracking-[0.02em] text-dim">
              No account needed · 2D alternative for every 3D view
            </p>
          </div>

          <div className="min-w-0">
            <HeroOrbitVisual />
            <p className="mt-3 text-xs leading-5 text-dim">
              Featured interactive model. Press Play to run the reference
              orbit, then open the lab to change it.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
