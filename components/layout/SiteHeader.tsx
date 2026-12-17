"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getAvailabilitySummary, SECTIONS } from "@/content/sections";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import {
  ArrowUpRightIcon,
  CloseIcon,
  MenuIcon,
} from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";

function isSectionActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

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
        <Logo className="shrink-0" />

        <nav aria-label="Primary" className="hidden h-16 items-center gap-6 lg:flex xl:gap-7">
          {SECTIONS.map((section) => {
            const active = isSectionActive(pathname, section.href);
            return (
              <Link
                key={section.id}
                href={section.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-16 items-center text-[13px] transition-colors",
                  active ? "text-frost" : "text-mist hover:text-frost",
                )}
              >
                {section.name}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-px",
                    active ? "bg-signal" : "bg-transparent",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <p className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-dim xl:flex">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ok" />
          Open access
        </p>

        <button
          ref={menuButtonRef}
          type="button"
          className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-md text-frost transition-colors hover:bg-white/[0.05] lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <CloseIcon width={22} height={22} /> : <MenuIcon width={22} height={22} />}
        </button>
      </div>

      {menuOpen ? (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-abyss shadow-[0_30px_60px_rgba(0,0,0,0.55)] lg:hidden"
        >
          <nav
            aria-label="Mobile primary"
            className="mx-auto max-w-[1280px] px-5 pb-6 pt-1 sm:px-8"
          >
            <ul className="divide-y divide-line/60">
              {SECTIONS.map((section) => {
                const active = isSectionActive(pathname, section.href);
                return (
                  <li key={section.id}>
                    <Link
                      href={section.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between gap-4 py-4 transition-colors",
                        active ? "text-frost" : "text-mist hover:text-frost",
                      )}
                    >
                      <span className="flex items-baseline gap-3">
                        <span className="font-mono text-[10px] text-dim">
                          {section.index}
                        </span>
                        <span className="text-[15px] font-medium">
                          {section.name}
                        </span>
                      </span>
                      <span className="flex items-center gap-2.5">
                        {section.status === "live" ? (
                          <Badge tone="signal">Available</Badge>
                        ) : (
                          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-dim">
                            Planned
                          </span>
                        )}
                        <ArrowUpRightIcon className="h-4 w-4 text-dim" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="pt-4 text-xs leading-5 text-dim">
              {getAvailabilitySummary()}
            </p>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
