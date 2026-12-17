import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";

const PRINCIPLES = [
  {
    title: "Access first",
    text: "Core exploration and learning tools need no account, no payment, and no special hardware. Every page works on a phone and with a keyboard, and 3D views keep a 2D alternative.",
  },
  {
    title: "Models before animation",
    text: "Simulations start with stated equations, units, and assumptions. Motion comes from calculation.",
  },
  {
    title: "Honest scope",
    text: "A simplified model is always labeled as simplified. Its limits stay visible to the learner.",
  },
];

export function MissionSection() {
  return (
    <section
      aria-labelledby="mission-heading"
      className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
        <div>
          <SectionLabel>Why {BRAND.name}</SectionLabel>
          <h2
            id="mission-heading"
            className="mt-5 max-w-xl text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-frost sm:text-4xl"
          >
            Engineering should not be locked behind expensive equipment.
          </h2>
          <p className="mt-5 max-w-xl text-[15px] leading-7 text-mist">
            {BRAND.mission} {BRAND.name} starts with aerospace engineering
            because orbiting systems make physics visible: change one parameter
            and the result follows.
          </p>
          <Link
            href="/explore#model"
            className="mt-7 inline-flex items-center gap-2 rounded-sm text-sm font-medium text-signal underline decoration-signal/30 underline-offset-4 transition-colors hover:text-signal-strong hover:decoration-signal"
          >
            See how the orbital model works
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <ul className="divide-y divide-line/70 border-y border-line/70">
          {PRINCIPLES.map((principle, index) => (
            <li
              key={principle.title}
              className="grid grid-cols-[auto_1fr] gap-5 py-6 first:pt-5 last:pb-5"
            >
              <span className="pt-0.5 font-mono text-[11px] text-signal">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="text-base font-medium text-frost">
                  {principle.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-mist">
                  {principle.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
