import type { ReactNode, SVGProps } from "react";

type GlyphKind =
  | "object"
  | "mission"
  | "component"
  | "satellite"
  | "organization"
  | "spacecraft"
  | "launch-vehicle"
  | "aircraft"
  | "station"
  | "planetary-system";

function GlyphShape({ kind }: { kind: GlyphKind }): ReactNode {
  switch (kind) {
    case "mission":
      return (
        <>
          <path d="M6 21V4" />
          <path d="M6 5h11l-2.5 4L17 13H6" />
        </>
      );
    case "component":
      return (
        <>
          <circle cx="12" cy="12" r="3.2" />
          <path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18" />
        </>
      );
    case "satellite":
      return (
        <>
          <rect x="9" y="9" width="6" height="6" rx="1" />
          <path d="M9 10 4 7v10l5-3M15 10l5-3v10l-5-3M12 15v5" />
          <circle cx="12" cy="21" r="1" />
        </>
      );
    case "organization":
      return (
        <>
          <path d="M4 21h16M6 21V9h12v12M9 9V5h6v4M9 13h2M13 13h2M9 17h2M13 17h2" />
        </>
      );
    case "launch-vehicle":
      return (
        <>
          <path d="M12 2.8c2.4 2 3.4 5.4 3.4 9.1v4.6H8.6v-4.6c0-3.7 1-7.1 3.4-9.1Z" />
          <path d="M8.6 11 6 13.6v3.4l2.6-1.4M15.4 11 18 13.6v3.4l-2.6-1.4M9.5 16.5 8.5 20h7l-1-3.5" />
        </>
      );
    case "aircraft":
      return (
        <>
          <path d="M2.8 12c3.2-1 6.4-1.4 10-1.4h3.4c1.8 0 3.3.5 4.8 1.4-1.5.9-3 1.4-4.8 1.4h-3.4c-3.6 0-6.8-.4-10-1.4Z" />
          <path d="M9 10.8 7.8 5h2l2.7 5.6M14 13.2l2.7 4.6h-2L12 13.2" />
        </>
      );
    case "station":
      return (
        <>
          <rect x="9" y="9" width="6" height="6" rx="1" />
          <path d="M9 12H2.5M15 12h6.5M4 8h4v8H4zM16 8h4v8h-4z" />
        </>
      );
    case "planetary-system":
      return (
        <>
          <rect x="6" y="10" width="12" height="6" rx="2" />
          <path d="M8 16v2M16 16v2M12 10V6M12 6l3-2" />
          <circle cx="7" cy="19" r="1.6" />
          <circle cx="12" cy="19" r="1.6" />
          <circle cx="17" cy="19" r="1.6" />
        </>
      );
    case "spacecraft":
      return (
        <>
          <path d="M12 3.5c-2.8 1.8-4.3 4.6-4.3 7.6v3.4h8.6v-3.4c0-3-1.5-5.8-4.3-8.5Z" />
          <path d="M7.7 11.5 5 13.2V16l2.7-.8M16.3 11.5 19 13.2V16l-2.7-.8" />
        </>
      );
    case "object":
    default:
      return (
        <>
          <circle cx="12" cy="12" r="3" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-28 12 12)" />
          <circle cx="19.4" cy="7.8" r="1" fill="currentColor" stroke="none" />
        </>
      );
  }
}

export interface CategoryGlyphProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  readonly kind: GlyphKind;
}

/** Compact schematic glyph used on cards; decorative and marked aria-hidden. */
export function CategoryGlyph({ kind, className, ...props }: CategoryGlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className ?? "h-6 w-6"}
      {...props}
    >
      <GlyphShape kind={kind} />
    </svg>
  );
}
