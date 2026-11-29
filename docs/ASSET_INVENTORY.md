# Asset Inventory

**Rule:** only supplied assets ship. Any temporary stand-in is named `PLACEHOLDER_*` and listed here as **Placeholder**.

**Status key:** Needed · Requested · Supplied · Optimised · In use · Placeholder

**Pipeline:** Ayushi exports PNG @2x into the project root → `scripts/prepare-screen-01-assets.py` makes 1x/2x WebP in `public/assets/<screen>/`. Originals are never edited.

## Screen 1 (S01) — in use
| ID | Asset | Source file (root) | Web files | Notes | Status |
|---|---|---|---|---|---|
| A001 | Grass background | `Grass Blur.png` 2880×2048 | `grass-blur@1x/@2x.webp` | Desktop crop; mobile uses a centre crop of the same image | In use |
| A002 | Envelope | `Envelope.png` 1923×1733 | `envelope@…webp` | Exported when its top was at y=−17; code offsets it to the current −20. Top 17 units cropped | In use |
| A003 | iPod + earphones | `Ipod.png` 1155×1370 | `ipod@…webp` | Desktop rotation baked in; left 46 and bottom 50 units cropped by the frame; mobile adds −62.6° in code | In use |
| A004 | Postcard airmail border | `Pattern PC.png` 1926×1585 | `postcard-pattern@…webp` | Tilt removed in script (upright 1688×1228) | In use (front + back) |
| A005 | Postcard paper | `Offwhite PC.png` 1782×1432 | `postcard-paper@…webp` | Tilt removed in script | In use (front + back) |
| A006 | Stamp — Ayushi photo | `Ayushi Stamp.png` 538×538 | `stamp-ayushi@…webp` | Tilt removed in script | In use (front) |
| — | Postcard lines (5) | Figma vectors | Drawn in SVG | Coordinates from Figma | In use |
| — | Scroll hint | — | CSS | **Styling provisional**, no reference yet | Provisional |
| A009 | Placemat (yellow gingham) | `Placemat.png` 3358×3358 (Figma layer "image 22") | `placemat@…webp` (quality 78, ~940 KB @2x) | Full uncropped cloth, extends past the frame's left/top; desktop only so far | In use (desktop) |
| A010 | Year stamp (wax seal "2026") | `Year Stamp.png` 574×612 | `year-stamp@…webp` | Desktop only so far | In use (desktop) |
| A007 | Front copy | — | — | Text, not image | Needed |
| A008 | Back copy | — | — | Text, not image | Needed |

## Supplied, not yet used
| ID | Asset | Location | Status |
|---|---|---|---|
| A000 | Resume (UX Designer) PDF | GitHub repo `ayushigupta-57/portfolio` | Supplied — candidate for resume download |

## Expected later (from the concept — quantities and formats unknown)
| Screen | Asset | Status |
|---|---|---|
| Case studies | Postcard fronts per project, images, copy | Needed |
| Resume booklet | Pages / cover | Needed |
| Music cards | Artwork, audio + licence | Needed |
| Illustrations | Images | Needed |
| Contact stamps | One per channel | Needed |
| Mystery notes | Artwork + facts | Needed |
| Crayon / studio | Crayon textures, blank postcard | Needed |
| Goodbye note | Stationery | Needed |
| Global | Fonts (web licence), favicon, share image | Needed |

## Hand-off preferences
- **Exports are cropped by the frame edge** when a layer hangs outside it. To get the whole object, turn off *Clip content* on the frame before exporting, or export from a frame where it fits.
- **PNG @2x**, one file per moving piece.
- **Rotation 0** for anything that flips or rotates in code (otherwise the script un-tilts it — works, but costs a resample).
- **Copy as text**, never baked into images.
