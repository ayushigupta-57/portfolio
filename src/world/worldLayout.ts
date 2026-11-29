/**
 * The draggable world (Figma "Frame 9"), in world units = Figma pixels with
 * the origin at the grass's top-left (Figma x − 279, y − 313).
 * The placemat is the anchor: every area is placed relative to the same
 * coordinates, so they always line up.
 */

export const WORLD = { width: 2880, height: 2048 } as const;

/** Grass tile size in world units (the tile image is seamless). */
export const GRASS_TILE = { w: 1440, h: 1024 } as const;

/** Screens 1–2 (Figma "Screen 5"): the 1440×1024 postcard scene's top-left. */
export const POSTCARD_AREA = { x: 1440, y: 512, w: 1440, h: 1024 } as const;

/** Studio area (Figma "Screen 6"). */
export const STUDIO_AREA = { x: 0, y: 1024, w: 1440, h: 1024 } as const;

/** Places the camera gently settles on when a drag ends nearby. */
export const SPOTS = [
  { id: "postcard", label: "Postcard", cx: POSTCARD_AREA.x + 720, cy: POSTCARD_AREA.y + 512 },
  { id: "studio", label: "Drawing studio", cx: STUDIO_AREA.x + 720, cy: STUDIO_AREA.y + 512 },
] as const;

/** How close (world units) the view must stop to a spot to settle onto it. */
export const SETTLE_RADIUS = 260;

/** Studio pieces from Figma "Screen 6". */
export const STUDIO = {
  // Exported as its rotated bounding box (rotation baked in).
  cuttingBoard: { x: 0, y: 1163.2, w: 443.4, h: 668.9 },
  // Blank postcard, upright; same card artwork as Screen 1.
  card: { x: 482, y: 1163, w: 844.13, h: 613.99 },
} as const;

/** Placeholder spots for things still to come (clearly labelled on screen). */
export const PLACEHOLDERS = [
  { id: "socials", text: "PLACEHOLDER — social link stamps", x: 560, y: 300, rotate: -4 },
  { id: "mystery", text: "PLACEHOLDER — mystery notes", x: 2380, y: 1780, rotate: 3 },
] as const;
