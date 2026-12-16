"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface WebGLBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  onError?: () => void;
}

interface WebGLBoundaryState {
  hasError: boolean;
}

/**
 * Catches WebGL, shader, or texture errors from inside the R3F canvas and
 * shows the provided fallback. R3F rethrows canvas errors into the DOM tree,
 * so a regular error boundary around the Canvas can catch them.
 */
export class WebGLBoundary extends Component<
  WebGLBoundaryProps,
  WebGLBoundaryState
> {
  state: WebGLBoundaryState = { hasError: false };

  static getDerivedStateFromError(): WebGLBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("3D viewport failed; switching to the 2D fallback.", error, info);
    this.props.onError?.();
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
