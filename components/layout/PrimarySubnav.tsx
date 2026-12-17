"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getPrimarySectionForPath,
  isToolActive,
} from "@/content/navigation";
import { cn } from "@/lib/cn";

/**
 * Secondary bar that shows only the tools of the active primary destination.
 * It keeps specialist pages one click away without adding them to the main
 * navigation. Mobile uses the grouped menu instead.
 */
export function PrimarySubnav() {
  const pathname = usePathname();
  const primary = getPrimarySectionForPath(pathname);

  if (!primary) return null;

  return (
    <nav
      aria-label={`${primary.name} tools`}
      className="hidden border-b border-line/60 bg-navy/70 lg:block"
    >
      <div className="mx-auto flex max-w-[1280px] items-center gap-1 px-8">
        <span className="mr-3 shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-dim">
          {primary.name}
        </span>
        {primary.tools.map((tool) => {
          const active = isToolActive(pathname, tool.href);
          return (
            <Link
              key={tool.href}
              href={tool.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative px-3 py-2.5 text-[13px] transition-colors duration-150",
                active
                  ? "font-medium text-frost"
                  : "text-mist hover:text-frost",
              )}
            >
              {tool.label}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-3 bottom-0 h-0.5 rounded-full transition-colors duration-150",
                  active ? "bg-signal" : "bg-transparent",
                )}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
