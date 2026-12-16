import Link from "next/link";
import { SECTIONS } from "@/content/sections";
import { BRAND } from "@/lib/brand";
import { Logo } from "@/components/ui/Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-line/70 bg-abyss">
      <div className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.15fr_1fr] md:gap-16">
          <div className="max-w-md">
            <Logo />
            <p className="mt-5 text-sm leading-6 text-mist">{BRAND.mission}</p>
          </div>

          <nav aria-label="Footer" className="md:justify-self-end">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
              Platform
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-10 gap-y-2.5 sm:grid-cols-3">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <Link
                    href={section.href}
                    className="text-sm text-mist transition-colors hover:text-frost"
                  >
                    {section.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line/60 pt-5 text-xs leading-5 text-dim sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <p>
            © 2026 {BRAND.name}. Built as an open-access engineering learning
            environment.
          </p>
          <p className="sm:text-right">
            Earth imagery: NASA Blue Marble. Orbital models: idealized two-body
            circular and Keplerian elliptical approximations.
          </p>
        </div>
      </div>
    </footer>
  );
}
