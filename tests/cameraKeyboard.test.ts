import { describe, expect, it, vi } from "vitest";
import {
  CAMERA_KEYBOARD_ROTATE_STEP,
  CAMERA_KEYBOARD_ZOOM_FACTOR,
  applyCameraKeyboardKey,
  getCameraKeyboardAction,
  type KeyboardCameraControls,
} from "@/components/3d/keyboardCamera";

function createControls(): KeyboardCameraControls {
  let azimuth = 0;
  let polar = Math.PI / 2;
  return {
    enableDamping: true,
    getAzimuthalAngle: vi.fn(() => azimuth),
    setAzimuthalAngle: vi.fn((value: number) => {
      azimuth = value;
    }),
    getPolarAngle: vi.fn(() => polar),
    setPolarAngle: vi.fn((value: number) => {
      polar = value;
    }),
    dollyIn: vi.fn(),
    dollyOut: vi.fn(),
  };
}

describe("keyboard camera controls", () => {
  it("maps rotation, zoom, and modifier key aliases", () => {
    expect(getCameraKeyboardAction("ArrowLeft")).toBe("rotate-left");
    expect(getCameraKeyboardAction("ArrowRight")).toBe("rotate-right");
    expect(getCameraKeyboardAction("ArrowUp")).toBe("rotate-up");
    expect(getCameraKeyboardAction("ArrowDown")).toBe("rotate-down");
    expect(getCameraKeyboardAction("+")).toBe("zoom-in");
    expect(getCameraKeyboardAction("=")).toBe("zoom-in");
    expect(getCameraKeyboardAction("-")).toBe("zoom-out");
    expect(getCameraKeyboardAction("_")).toBe("zoom-out");
    expect(getCameraKeyboardAction("Enter")).toBeNull();
  });

  it("rotates and zooms in the expected direction", () => {
    const rotateControls = createControls();
    expect(applyCameraKeyboardKey(rotateControls, "ArrowLeft")).toBe(true);
    expect(rotateControls.setAzimuthalAngle).toHaveBeenCalledWith(
      -CAMERA_KEYBOARD_ROTATE_STEP,
    );
    expect(rotateControls.setPolarAngle).not.toHaveBeenCalled();

    const tiltControls = createControls();
    expect(applyCameraKeyboardKey(tiltControls, "ArrowUp")).toBe(true);
    expect(tiltControls.setPolarAngle).toHaveBeenCalledWith(
      Math.PI / 2 - CAMERA_KEYBOARD_ROTATE_STEP,
    );

    const zoomInControls = createControls();
    expect(applyCameraKeyboardKey(zoomInControls, "+")).toBe(true);
    expect(zoomInControls.dollyIn).toHaveBeenCalledWith(
      CAMERA_KEYBOARD_ZOOM_FACTOR,
    );

    const zoomOutControls = createControls();
    expect(applyCameraKeyboardKey(zoomOutControls, "-")).toBe(true);
    expect(zoomOutControls.dollyOut).toHaveBeenCalledWith(
      CAMERA_KEYBOARD_ZOOM_FACTOR,
    );
  });

  it("keeps damping enabled after a key press", () => {
    const controls = createControls();
    applyCameraKeyboardKey(controls, "ArrowRight");
    expect(controls.enableDamping).toBe(true);
  });

  it("ignores unrelated keys without moving the camera", () => {
    const controls = createControls();
    expect(applyCameraKeyboardKey(controls, "Tab")).toBe(false);
    expect(controls.setAzimuthalAngle).not.toHaveBeenCalled();
    expect(controls.setPolarAngle).not.toHaveBeenCalled();
    expect(controls.dollyIn).not.toHaveBeenCalled();
    expect(controls.dollyOut).not.toHaveBeenCalled();
  });
});
