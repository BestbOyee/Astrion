"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { useThree } from "@react-three/fiber";
import {
  applyCameraKeyboardKey,
  type KeyboardCameraControls,
} from "./keyboardCamera";

/** Marks the focusable Canvas wrapper that receives keyboard camera input. */
export const CAMERA_KEYBOARD_ATTRIBUTE = "data-camera-keyboard";

/**
 * Adds keyboard rotation and zoom to a focusable 3D viewport. Pointer presses
 * focus the viewport so the controls work after a click or tap. Keys are only
 * handled while the viewport (or one of its descendants) has focus.
 */
export function useCameraKeyboard<T extends KeyboardCameraControls>(
  controlsRef: RefObject<T | null>,
): void {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const wrapper = gl.domElement.closest<HTMLElement>(
      `[${CAMERA_KEYBOARD_ATTRIBUTE}]`,
    );
    if (!wrapper) return;

    const focusViewport = () => wrapper.focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const controls = controlsRef.current;
      if (!controls) return;
      if (applyCameraKeyboardKey(controls, event.key)) {
        event.preventDefault();
      }
    };

    wrapper.addEventListener("pointerdown", focusViewport);
    wrapper.addEventListener("keydown", handleKeyDown);
    return () => {
      wrapper.removeEventListener("pointerdown", focusViewport);
      wrapper.removeEventListener("keydown", handleKeyDown);
    };
  }, [gl, controlsRef]);
}
