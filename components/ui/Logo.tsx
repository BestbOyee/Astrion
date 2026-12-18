import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle
        cx="16"
        cy="16"
        r="12.4"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      <ellipse
        cx="16"
        cy="16"
        rx="13.5"
        ry="5.4"
        transform="rotate(-32 16 16)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="16" cy="16" r="2.5" fill="currentColor" />
      <circle cx="27" cy="8.9" r="1.65" className="fill-frost" />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  onClick?: () => void;
}

/** Brand link. The product name is read from lib/brand.ts. */
export function Logo({ className, onClick }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={`${BRAND.name} home`}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-sm text-frost",
        className,
      )}
    >
      <LogoMark className="h-7 w-7 shrink-0 text-signal" />
      <span className="text-[15px] font-semibold leading-none tracking-[0.24em]">
        {BRAND.name}
      </span>
    </Link>
  );
}
