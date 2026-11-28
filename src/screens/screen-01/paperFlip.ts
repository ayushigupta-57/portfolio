/**
 * Paper-flip physics (pure maths, no DOM).
 * Given scroll progress 0..1, returns how the card is turned, bent and lifted.
 * Tuned against Ayushi's reference recording (Aarya Shah portfolio flip).
 */

export const STRIPS_PER_HALF = 16;

export type FlipPose = {
  /** Whole-card turn in degrees (0 = front up, -180 = back up). Right edge rises first. */
  turn: number;
  /** Lift off the table in card units (pushes the card towards the viewer). */
  lift: number;
  /** Per-strip bend in degrees, from the centre outwards. */
  rightBends: number[];
  leftBends: number[];
  /** 0..1, how far off the table the card is (drives the shadow). */
  air: number;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** Total bow across each half of the card at the middle of the flip. */
const BOW_DEG = 34;
/** Extra curl on the leading (right) edge, strongest early in the flip. */
const CURL_DEG = 46;

export function poseAt(progress: number, cardWidth: number): FlipPose {
  const p = clamp01(progress);
  const turn = -180 * easeInOut(p);
  const bow = BOW_DEG * Math.sin(Math.PI * p);
  // Leading edge lifts first, then relaxes as the card comes over.
  const curl = p < 0.65 ? CURL_DEG * Math.sin((Math.PI * p) / 0.65) : 0;

  const n = STRIPS_PER_HALF;
  const rightBends: number[] = [];
  const leftBends: number[] = [];
  for (let k = 0; k < n; k++) {
    const t = k / (n - 1);
    // Bow spread evenly; curl weighted towards the outer edge.
    rightBends.push(bow / n + (curl * 2 * t * t) / n);
    leftBends.push(bow / n);
  }

  const air = Math.sin(Math.PI * p);
  // Enough lift that the turning half never dips below the table.
  const lift = (cardWidth / 2) * Math.abs(Math.sin((turn * Math.PI) / 180)) * 0.85 + air * 40;

  return { turn, lift, rightBends, leftBends, air };
}

/**
 * Darkening for a strip based on how far it faces away from the viewer.
 * angle = the strip's total rotation in degrees.
 */
export function shadeFor(angleDeg: number): number {
  const c = Math.abs(Math.cos((angleDeg * Math.PI) / 180));
  return 0.42 * (1 - c);
}
