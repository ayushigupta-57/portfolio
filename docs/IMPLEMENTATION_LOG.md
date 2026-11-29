# Implementation Log

Newest first. Every entry: what changed, what was decided, by whom, what's next.

---

## 2026-11-29 — "World" version (separate branch: preview/world)

Alternative concept, kept separate so either can be chosen without rework.
- The whole portfolio is one draggable picnic scene (Figma "Frame 9"), 2880×2048 world units; the placemat is the anchor, every area placed in the same coordinates.
- Opens on the whole world, glides into the postcard (Screens 1–2 reused unchanged).
- Drag (mouse or touch) to travel, with momentum and a gentle settle onto the postcard or studio when the drag ends nearby. Arrow keys also travel.
- Scroll/trackpad near the postcard runs the flip and drag-out as before; Space/Page Down too; tapping the table plays it on touch screens.
- Seamless grass tile generated from Grass Blur (two-pass offset blend).
- Studio area from Figma "Screen 6": cutting board (1× export, TEMPORARY) + blank postcard, labelled placeholder. Social links and mystery notes: labelled placeholder tags.
- Known: phone view uses the desktop layout of the postcard scene (cards partly off-screen); proper mobile layout still to design.

---

## 2026-11-29 — Click cue, resume letter, project spread (preview)

- Click cue (periodic pop + hover lift), resume letter overlay with PDF download, project spread overlay with hover flip (Ayushi).
- Placeholders: resume text, card backs, case-study links, latest PDF — Ayushi to supply.
- Fixed during testing: an empty full-stage layer blocked clicks; overlay drew under the 3D postcard (now portalled + isolated); browser backdrop blur failed over 3D layers (table now blurred directly); a filter flattened the card flip (moved to the outer card).

---

## 2026-11-29 — Screen 2 drag-out (preview)

- Scroll stage 2 added: resume + project bundle dragged out from under the postcard in stop-motion, simultaneously; cards then fan one by one (Ayushi).
- Tried a stop-motion flip; Ayushi chose smooth. Flip made smoother with a spring between scroll and flip (no jumps per wheel notch). Stop-motion flip kept at `?flip=stopmotion`.
- Scroll length: one extra screen-height for stage 2 (Ayushi: may shorten later).
- Checked end state against Figma "Screen 2". Known difference: iPod is drawn above the postcard (as in Screen 1); in Screen 2 it is below.

---

## 2026-11-28 — New placemat

- Replaced with Ayushi's uncropped placemat (Figma layer "image 22", 1679×1679 at −574, −354).
- Scene is now centred on wide screens: the cloth continues past the frame's left edge, so extra width shows more cloth on the left and grass on the right instead of a hard edge.
- Placemat compressed at quality 78 (942 KB @2x) — largest asset on the page.

---

## 2026-11-28 — Shadows

- Light direction read from the photos: top-left. All shadows fall down-right.
- Two-layer drop shadows (contact + ambient) on placemat, envelope, postcard, iPod and wax seal; scaled down on mobile with each object.
- Shadows are cast from un-rotated layers so the direction never turns with an object.
- Postcard: resting shadow fades out as it lifts, in-air shadow direction corrected for the card's tilt.
- Workflow: changes go to a `preview/*` branch + pull request; Vercel posts a preview link; merging puts it live.
- Mobile placement of placemat and seal deferred by Ayushi.

---

## 2026-11-28 — Screen 1 v2

**Changed (Ayushi's direction)**
- Single screen: removed the "next section" placeholder. Scrolling only turns the postcard; the page ends with the flip.
- Added placemat and year stamp (wax seal) from Figma. Seal fades out as the flip starts and returns at the top.
- Paper-style flip (from the reference recording): leading-edge curl, bow, lift, moving shadow.

**Fixed**
- Exports are cropped to the Figma frame, so images now use the layers' visible render bounds. iPod had been drawn ~8% too large and envelope ~2% stretched (also in v1).
- Desktop artboard anchored left so the cropped placemat meets the window edge.

**Checked**: pixel comparison with Figma "Screen 1" (all objects within ~1px); 390×844, 1366×768, 1440×1024, 1920×1080; reduced motion.

**Versions**: v1 source kept at `versions/screen-01-v1-source.zip`; v1 and v2 previews both kept.

**Open**: placemat and seal not yet placed on Mobile A; on screens wider than 1440×1024 proportion the scene sits left with extra grass on the right.

---

## 2026-11-28 — Screen 1 built

**Direction set (Ayushi)**
- Reference: Aarya Shah's portfolio (Wall of Portfolios) for interaction, navigation and tone — patterns, not its signature visuals.
- Navigation leaning towards a guided scroll; Screen 1 is the first scroll scene. IA doc to be revised once the next screens are known.

**Built**
- Vite 8 + React 19 + TypeScript + Motion 14. Project lives in Ayushi's `Portfolio Assets` folder.
- S01: desktop + mobile layouts from Figma, scroll-scrubbed pinned postcard flip, back face, scroll hint, reduced-motion fade, placeholder next section.
- Asset script: un-tilts postcard pieces, outputs 1x/2x WebP (~1 MB total at 2x).

**Checked**
- Chrome at 1440×1024, 1366×768, 390×844 (2x), and 390×844 with reduced motion, at 0/25/50/75/100% of the flip. Matches Figma placement; reduced-motion back-face bug found and fixed.

**Known gaps**
- Grass on mobile is a centre crop of the desktop export, so it differs slightly from the Figma mobile frame.
- Scroll-hint styling is provisional.
- Not yet tested on a real phone or in Safari/Firefox.

**Next**
- Ayushi: review preview; send front/back copy and the next screen.

---

## 2026-11-23 — Project setup (no website code yet)

**Repository inspection**
- `ayushigupta-57/portfolio` (GitHub, public) contains one commit and one file: `Ayushi Gupta- UXDesignerResume.pdf`.
- No code, no package.json, no config. **Greenfield project.**

**Created**
- `docs/` with the six project documents.
- Initial IA (text in INFORMATION_ARCHITECTURE.md, visual map on FigJam).

**Decided (by Ayushi, in the brief)**
- Concept, roles, process, implementation rules.
- Starting stack: React, Vite, TypeScript, CSS Modules, Motion, Canvas, Supabase (only if needed), Vercel.

**Proposed, awaiting approval**
- Case studies and Postcard studio get their own URLs; other objects are overlays on the Desk.
- Dependency list below.

**Dependencies (candidates — nothing installed)**
| Package | Latest | Need | Status |
|---|---|---|---|
| react, react-dom | 19.3 | Core | Decided |
| vite | 8.3 | Build | Decided |
| typescript | 7.0 | Language | Decided |
| motion | 14.14 | Animation, gestures, drag, layout transitions | Decided |
| react-router | 8.5 | Deep links for case studies / studio | Provisional — depends on IA approval |
| Canvas API (built-in) | — | Crayon + studio drawing, PNG export via `toBlob` | Decided |
| perfect-freehand | 1.2 | Pressure-aware stroke shapes | Provisional — test against crayon reference first; a texture-stamp brush may suit wax crayon better |
| @supabase/supabase-js | 2.119 | Goodbye note storage (text + drawing images) | Deferred until S14 |
| vite-imagetools or sharp | 12.0 | Responsive WebP/AVIF generation | Provisional |
| ESLint + Prettier | — | Code quality | Provisional |
| Vitest + Testing Library | — | Tests for drawing/export logic | Provisional |
| Lottie / video | — | Only if the envelope reference needs frame-based animation | Not needed yet |

**Next**
- Ayushi to review IA and answer open questions Q1–Q10 where possible.
- Ayushi to send first screen reference.
