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
 * Mounts the 3D field after `load` as soon as the browser is idle (at most ~2 s later),
 * or on the visitor's first interaction, whichever comes first. A visitor who just
 * watches still sees the field move. Until then (and when WebGL is unavailable) the
 * static poster of the first 3D frame is shown, so the hand-over has no visual jump.
 */
const INTENT = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
const IDLE_TIMEOUT_MS = 2000;

export default function DataFieldLoader() {
  const [go, setGo] = useState(false);
  useEffect(() => {
    fieldState.mobile = innerWidth < 900;
    fieldState.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Static first frame: request its image only after `load`, so it never competes with the
    // headline (LCP). The 3D itself starts later still (idle after load), on top of it.
    // After `load` AND after the next paint (rAF + task), so it is never ahead of the headline.
    const showPoster = () =>
      requestAnimationFrame(() =>
        setTimeout(() => document.querySelector(".gl-poster")?.classList.add("on"), 0),
      );
    if (document.readyState === "complete") showPoster();
    else addEventListener("load", showPoster, { once: true });
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let done = false;
    let idleId = 0;
    let timer = 0;
    const cleanup = () => {
      INTENT.forEach((e) => removeEventListener(e, start));
      removeEventListener("load", onLoad);
      if (idleId && w.cancelIdleCallback) w.cancelIdleCallback(idleId);
      clearTimeout(timer);
    };
    function start() {
      if (done) return;
      done = true;
      cleanup();
      if (canRun3D()) setGo(true);
    }
    function onLoad() {
      // Safari has no requestIdleCallback: fall back to a short timeout.
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(start, { timeout: IDLE_TIMEOUT_MS });
      else timer = window.setTimeout(start, 300);
    }
    INTENT.forEach((e) => addEventListener(e, start, { passive: true, once: true }));
    if (document.readyState === "complete") onLoad();
    else addEventListener("load", onLoad, { once: true });
    return () => {
      done = true;
      removeEventListener("load", showPoster);
      cleanup();
    };
  }, []);
  return go ? <DataField /> : null;
}
