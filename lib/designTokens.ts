/**
 * Shared palette values for JavaScript-driven visuals (charts, SVG diagrams,
 * and 3D scenes). CSS uses the matching custom properties in app/globals.css.
 */
export const DESIGN_TOKENS = {
  background: "#04070d",
  navy: "#070d18",
  panel: "#0a1422",
  panelRaised: "#0e1b2d",
  border: "#1a2a3f",
  borderStrong: "#2b425d",
  text: "#e9f1fa",
  textMuted: "#a8b8cb",
  textSubtle: "#8194ab",
  accent: "#63d2ee",
  accentStrong: "#8ce2f7",
  accentBlue: "#4d9cdb",
  warning: "#dfb264",
  success: "#65d3a6",
  danger: "#f09085",
  white: "#ffffff",
} as const;

export type DesignTokenName = keyof typeof DESIGN_TOKENS;
