/** Rotation per key press, in radians. */
export const CAMERA_KEYBOARD_ROTATE_STEP = 0.12;
/** Dolly factor per key press. Values below 1 zoom in, and their inverse zooms out. */
export const CAMERA_KEYBOARD_ZOOM_FACTOR = 0.86;

export type CameraKeyboardAction =
  | "rotate-left"
  | "rotate-right"
  | "rotate-up"
  | "rotate-down"
  | "zoom-in"
  | "zoom-out";

export interface KeyboardCameraControls {
  enableDamping: boolean;
  getAzimuthalAngle(): number;
  setAzimuthalAngle(value: number): void;
  getPolarAngle(): number;
  setPolarAngle(value: number): void;
  dollyIn(dollyScale?: number): void;
  dollyOut(dollyScale?: number): void;
}

/** Maps a keyboard key to a camera action, or null for unrelated keys. */
export function getCameraKeyboardAction(
  key: string,
): CameraKeyboardAction | null {
  switch (key) {
    case "ArrowLeft":
      return "rotate-left";
    case "ArrowRight":
      return "rotate-right";
    case "ArrowUp":
      return "rotate-up";
    case "ArrowDown":
      return "rotate-down";
    case "+":
    case "=":
      return "zoom-in";
    case "-":
    case "_":
      return "zoom-out";
    default:
      return null;
  }
}

/**
 * Applies one keyboard camera action to OrbitControls. Damping is turned off
 * for the update so each key press gives one clear step instead of a long
 * glide. Returns true when the key was handled, so the page does not scroll.
 */
export function applyCameraKeyboardKey(
  controls: KeyboardCameraControls,
  key: string,
): boolean {
  const action = getCameraKeyboardAction(key);
  if (!action) return false;

  const previousDamping = controls.enableDamping;
  controls.enableDamping = false;
  try {
    switch (action) {
      case "rotate-left":
        controls.setAzimuthalAngle(
          controls.getAzimuthalAngle() - CAMERA_KEYBOARD_ROTATE_STEP,
        );
        break;
      case "rotate-right":
        controls.setAzimuthalAngle(
          controls.getAzimuthalAngle() + CAMERA_KEYBOARD_ROTATE_STEP,
        );
        break;
      case "rotate-up":
        controls.setPolarAngle(
          controls.getPolarAngle() - CAMERA_KEYBOARD_ROTATE_STEP,
        );
        break;
      case "rotate-down":
        controls.setPolarAngle(
          controls.getPolarAngle() + CAMERA_KEYBOARD_ROTATE_STEP,
        );
        break;
      case "zoom-in":
        controls.dollyIn(CAMERA_KEYBOARD_ZOOM_FACTOR);
        break;
      case "zoom-out":
        controls.dollyOut(CAMERA_KEYBOARD_ZOOM_FACTOR);
        break;
    }
  } finally {
    controls.enableDamping = previousDamping;
  }

  return true;
}
