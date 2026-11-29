/**
 * Photoreal drop shadows for Screen 1.
 *
 * Light source: top-left (read from the photos — highlights sit on the
 * top-left edges of the wax seal, the iPod and the placemat folds), so every
 * shadow falls down and to the right.
 *
 * Each object gets two layers:
 *  - contact: tight and darker, where the object meets the surface below
 *  - ambient: soft and wide, sized by how high the object sits above it
 *
 * Values are in desktop Figma units; mobile multiplies by the object's scale.
 */

type Layer = { dx: number; dy: number; blur: number; alpha: number };
export type ShadowSpec = { contact: Layer; ambient: Layer };

/** Warm, slightly green-brown shade so shadows sit naturally on grass and cloth. */
const TONE = "28, 24, 8";

export const SHADOWS = {
  // Fabric lying on grass; folds lift it a little.
  placemat: { contact: { dx: 2, dy: 3, blur: 3, alpha: 0.22 }, ambient: { dx: 9, dy: 13, blur: 22, alpha: 0.2 } },
  // Thin paper with some thickness from the flap and embroidery.
  envelope: { contact: { dx: 1.5, dy: 2, blur: 2.5, alpha: 0.3 }, ambient: { dx: 6, dy: 9, blur: 16, alpha: 0.2 } },
  // Card on top of the envelope / grass.
  postcard: { contact: { dx: 1.5, dy: 2, blur: 2, alpha: 0.32 }, ambient: { dx: 7, dy: 10, blur: 18, alpha: 0.22 } },
  // Loose sheets dragged out from under the postcard.
  paperLarge: { contact: { dx: 1.5, dy: 2, blur: 2, alpha: 0.3 }, ambient: { dx: 6, dy: 9, blur: 16, alpha: 0.2 } },
  paperSmall: { contact: { dx: 1.2, dy: 1.6, blur: 1.6, alpha: 0.3 }, ambient: { dx: 4, dy: 6, blur: 10, alpha: 0.2 } },
  // Thickest object; the earphone cables share the same image, so this is a
  // middle value between the device (~1 cm) and the cables (~3 mm).
  ipod: { contact: { dx: 2.5, dy: 3.5, blur: 3, alpha: 0.36 }, ambient: { dx: 10, dy: 15, blur: 22, alpha: 0.24 } },
  // Raised blob of wax.
  yearStamp: { contact: { dx: 2.5, dy: 3.5, blur: 3.5, alpha: 0.38 }, ambient: { dx: 9, dy: 13, blur: 18, alpha: 0.26 } },
} satisfies Record<string, ShadowSpec>;

/** CSS filter for a shadow spec. `amount` fades it (0..1), `scale` sizes it. */
export function shadowFilter(spec: ShadowSpec, scale = 1, amount = 1): string {
  if (amount <= 0) return "none";
  const one = (l: Layer) =>
    `drop-shadow(${(l.dx * scale).toFixed(2)}px ${(l.dy * scale).toFixed(2)}px ${(l.blur * scale).toFixed(2)}px rgba(${TONE}, ${(l.alpha * amount).toFixed(3)}))`;
  return `${one(spec.contact)} ${one(spec.ambient)}`;
}
