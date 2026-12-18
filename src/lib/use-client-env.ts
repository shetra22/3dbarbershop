"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/**
 * Returns `false` on SSR and initial hydration, `true` on client.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function subscribeResize(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("resize", callback, { passive: true });
  return () => window.removeEventListener("resize", callback);
}

/**
 * Hydration-safe mobile viewport check (< 768px).
 */
export function useIsMobileViewport(): boolean {
  return useSyncExternalStore(
    subscribeResize,
    () => (typeof window !== "undefined" ? window.innerWidth < 768 : false),
    () => false
  );
}

let cachedWebGLSupport: boolean | null = null;

function getWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement("canvas");
    cachedWebGLSupport = Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

/**
 * Hydration-safe WebGL availability check.
 */
export function useWebGLSupport(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    getWebGLSupport,
    () => false
  );
}
