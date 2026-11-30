/**
 * Homepage layout — values come straight from Figma ("Resume and Portfolio",
 * page "Portfolio-Homepage": frames "Homepage scene" and "Homepage back",
 * 2026-11-30). One world, 1440 wide and 2705 tall: the first 1024 units are the
 * picnic screen, the rest is "Get your hands dirty".
 *
 * Units are Figma pixels. The stage is scaled to fit the viewport.
 * Rotation: Figma measures counter-clockwise, CSS clockwise. Values here are
 * already CSS degrees. Boxes are the layer's bounding box (centre + size); most
 * exports already carry their rotation, so their `rotate` is 0.
 */

export type Box = {
  cx: number;
  cy: number;
  w: number;
  h: number;
  rotate: number;
};

/** A piece's resting pose: centre, size, CSS rotation. */
export type Pose = Box;

export type Rustler = Box & { kind: "flower-white" | "flower-pink" | "leaf"; flip?: boolean };

export type DragOut = {
  resume: Pose;
  /** Bottom to top, as stacked in Figma. */
  tickets: (Pose & { id: "oracare" | "oce" | "breezy" })[];
  /** Where each ticket sits when spread across the screen (same order as tickets). */
  spread: { cx: number; cy: number; h: number; rotate: number }[];
  /** How far the view drifts down while they spread (world units). */
  spreadDrift: number;
  /** Where the view rests while the tickets lie on the grass (world units scrolled). */
  groundView: number;
  /** Where they're dropped on the grass afterwards, below the picnic (same order). */
  ground: { cx: number; cy: number; h: number; rotate: number }[];
};

export type StageLayout = {
  /** Visible screen. */
  width: number;
  height: number;
  /** Whole world height; the camera slides down to show the bottom of it. */
  worldHeight: number;
  /** At least this much of the artboard's height is always shown (wider windows crop the rest). */
  minVisibleHeight: number;
  /** Artboard y kept in the middle of the window when it's cropped. */
  focusY: number;
  /** Type sizes that don't come from the artwork. */
  type: { headline: number; drawHere: number; chalkScale: number };
  placemat: Box;
  postcard: { cx: number; cy: number; scale: number; rotate: number };
  /** The photo stamp: where it sits on the postcard front, and where it settles (top left). */
  stamp: { from: Box; to: Box };
  resumeButton: Box;
  ukulele: Box;
  ukuleleCue: Box;
  rustlers: Rustler[];
  /** Flowers and leaves scattered further down: around the tickets' spot and the sandpit. */
  rustlersBelow: Rustler[];
  dragOut: DragOut;
  hello: {
    headline: Box;
    sandbox: Box;
    /** Sand surface inside the wooden frame, world units. */
    sand: { x: number; y: number; w: number; h: number };
    /** Flowers lying in the sand that can be dragged around (sand-local units). */
    sandItems: { kind: "flower-white" | "flower-pink" | "leaf"; x: number; y: number; w: number; h: number; rotate: number }[];
    /** "Save as PNG" and "Send to me", centred under the sandbox. */
    sandActions: { cx: number; cy: number; column?: boolean };
    /** Top-left of the engraved "Draw here" (defaults to just inside the sand). */
    drawHereAt?: { x: number; y: number };
    board: Box;
    /** The chalkboard's black oval, world units; `rotate` lines up its axes. */
    boardOval: { cx: number; cy: number; rx: number; ry: number; rotate: number; textRotate: number };
    send: Box;
    /** "Smooth the sand", engraved on the sandbox's bottom beam (centre). */
    smooth: { cx: number; cy: number };
    /** Footer band at the bottom of the world: socials and the footer line. */
    footerBand: { y: number; h: number };
  };
};

/** Postcard in its own upright coordinates (Figma units). */
export const CARD = {
  width: 844.1259155273438,
  height: 613.9857788085938,
} as const;

const PC = { cx: 802.1, cy: 592 };
/** "Get your hands dirty" section, sized to fit one screen on desktop. */
// Arranged by Ayushi in Figma ("Get Your Hands Dirty — desktop", 2026-12-01).
// Figma frame = the last screen on a 1440×900 window; world y = frame y + FRAME_TOP.
const D_WORLD = 2466;
const D_FOOTER = 175;
const FRAME_TOP = D_WORLD - 900;
// Slightly smaller than in Figma (bottom kept) so the headline fits above it on short windows.
const DK_SB = 0.645;
const DK_BOARD = 494.2 / 631;
const D_SB = { cx: 844.9, cy: FRAME_TOP + 452.3 + (883 * (562.2 / 846) - 883 * DK_SB) / 2 };
const D_BOARD = { cx: 400.1, cy: FRAME_TOP + 494 };
const D_SAND = { x: D_SB.cx - (846 * DK_SB) / 2 + 96 * DK_SB, y: D_SB.cy - (883 * DK_SB) / 2 + 126 * DK_SB };

export const DESKTOP: StageLayout = {
  width: 1440,
  height: 1024,
  worldHeight: D_WORLD,
  minVisibleHeight: 800,
  focusY: 540,
  type: { headline: 50, drawHere: 30, chalkScale: DK_BOARD },
  // Same picnic cloth as before, moved (Figma "Placemat (one, shared by both screens)").
  placemat: { cx: 215.5, cy: 485.5, w: 1679, h: 1679, rotate: 0 },
  postcard: { ...PC, scale: 1, rotate: 0 },
  stamp: {
    // On the front: 348 square, centre 992/517 in the frame.
    from: { cx: 992.1, cy: 517, w: 348, h: 348, rotate: 0 },
    to: { cx: 131, cy: 105, w: 100, h: 100, rotate: 0 },
  },
  resumeButton: { cx: 1232, cy: 113.5, w: 132, h: 43, rotate: 0 },
  ukulele: { cx: 0, cy: 626.4, w: 500.3, h: 1519.7, rotate: -23.65 },
  ukuleleCue: { cx: 162.4, cy: 592, w: 341, h: 330, rotate: 0 },
  rustlers: [
    { kind: "flower-white", cx: 308.5, cy: 244, w: 143, h: 146, rotate: 0 },
    { kind: "flower-white", cx: 90.5, cy: 427, w: 143, h: 146, rotate: 0 },
    { kind: "flower-white", cx: 256, cy: 849, w: 106, h: 108, rotate: 0 },
    { kind: "leaf", cx: 259.5, cy: 285, w: 285, h: 218, rotate: 0 },
    // Same leaf, turned round.
    { kind: "leaf", cx: 1273.6, cy: 500.1, w: 285, h: 218, rotate: 0, flip: true },
    { kind: "flower-pink", cx: 811.5, cy: 138.2, w: 193, h: 192, rotate: 0 },
    { kind: "flower-pink", cx: 360.5, cy: 870.2, w: 193, h: 192, rotate: 0 },
  ],
  // Carried on down the page: by the tickets' spot on the grass, round the sandpit,
  // and a few in the sand.
  rustlersBelow: [
    { kind: "flower-white", cx: 330, cy: 1240, w: 106, h: 108, rotate: 25 },
    { kind: "leaf", cx: 1320, cy: 1250, w: 240, h: 184, rotate: 35 },
    { kind: "flower-pink", cx: 1335, cy: 1440, w: 150, h: 149, rotate: 0 },
    { kind: "flower-white", cx: 410, cy: 1530, w: 120, h: 122, rotate: -15 },
    { kind: "flower-pink", cx: 1340, cy: 1900, w: 130, h: 129, rotate: 40 },
    { kind: "leaf", cx: 170.2, cy: 2008.6, w: 210, h: 161, rotate: 160 },
  ],
  dragOut: {
    // The resume shows its top part (the rest stays under the postcard).
    resume: { cx: 595, cy: 355.9, w: 600, h: 418.5, rotate: -19.1 },
    tickets: [
      { id: "oracare", cx: 877, cy: 950.9, w: 250, h: 334.6, rotate: -12.82 },
      { id: "oce", cx: 1192.2, cy: 933.7, w: 250, h: 334.6, rotate: 46.4 },
      { id: "breezy", cx: 1076.3, cy: 934.3, w: 250, h: 334.6, rotate: 19.5 },
    ],
    // Left to right across the screen: Oral Care Ecosystem, Oracare app, Breezy.
    // World positions: the view has drifted 400 down by then, so on screen they sit at y 520.
    spreadDrift: 400,
    // Tickets on the grass (y ~1135-1550 with names) sit mid-screen, below the header band.
    groundView: 800,
    spread: [
      { cx: 720, cy: 950, h: 480, rotate: 2 },
      { cx: 290, cy: 950, h: 480, rotate: -3 },
      { cx: 1150, cy: 950, h: 480, rotate: -1.5 },
    ],
    // Same left-to-right order as the spread (OCE, Oracare, Breezy), so they don't cross.
    ground: [
      { cx: 840, cy: 1300, h: 330, rotate: 5 },
      { cx: 560, cy: 1335, h: 330, rotate: -9 },
      { cx: 1115, cy: 1350, h: 330, rotate: -4 },
    ],
  },
  hello: {
    // Fits one screen (2026-11-30): headline across the top, peeking in under the
    // tickets on the grass; chalkboard left, sandpit right, buttons under each,
    // footer below. Board and sandpit are scaled down (DK_BOARD, DK_SB) to fit.
    // Lowered so it stays on screen when only 800 units of height show (1920×1080 etc.).
    headline: { cx: 720, cy: FRAME_TOP + 143, w: 900, h: 62, rotate: 0 },
    sandbox: { cx: D_SB.cx, cy: D_SB.cy, w: 846 * DK_SB, h: 883 * DK_SB, rotate: 0 },
    // Inside the wooden frame of the sandbox export.
    sand: { x: D_SAND.x, y: D_SAND.y, w: 668 * DK_SB, h: 632 * DK_SB },
    drawHereAt: { x: 657.5, y: FRAME_TOP + 263 },
    board: { cx: D_BOARD.cx, cy: D_BOARD.cy, w: 631 * DK_BOARD, h: 687 * DK_BOARD, rotate: 0 },
    // Fitted to the dark oval of WoodenNote.png (drawn at full size, then scaled).
    // Writing runs at the same -8° as the "Leave a Note here" line in Figma.
    boardOval: { cx: D_BOARD.cx + (313.5 - 315.5) * DK_BOARD, cy: D_BOARD.cy + (348.9 - 343.5) * DK_BOARD, rx: 183, ry: 238, rotate: -28, textRotate: -8 },
    // On the grass under the board.
    send: { cx: 221, cy: FRAME_TOP + 638, w: 150, h: 46, rotate: 0 },
    smooth: { cx: D_SB.cx + 221.8 * DK_SB, cy: D_SB.cy + 350.9 * DK_SB },
    sandItems: [
      { kind: "leaf", x: 986.9 - D_SAND.x, y: FRAME_TOP + 586.2 - D_SAND.y, w: 122.1, h: 93.7, rotate: 20 },
      { kind: "flower-white", x: 1026.6 - D_SAND.x, y: FRAME_TOP + 558.6 - D_SAND.y, w: 58.6, h: 60.1, rotate: 10 },
      { kind: "flower-pink", x: 1031.6 - D_SAND.x, y: FRAME_TOP + 601.8 - D_SAND.y, w: 67.2, h: 66.7, rotate: -20 },
    ],
    // Stacked beside the sandbox: Send to me on top, Save as PNG under it.
    sandActions: { cx: 1212, cy: FRAME_TOP + 612, column: true },
    // Instagram left out (Ayushi, 2026-11-30). Socials get their own footer.
    footerBand: { y: D_WORLD - D_FOOTER, h: D_FOOTER },
  },
};

// ---------------------------------------------------------------------------
// Phone (portrait). Same world, rearranged into a 390-wide column. Pieces keep
// their artwork; sizes come from the desktop ones times a factor.
// ---------------------------------------------------------------------------
const MK = 0.4265; // postcard 360 wide
const M_PC = { cx: 195, cy: 372 };
const M_CARD_LEFT = M_PC.cx - (CARD.width * MK) / 2;
const M_CARD_TOP = M_PC.cy - (CARD.height * MK) / 2;
const M_SB = { cx: 195, cy: 1745, w: 846 * MK, h: 883 * MK };
const M_BOARD = 0.6;
const M_BOARD_C = { cx: 195, cy: 2245 };
const T = 250 * 0.52; // ticket width on the table
const TH = 334.6 * 0.52;

export const MOBILE: StageLayout = {
  width: 390,
  height: 844,
  worldHeight: 2730,
  minVisibleHeight: 640,
  focusY: 400,
  type: { headline: 40, drawHere: 26, chalkScale: M_BOARD },
  placemat: { cx: 40, cy: 230, w: 900, h: 900, rotate: 0 },
  postcard: { ...M_PC, scale: MK, rotate: 0 },
  stamp: {
    // The photo on the postcard front, scaled with the card.
    from: { cx: M_CARD_LEFT + (992.1 - 380.0) * MK, cy: M_CARD_TOP + (517 - 285.0) * MK, w: 348 * MK, h: 348 * MK, rotate: 0 },
    to: { cx: 42, cy: 46, w: 58, h: 58, rotate: 0 },
  },
  resumeButton: { cx: 390 - 64, cy: 46, w: 108, h: 38, rotate: 0 },
  // Peeks in from the bottom left, strings across the screen's lower corner.
  ukulele: { cx: -10, cy: 575, w: 500.3 * 0.5, h: 1519.7 * 0.5, rotate: -23.65 },
  // Same spot as desktop: tucked under the ukulele's neck (desktop offset, at the ukulele's 0.5 scale).
  ukuleleCue: { cx: -10 + 162.4 * 0.5 + 20, cy: 575 - 34.4 * 0.5, w: 341 * 0.5, h: 330 * 0.5, rotate: 0 },
  rustlers: [
    { kind: "flower-white", cx: 60, cy: 135, w: 72, h: 74, rotate: 0 },
    { kind: "leaf", cx: 110, cy: 150, w: 140, h: 107, rotate: 0 },
    { kind: "flower-pink", cx: 320, cy: 150, w: 92, h: 92, rotate: 0 },
    { kind: "flower-white", cx: 350, cy: 535, w: 62, h: 64, rotate: 0 },
    { kind: "leaf", cx: 340, cy: 745, w: 140, h: 107, rotate: 0, flip: true },
    { kind: "flower-pink", cx: 225, cy: 520, w: 86, h: 86, rotate: 0 },
  ],
  rustlersBelow: [
    { kind: "flower-white", cx: 40, cy: 1240, w: 62, h: 64, rotate: 25 },
    { kind: "flower-pink", cx: 355, cy: 1330, w: 80, h: 80, rotate: 0 },
    { kind: "leaf", cx: 60, cy: 1480, w: 130, h: 100, rotate: 35 },
    { kind: "leaf", cx: 340, cy: 2540, w: 120, h: 92, rotate: 160 },
  ],
  dragOut: {
    resume: { cx: 150, cy: 195, w: 600 * 0.48, h: 418.5 * 0.48, rotate: -19.1 },
    tickets: [
      { id: "oracare", cx: 150, cy: 555, w: T, h: TH, rotate: -12.82 },
      { id: "oce", cx: 300, cy: 545, w: T, h: TH, rotate: 46.4 },
      { id: "breezy", cx: 245, cy: 548, w: T, h: TH, rotate: 19.5 },
    ],
    spreadDrift: 300,
    // Two on top, one below (each with its name).
    spread: [
      { cx: 105, cy: 300 + 270, h: 215, rotate: 2 },
      { cx: 285, cy: 300 + 270, h: 215, rotate: -3 },
      { cx: 195, cy: 300 + 540, h: 215, rotate: -1.5 },
    ],
    groundView: 800,
    ground: [
      { cx: 195, cy: 1190, h: 170, rotate: 5 },
      { cx: 72, cy: 1215, h: 170, rotate: -9 },
      { cx: 318, cy: 1225, h: 170, rotate: -4 },
    ],
  },
  hello: {
    headline: { cx: 195, cy: 1450, w: 320, h: 100, rotate: 0 },
    sandbox: { cx: M_SB.cx, cy: M_SB.cy, w: M_SB.w, h: M_SB.h, rotate: 0 },
    sand: { x: M_SB.cx - M_SB.w / 2 + 96 * MK, y: M_SB.cy - M_SB.h / 2 + 126 * MK, w: 668 * MK, h: 632 * MK },
    sandItems: [
      { kind: "leaf", x: 230, y: 232, w: 90, h: 69, rotate: 20 },
      { kind: "flower-white", x: 255, y: 212, w: 44, h: 45, rotate: 10 },
      { kind: "flower-pink", x: 262, y: 246, w: 50, h: 50, rotate: -20 },
    ],
    sandActions: { cx: 195, cy: M_SB.cy + M_SB.h / 2 + 30 },
    smooth: { cx: M_SB.cx + 221.8 * MK, cy: M_SB.cy + 350.9 * MK },
    board: { cx: M_BOARD_C.cx, cy: M_BOARD_C.cy, w: 631 * M_BOARD, h: 687 * M_BOARD, rotate: 0 },
    // Same oval, scaled with the board (the chalk note is drawn at desktop size, then scaled).
    boardOval: { cx: M_BOARD_C.cx + (313.5 - 315.5) * M_BOARD, cy: M_BOARD_C.cy + (348.9 - 343.5) * M_BOARD, rx: 183, ry: 238, rotate: -28, textRotate: -8 },
    send: { cx: 195, cy: M_BOARD_C.cy + 230, w: 150, h: 44, rotate: 0 },
    footerBand: { y: 2530, h: 200 },
  },
};

export const ANCHOR_LEFT = { desktop: false, mobile: false } as const;

/** Portrait viewports (width/height below this) use the phone layout. */
export const MOBILE_MAX_ASPECT = 0.8;
