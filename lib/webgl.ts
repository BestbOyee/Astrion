/**
 * Three.js requires WebGL 2 for the 3D viewport. Check for it before mounting
 * the renderer so unsupported devices get the 2D schematic without errors.
 */
export function isWebGL2Available(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    if (!context) return false;
    // Release the temporary context immediately after the capability check.
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
