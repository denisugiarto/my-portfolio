/**
 * Tiny shared state between the home page controller (DOM: scroll tracking, counter,
 * terminal) and the lazily loaded 3D data field. Mirrors `state` / `api` / `setFixed`
 * in the v4 prototype.
 */
export type FieldMode = "field" | "chart" | "layers" | "away" | "initials";

export const TOTAL_BAD_RECORDS = 24000;

export const fieldState = {
  mode: "field" as FieldMode,
  /** Scroll progress through the Case section, 0..1 */
  storyP: 0,
  /** Highlighted stack layer (0..3) or -1 */
  hiLayer: -1,
  /** Viewport < 900 px at load (same rule as the prototype) */
  mobile: false,
  reduce: false,
  /** Last ratio shown by the counter (0..1). */
  fixedRatio: 0,
  /** Called when `mode` changes; the 3D field sets this to recompute targets. */
  onMode: () => {},
};

export const fieldApi: {
  fixAll: null | (() => void);
  corrupt: null | (() => void);
  setDev: null | ((on: boolean) => void);
  /** Counter / button UI; set by the page controller. */
  setFixed: (ratio: number) => void;
} = {
  fixAll: null,
  corrupt: null,
  setDev: null,
  setFixed: () => {},
};

/** Prototype easing (cubic in-out). */
export const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
