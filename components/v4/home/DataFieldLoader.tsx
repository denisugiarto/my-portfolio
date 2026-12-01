"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { fieldState } from "@/lib/v4/field-bus";

const DataField = dynamic(() => import("./DataField"), { ssr: false });

/** Hardware WebGL available? Software rasterisers (SwiftShader/llvmpipe) are treated as
 *  "no WebGL" so low-end/GPU-less devices keep the light, static page. ?gl=1 forces 3D. */
function canRun3D() {
  if (/[?&]gl=1\b/.test(location.search)) return true;
  if (/[?&]gl=0\b/.test(location.search)) return false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as
      | WebGLRenderingContext
      | null;
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(
      ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
    );
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software/i.test(name);
  } catch {
    return false;
  }
}

/**
 * Mounts the 3D field only after the page has loaded AND either the visitor shows intent
 * (pointer, touch, wheel, scroll, key) or the page has been idle for a while. Parsing
 * three.js + compiling shaders is a ~0.5 s main-thread task on mid-range phones, so it
 * must never compete with LCP or with the first interactions.
 */
const INTENT = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
const IDLE_FALLBACK_MS = 6000;

export default function DataFieldLoader() {
  const [go, setGo] = useState(false);
  useEffect(() => {
    fieldState.mobile = innerWidth < 900;
    fieldState.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let done = false;
    let idleId = 0;
    let timer = 0;
    const start = () => {
      if (done) return;
      done = true;
      cleanupListeners();
      const run = () => {
        if (canRun3D()) setGo(true);
      };
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(run, { timeout: 1200 });
      else timer = window.setTimeout(run, 50);
    };
    const cleanupListeners = () => {
      INTENT.forEach((e) => removeEventListener(e, start));
      clearTimeout(fallback);
    };
    let fallback = 0;
    const armed = () => {
      INTENT.forEach((e) => addEventListener(e, start, { passive: true, once: true }));
      fallback = window.setTimeout(start, IDLE_FALLBACK_MS);
    };
    if (document.readyState === "complete") armed();
    else addEventListener("load", armed, { once: true });
    return () => {
      done = true;
      removeEventListener("load", armed);
      cleanupListeners();
      if (idleId && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      clearTimeout(timer);
    };
  }, []);
  return go ? <DataField /> : null;
}
