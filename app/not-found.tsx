import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { SectionLabel } from "@/components/ui/SectionLabel";

export default function NotFound() {
  return (
    <div className="page-glow">
      <div className="mx-auto flex max-w-[1280px] flex-col items-start px-5 py-24 sm:px-8 sm:py-32">
        <SectionLabel index="404">Off trajectory</SectionLabel>
        <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-[-0.035em] text-frost sm:text-5xl">
          This path does not exist.
        </h1>
        <p className="mt-5 max-w-lg text-base leading-7 text-mist">
          The page you requested is not part of the platform. Return home or
          continue to the interactive Earth orbit viewport.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/explore" className={buttonClasses()}>
            Open Explore
            <ArrowUpRightIcon className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className={buttonClasses({ variant: "secondary" })}
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
