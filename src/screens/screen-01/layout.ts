/**
 * Screen 01 layout — values come straight from Figma
 * (file "Resume and Portfolio": frame "Screen 1" for desktop,
 * "Frame 8 / Mobile A — same angles" for mobile).
 *
 * Units are Figma pixels inside each artboard. The stage is scaled to fit
 * the viewport, so these never need converting by hand.
 *
 * Rotation: Figma measures counter-clockwise, CSS clockwise. Values here are
 * already CSS degrees.
 */

export type Box = {
  cx: number;
  cy: number;
  w: number;
  h: number;
  rotate: number;
  /**
   * Where the image sits inside the box, when the export was cropped by the
   * Figma frame edge and so covers only part of the layer. Box-local units.
   */
  image?: { x: number; y: number; w: number; h: number };
  /** Size of the object relative to desktop; scales its shadow. Default 1. */
  shadowScale?: number;
};

export type StageLayout = {
  width: number;
  height: number;
  envelope: Box;
  ipod: Box;
  /** Optional: not yet placed in the mobile frame. */
  placemat?: Box;
  /** Wax seal; disappears as soon as the flip starts. */
  yearStamp?: Box;
  /** Second stage: pieces dragged out from under the postcard after the flip. */
  dragOut?: DragOut;
  /** Card centre, scale relative to the desktop card, and tilt. */
  postcard: { cx: number; cy: number; scale: number; rotate: number };
  /**
   * Contact area: the part of the world directly below this screen (artboard
   * units, y beyond `height`). The last scroll stage slides the view down here.
   */
  contact: ContactSpec;
};

export type ContactSpec = {
  title: { cx: number; cy: number; size: number; rotate: number };
  stamps: { x: number; y: number; direction: "column" | "row"; rotate: number[] };
  card: { cx: number; top: number; w: number; rotate: number };
};

/** A piece's resting pose: centre, size, CSS rotation. */
export type Pose = { cx: number; cy: number; w: number; h: number; rotate: number };

export type DragOut = {
  resume: Pose;
  /** Bottom to top, as stacked in Figma. */
  projects: Pose[];
  /** Order in which the project cards fan out, as indices into `projects`. */
  fanOrder: number[];
  /** The stack's pose once it is out, before fanning: the middle card's pose. */
  stackIndex: number;
  /** Scroll stage 3: where each card sits when spread across the table (same order as projects). */
  spread: { cx: number; cy: number; h: number; rotate: number }[];
};

/** Postcard in its own upright coordinates (desktop size, Figma units). */
export const CARD = {
  width: 844.1259155273438,
  height: 613.9857788085938,
  paper: { cx: 422.5627, cy: 306.9928, w: 785.0472, h: 549.6832 },
  stamp: { cx: 684.4129, cy: 161.2751, w: 223.1784, h: 223.1784 },
  lineWidth: 2,
  lines: [
    { x1: 401.5359, y1: 194.9818, x2: 401.5359, y2: 506.1232 }, // divider
    { x1: 454.6063, y1: 359.8868, x2: 755.007, y2: 359.8868 }, // address 1
    { x1: 454.606, y1: 422.1152, x2: 755.0067, y2: 422.1152 }, // address 2
    { x1: 454.6049, y1: 484.343, x2: 755.0055, y2: 484.343 }, // address 3
    { x1: 66.0875, y1: 549.6828, x2: 266.3547, y2: 549.6828 }, // signature
  ],
} as const;

const CARD_TILT = -13.327794081491886;

// Exports are cropped to the desktop frame ("Screen 1"), so each PNG matches the
// layer's visible render bounds there, not its full layer box:
//  - Envelope: exported when its top was at y = -17 (now -20), so the image's
//    first row is 17 units below the envelope's true top. Image 961.5 x 866.5.
//  - iPod: layer box (-46, 339, 623.5 x 735.3); the export is only the visible
//    part, 577.5 x 685, starting 46 units in from the layer's left edge.
const ENV_IMG = { w: 961.5, h: 866.5, cropTop: 17 };
const ENV_LAYER = { w: 961.011, h: 883.298 };
const IPOD_LAYER = { w: 623.475, h: 735.29 };
const IPOD_IMG = { x: 46, y: 0, w: 577.5, h: 685 };

export const DESKTOP: StageLayout = {
  width: 1440,
  height: 1024,
  envelope: { cx: 51 + ENV_IMG.w / 2, cy: -20 + ENV_IMG.cropTop + ENV_IMG.h / 2, w: ENV_IMG.w, h: ENV_IMG.h, rotate: 0 },
  ipod: { cx: IPOD_IMG.w / 2, cy: 339 + IPOD_IMG.h / 2, w: IPOD_IMG.w, h: IPOD_IMG.h, rotate: 0 },
  postcard: { cx: 881.4642, cy: 589.7442, scale: 1, rotate: CARD_TILT },
  // Full, uncropped cloth (Figma layer "image 22"); extends past the frame's
  // left and top edges, so it fills the margin on wide screens.
  placemat: { cx: -574 + 1679 / 2, cy: -354 + 1679 / 2, w: 1679, h: 1679, rotate: 0 },
  yearStamp: { cx: 1153 + 287 / 2, cy: 650 + 306 / 2, w: 287, h: 306, rotate: 0 },
  // World area below Screens 1–2 (world y 1536–2560): placemat's lower edge, then grass.
  contact: {
    title: { cx: 600, cy: 1120, size: 92, rotate: -4 },
    stamps: { x: 150, y: 1330, direction: "column", rotate: [-6, 4, -3] },
    card: { cx: 1000, top: 1290, w: 720, rotate: -2 },
  },
  // Figma "Screen 2" (end state after the flip). Rotations converted to CSS.
  dragOut: {
    resume: { cx: 667.2, cy: 440.33, w: 596.12, h: 516.76, rotate: -30.693 }, // pulled further out (Figma, 2026-11-29)
    projects: [
      { cx: 1272.2, cy: 275.4, w: 224, h: 312, rotate: 34.92 }, // Project3 (Vadodara) — bottom
      { cx: 1216.3, cy: 258.5, w: 237, h: 330, rotate: 16.82 }, // Project2 (Mumbai)
      { cx: 1258.9, cy: 317.8, w: 227, h: 311, rotate: 16.82 }, // Project1 (Ahmedabad) — top
    ],
    stackIndex: 1,
    fanOrder: [0, 2],
    // Left to right: Mumbai, Ahmedabad, Vadodara — all fully visible, slight tilts.
    spread: [
      { cx: 1150, cy: 520, h: 470, rotate: -1.5 }, // Project3 (Vadodara)
      { cx: 290, cy: 520, h: 470, rotate: -3 }, // Project2 (Mumbai)
      { cx: 720, cy: 520, h: 470, rotate: 2 }, // Project1 (Ahmedabad)
    ],
  },
};

// Mobile A reuses the desktop exports, scaled and (for the iPod) re-rotated.
// The box is the full layer; the image sits inside it where it was cropped.
const ENV_S = 422.41 / 960.02;
const IPOD_S = 234.58 / 475.2;
export const MOBILE: StageLayout = {
  width: 390,
  height: 844,
  envelope: {
    cx: -89 + (ENV_LAYER.w * ENV_S) / 2,
    cy: 32 + (ENV_LAYER.h * ENV_S) / 2,
    w: ENV_LAYER.w * ENV_S,
    h: ENV_LAYER.h * ENV_S,
    rotate: 0,
    image: { x: 0, y: ENV_IMG.cropTop * ENV_S, w: ENV_IMG.w * ENV_S, h: ENV_IMG.h * ENV_S },
    shadowScale: ENV_S,
  },
  ipod: {
    cx: -56 + 389.136 / 2,
    cy: 481 + 384.157 / 2,
    w: IPOD_LAYER.w * IPOD_S,
    h: IPOD_LAYER.h * IPOD_S,
    // Figma: 47.581deg in mobile vs -15.056deg baked into the export.
    rotate: -(47.581 - -15.056),
    image: { x: IPOD_IMG.x * IPOD_S, y: 0, w: IPOD_IMG.w * IPOD_S, h: IPOD_IMG.h * IPOD_S },
    shadowScale: IPOD_S,
  },
  postcard: { cx: 199.6589, cy: 432.2088, scale: 379.8566589355469 / CARD.width, rotate: CARD_TILT },
  contact: {
    title: { cx: 195, cy: 844 + 70, size: 52, rotate: -4 },
    stamps: { x: 20, y: 844 + 120, direction: "row", rotate: [-4, 3, -2] },
    card: { cx: 195, top: 844 + 250, w: 360, rotate: 0 },
  },
};

/**
 * Horizontal anchoring of the artboard when the window is wider than it.
 * Both centred: the placemat export is now uncropped and continues past the
 * left edge, and the iPod's cropped edge has no visible content.
 */
export const ANCHOR_LEFT = { desktop: false, mobile: false } as const;

/** Portrait viewports use the mobile artboard. */
export const MOBILE_MAX_ASPECT = 0.8;
