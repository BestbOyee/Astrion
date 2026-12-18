"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  PRIMARY_SECTIONS,
  getSecondaryTools,
  isPathInPrimarySection,
} from "@/content/navigation";
import { cn } from "@/lib/cn";
import {
  ArrowUpRightIcon,
  CloseIcon,
  MenuIcon,
} from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu with Escape and prevent background scrolling.
  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-abyss/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">
        <Logo className="shrink-0" onClick={closeMenu} />

        <nav aria-label="Primary" className="hidden h-16 items-center gap-7 lg:flex">
          {PRIMARY_SECTIONS.map((section) => {
            const active = isPathInPrimarySection(pathname, section);
            return (
              <Link
                key={section.id}
                href={section.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-16 items-center text-sm font-medium transition-colors duration-150",
                  active ? "text-frost" : "text-mist hover:text-frost",
                )}
              >
                {section.name}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-0.5 rounded-full transition-colors duration-150",
                    active ? "bg-signal" : "bg-transparent",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <p className="hidden items-center gap-2 font-mono text-[11px] tracking-[0.04em] text-mist xl:flex">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-success" />
          No account needed
        </p>

        <button
          ref={menuButtonRef}
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-lg text-frost transition-colors hover:bg-white/[0.05] lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <CloseIcon width={22} height={22} /> : <MenuIcon width={22} height={22} />}
        </button>
      </div>

      <div
        id="mobile-navigation"
        hidden={!menuOpen}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-navy/95 shadow-[0_30px_60px_rgba(0,0,0,0.55)] backdrop-blur-md lg:hidden"
      >
          <nav
            aria-label="Mobile primary"
            className="mx-auto max-w-[1280px] px-5 pb-6 pt-2 sm:px-8"
          >
            <ul className="space-y-4 py-2">
              {PRIMARY_SECTIONS.map((section) => {
                const active = isPathInPrimarySection(pathname, section);
                return (
                  <li
                    key={section.id}
                    className="border-b border-line/60 pb-4 last:border-b-0 last:pb-0"
                  >
                    <Link
                      href={section.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center justify-between gap-4 py-1.5 transition-colors",
                        active ? "text-frost" : "text-mist hover:text-frost",
                      )}
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-mono text-[11px] text-dim">
                          {section.index}
                        </span>
                        <span className="text-base font-medium">
                          {section.name}
                        </span>
                      </span>
                      <ArrowUpRightIcon className="h-4 w-4 text-dim" />
                    </Link>
                    <p className="mt-0.5 text-xs leading-5 text-dim">
                      {section.summary}
                    </p>
                    <ul className="mt-1.5 grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                      {getSecondaryTools(section).map((tool) => (
                        <li key={tool.href}>
                          <Link
                            href={tool.href}
                            onClick={closeMenu}
                            className="flex min-h-10 items-center rounded-lg px-3 py-2 text-[13px] text-mist transition-colors hover:bg-white/[0.04] hover:text-frost"
                          >
                            {tool.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
            <p className="border-t border-line/60 pt-3 text-xs leading-5 text-dim">
              All tools work without an account.
            </p>
          </nav>
        </div>
    </header>
  );
}
