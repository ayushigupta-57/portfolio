/**
 * Stop-motion helpers: turn smooth scroll progress into distinct "frames",
 * each with a tiny hand-placed wobble, like objects nudged between shots.
 * Deterministic, so scrolling back and forth always shows the same frames.
 */

/**
 * Which flip style to use. Smooth is the chosen style (Ayushi, 2026-11-29).
 * The stop-motion flip is kept for reference: add ?flip=stopmotion to the URL.
 */
export type FlipStyle = "stopmotion" | "smooth";
export const FLIP_STYLE: FlipStyle = (() => {
  try {
    return new URLSearchParams(window.location.search).get("flip") === "stopmotion" ? "stopmotion" : "smooth";
  } catch {
    return "smooth";
  }
})();

/** Number of frames for the postcard flip in stop-motion style. */
export const FLIP_FRAMES = 12;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Snaps 0..1 progress to one of `frames` steps (0 stays 0, 1 stays 1). */
export function stepped(t: number, frames: number): { t: number; frame: number } {
  const c = clamp01(t);
  if (c >= 1) return { t: 1, frame: frames };
  const frame = Math.floor(c * frames);
  return { t: frame / frames, frame };
}

/** Repeatable pseudo-random number in -1..1 for a given frame and object. */
export function wobble(frame: number, seed: number): number {
  const x = Math.sin(frame * 127.1 + seed * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

/** Jitter for a frame: none at rest (first and last frames) so things land exactly. */
export function jitter(frame: number, frames: number, seed: number, px = 2, deg = 1) {
  if (frame <= 0 || frame >= frames) return { x: 0, y: 0, r: 0 };
  return { x: wobble(frame, seed) * px, y: wobble(frame, seed + 7) * px, r: wobble(frame, seed + 13) * deg };
}

/** Maps overall progress into a sub-range, e.g. range(p, 0.6, 1). */
export const range = (p: number, from: number, to: number) => clamp01((p - from) / (to - from));

export const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
