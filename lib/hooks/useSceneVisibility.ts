"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while the referenced element is in or near the viewport and the
 * browser tab is visible. It starts true so server and first client renders
 * agree, then an IntersectionObserver updates it after mount. Use it to stop
 * simulations and 3D rendering when the visualization is not on screen.
 */
export function useSceneVisibility(
  ref: RefObject<HTMLElement | null>,
): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let inViewport = true;
    const update = () => {
      setVisible(inViewport && document.visibilityState !== "hidden");
    };

    if (typeof IntersectionObserver === "undefined") {
      document.addEventListener("visibilitychange", update);
      update();
      return () => document.removeEventListener("visibilitychange", update);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        inViewport = entry.isIntersecting;
        update();
      },
      { rootMargin: "64px 0px", threshold: 0.01 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    update();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);

  return visible;
}
