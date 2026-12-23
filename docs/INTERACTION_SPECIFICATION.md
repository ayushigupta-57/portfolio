# Interaction Specification

The central design specification. One block per screen. A screen moves to **Approved** only after you sign off on the summary; code starts after that.

**Status key:** Not started · Awaiting reference · In analysis · Awaiting approval · Approved · Building · Built · Revised

## Summary
| ID | Screen | Status |
|---|---|---|
| S01 | Screen 1 — Postcard on the grass | Built (copy pending) |
| S02 | Screen 2 — Resume and projects dragged out (same screen, scroll stage 2) | Built (preview) |
| S03 | Desk | Awaiting reference |
| S04 | About letter | Awaiting reference |
| S05 | Project postcard | Awaiting reference |
| S06 | Case study | Built (overlay, fade-in on scroll) |
| S07 | Resume booklet | Awaiting reference |
| S08 | Music play cards | Awaiting reference |
| S09 | Illustrations | Awaiting reference |
| S10 | Contact stamps | Awaiting reference |
| S11 | Mystery notes | Awaiting reference |
| S12 | Crayon mode | Awaiting reference |
| S13 | Postcard studio | Awaiting reference |
| S14 | Goodbye note | Awaiting reference |

---

## Template (copy per screen)

### SXX — Screen name
**Status:**
**Purpose:**
**Entry points:**
**Exit points:**

**Layout and positioning**
- Desktop:
- Tablet:
- Mobile:

**Interactive elements and states**
| Element | Default | Hover | Focus | Active / pressed | Disabled | Touch |
|---|---|---|---|---|---|---|

**Animation and transitions**
| Trigger | Motion | Duration / easing | Reduced-motion version |
|---|---|---|---|

**Keyboard**
- Tab order:
- Keys:

**Screen reader**
- Announced as:

**Assets required:** (IDs from ASSET_INVENTORY.md)
**References:** (links / filenames)
**Open questions:**
**Decisions log:**

---

<!-- Screen blocks are added below as references arrive. -->

### S01 — Screen 1: Postcard on the grass
**Status:** v2 built 2026-11-28 · front and back copy pending · placemat and seal not yet placed on mobile
**Purpose:** First screen. Introduces Ayushi through a postcard that turns over as the visitor scrolls.
**Entry points:** Page load (top of site).
**Exit points:** None for now — the site is this one screen. Scrolling only drives changes on this screen; the page ends when the flip ends.

**Layout and positioning** (all values from Figma, file "Resume and Portfolio")
- Desktop: frame "Screen 1" (1440×1024). Artboard scaled to fit the viewport; grass fills any spare space.
- Mobile: frame "Frame 8 / Mobile A — same angles" (390×844), as adjusted by Ayushi. Used for portrait viewports (width ÷ height < 0.8).
- Tablet: uses mobile artboard in portrait, desktop in landscape. Not separately designed.
- Layer order: grass → placemat → envelope → postcard → iPod → year stamp (wax seal).
- Desktop artboard is anchored to the window's left edge (placemat and iPod are cropped at the frame's left edge); spare width on wide screens shows grass on the right.

**Interactive elements and states**
| Element | Default | Scroll | Touch | Keyboard |
|---|---|---|---|---|
| Postcard | Front (airmail border, stamp, divider, address lines) | Turns with scroll, ½ scroll = ½ turn | Same as scroll | Space / arrows / Page Down scroll as normal and drive the flip |
| Scroll hint | Visible on load | Fades out over the first 8% of the flip | — | Hidden from screen readers (decorative) |
| Year stamp (wax seal "2026") | Visible on the postcard's corner | Fades out with a slight lift over the first 6% of the scroll; returns when scrolled back to the top | Same | Alt text "Wax seal: 2026" |
| Grass, placemat, envelope, iPod | Static | Static | Static | — |

**Animation and transitions**
| Trigger | Motion | Duration / easing | Reduced-motion version |
|---|---|---|---|
| Scroll through the pinned screen | Paper flip around the card's own tilted (13.3°) axis: right edge curls up first, card bows and lifts off the grass with a moving shadow, turns over, settles flat. Screen stays pinned | Tied 1:1 to scroll; one screen-height of scroll for the full turn | No rotation; back fades in over the front between 40–60% |
| Scroll up | Card turns back | Same | Same, reversed |
| Load | Scroll hint wheel nudges down, looping | 1.6s ease-in-out | Wheel still |

**Shadows** (light from top-left, read from the photos)
- Every object casts a two-layer shadow down-right: a tight contact shadow plus a soft ambient one, sized by how high it sits (placemat and paper shallow, iPod and wax seal deeper). Values in `src/screens/screen-01/shadows.ts`.
- The postcard's resting shadow fades as it lifts; the in-air shadow takes over and also falls down-right.

**Faces**
- Front: Pattern PC + Offwhite PC + Ayushi Stamp + 5 lines (drawn in SVG from Figma coordinates).
- Back: Pattern PC + Offwhite PC (per Ayushi, 2026-11-28). Copy to come.

**Screen reader:** Section labelled "Postcard". Stamp alt "Ayushi Gupta". Other artwork decorative. Both faces' text will be real text, front then back.

**Assets required:** A001–A006 (see ASSET_INVENTORY.md)
**References:** Figma "Resume and Portfolio" → page Portfolio-Homepage → "Screen 1", "Frame 8 / Mobile A — same angles"
**Open questions:** Front and back copy; final scroll-hint styling; what the next section is.
**Decisions log:**
- 2026-11-28 Flip is scroll-scrubbed, screen pinned during flip, reversible by scrolling up (Ayushi).
- 2026-11-28 Back = off-white + airmail border; flip length = one screen-height; scroll hint added (Ayushi).
- 2026-11-28 Mobile layout = Mobile A with Ayushi's edits (Ayushi).
- 2026-11-28 v2: one screen only — scrolling changes/flips elements on this screen, never scrolls to another section (Ayushi).
- 2026-11-28 v2: placemat and year stamp added from Figma; year stamp disappears once the flip starts (Ayushi).
- 2026-11-28 Photoreal drop shadows on every object, consistent with the light source (Ayushi).
- 2026-11-28 Mobile placement of placemat and seal deferred (Ayushi).
- 2026-11-28 Flip must feel like real paper, matching the reference recording (Ayushi). Built as 32 bending strips with per-strip shading; flat faces at rest.


### S02 — Screen 2: resume and projects dragged out
**Status:** Built 2026-11-29 (preview). Same screen as S01; second scroll stage.
**Reference:** Figma "Screen 2" (end state).
**Scroll timeline:** total = 1 screen + 2 screen-heights of scroll. First half: postcard flip (S01). Second half: drag-out.
**Drag-out**
- Resume and the project bundle start fully hidden under the postcard, lined up with it, and come out **at the same time** (first 60% of the stage), 8 stop-motion frames, each with a small wobble (±2px, ±1°), landing exactly on Figma positions.
- Bundle comes out as one stack (pose of the middle card), then **fans one card at a time**: Vadodara card, then Ahmedabad card (3 frames each).
- Scrolling up reverses frame by frame; pieces are hidden while the card is turning.
- Shadows: paper shadows from the top-left light.
- Reduced motion: 3 still steps, no wobble.
**Flip style:** smooth (chosen by Ayushi 2026-11-29), with a light spring so it glides between mouse-wheel notches and eases to rest. Stop-motion flip kept for reference at `?flip=stopmotion`. Drag-out stays stop-motion.
**Assets:** Resume.png, Project1–3.png (upright, @2x). ResumeOpen.png kept for a later unfold.
**Open questions:** final flip style; iPod above or below the postcard (Screen 1 vs Screen 2 differ); click behaviour for resume and cards; mobile.

**Click cue and panels (2026-11-29)**
- Once the drag-out has landed, the resume and project cards are clickable. Cue: each piece pops up briefly every ~3.6s (staggered) until the visitor opens something; hover/focus lifts it with a deeper shadow; pointer cursor. Reduced motion: no repeating pop.
- **Resume** → the ResumeOpen letter opens over the table (table blurred but visible either side). Long, scrollable letter built from top + repeating 5-wave strip + bottom of ResumeOpen.png. Content: labelled placeholder (Ayushi to supply). Download link at the bottom → `public/resume.pdf` (currently the June 2026 PDF; Ayushi will send the latest).
- **Projects** → the three cards spread side by side over the blurred table, each fully visible, slight tilts. Hover/focus flips a card (lift + turn); click opens its case study (links to come). Touch: first tap flips, second opens. Card backs: labelled placeholder until artwork arrives.
- Close: × button, Escape, or click the blurred area. Page scroll is locked while open, so the postcard doesn't move.
- Data: `src/screens/screen-01/projects.ts` (titles, case-study URLs, back artwork, PDF).

**More click cues (2026-11-29, Ayushi)**
- **Handwritten labels** on taped paper tags with a doodled arrow: "my resume, open me" → resume, "my work" → project bundle. Appear when the drag-out lands; clicking a label opens the same panel. PROVISIONAL: wording and lettering (Caveat font) until Ayushi supplies her own handwriting and words.
- Idle nudge (5s slide/fan) was tried and removed (Ayushi, 2026-11-29).
- **End-of-scroll hint**: the pill returns as "Click the resume or a card to open" once everything has landed; hidden after the first open.
- The earlier periodic pop is kept.

- 2026-11-29 Resume pulled further out in Figma Screen 2: centre (667.2, 440.3), was (703.2, 488.3).

- 2026-11-29 While the project spread is open, the bundle (and its "my work" label) is removed from the blurred table — the cards are "picked up". On close they reappear in their table position after the spread has gone (Ayushi).

- 2026-11-29 Hover pull-out kept (Ayushi): on hover/focus the resume slides further out from under the postcard; the project cards fan open. Idle (timed) nudge stays removed.
- 2026-11-29 Periodic pop removed: nothing moves on a timer. Pull-out only on hover/focus — over the piece itself or its label. Resume moves 12px out, cards fan a few degrees (Ayushi).
- 2026-11-29 Card hover is per card again: only the hovered card slides out and turns slightly; the "my work" label still fans the whole bundle (Ayushi).


### S03 — Contact ("say hello")
**Status:** Built 2026-11-29 (provisional design; Ayushi's Figma later).
- One more scroll after the drag-out slides the view DOWN the same world (not a new page): the placemat and seamless grass continue from Screens 1–2 into this area (Ayushi, 2026-11-29). Positions in `layout.ts` → `contact`.
- Social stamps: LinkedIn, Email (address shown), Behance (appears once the URL is added in `src/config.ts`).
- "Send a note to me" postcard: name*, email*, note* → saved to a private Supabase table (`supabase/notes.sql`). Visitors can only add notes; Ayushi reads them in the Supabase dashboard. Honeypot field against bots. Thank-you uses the sender's name.
- Until Supabase keys are set in `src/config.ts`, the card shows "Write to me at <email>" instead of the form.

**2026-11-29 — Projects open on scroll, not click (Ayushi)**
Scroll stages (desktop): 1 flip → 2 drag-out → 3 project cards spread across the dimmed table (left to right Mumbai, Ahmedabad, Vadodara; all fully visible) → 4 spread holds still (added 2026-11-29 at Ayushi's request: it went away too fast) → 5 cards gather back into the bundle, then the view slides down to "say hello". Each stage = one screen-height of scroll (total 5).
- Resume: still opens on click (letter overlay).
- Spread cards: click opens the case study (links to come; tooltip "case study coming soon"). Hover lifts the card. The card flip on hover is off for now (backs are placeholders) — to revisit when back artwork exists.
- "my work" label: scrolls on to the spread. End-of-scroll hint: "Click the resume to open it · keep scrolling for my work".
- The click-to-open project overlay is removed (component kept in the repo).
- Mobile: flip → contact (no resume/cards on mobile yet).

### Case study — Breezy (`/work/breezy`)
**Status:** Rebuilt 2026-11-29 after Ayushi's new reference (Aarya Shah, Wall of Portfolios). The earlier separate page (chapter sidebar, editorial masthead) is retired; it stays in git history.
- Opens like the resume: a sheet of paper rises over the table, the table blurred behind it. Opened from the Vadodara card (3rd card) in the project spread. The address changes to `/work/breezy` so the link can be shared; opening that link shows the table at the spread with the case study open.
- Closes with "← Back" (fixed top-left), Escape, a click on the blurred table, or the browser's back button. The table stays at the open spread.
- Opening, written like the reference: title, two plain first-person sentences, a row of facts (Role, Team, Timeline, For, Status), a "Play Breezy →" button (the academic-project note was removed: visitors won't have the flute kit). The project card sits top-right with wavy cancellation lines. Wording is a draft until Ayushi approves it.
- Expressions slide is animated too (frog, owl, bluebird, butterfly GIFs from Ayushi, composed into one row matching the Figma frame); Character motion slide likewise (frog jump, owl, bluebird and butterfly fly loops). First slide is animated (Ayushi's GIF, served as a looping muted MP4 with a still poster; reduced motion shows the still).
- Below: the 19 Figma frames (1920-wide images, words as hidden text). Each one waits until it is well on screen, then rises (72px) and fades in over 1.1s (once). Reduced motion: short fade only.
- End: "More work" row with the other project cards (Mumbai, Ahmedabad); a card opens its case study once its link exists, until then it says "Case study coming soon". "Back to the table" button removed (Ayushi, 2026-11-29).
- Left out for now: the gameplay video slot.

### Case study — Oral Care Ecosystem (`/work/oral-care`)
**Status:** Built 2026-11-29. Content: Figma "Resume and Portfolio / Portfolio- OraCare / Case Study Final — Refined", 17 frames exported (the "My role" slide removed by Ayushi) as 1920-wide images (the grey background frame left out). Opens from the Mumbai card (middle card), the same way as Breezy: sheet over the blurred table, fade-in on scroll, "More work" row at the end. The sheet is white to match these slides (Breezy's is off-white). Opening text and facts are a draft from the Figma content until Ayushi approves them; no play link.

### Case study — Oracare app (`/work/oracare`)
**Status:** Built 2026-11-29. Content: Figma "Oracare- Interface for Mobile / Case Study — Oracare App", 18 frames as 1920-wide images. Left out: the duplicate cover, the "read on Behance" line and the "Play the prototype / Read the ecosystem" button bar (images of buttons wouldn't be clickable). Instead the opening has a "Read the Oral Care Ecosystem case study" link that opens that case study over the table; replaced 2026-11-30 by two buttons side by side, "Onboarding prototype" and "Daily user prototype" (Figma prototypes, new tab); the ecosystem link was removed from the opening. Opens from the Ahmedabad card (left card). Opening text and facts are a draft until Ayushi approves them.
- 2026-11-30: user flow 1 and 2 slides replaced with Ayushi's animated versions (GIFs served as looping muted MP4s, 1152 wide; reduced motion shows the first frame).
- 2026-11-30: Oral Care Ecosystem — added the Service Blueprint slide (Figma 356:485) after "The System Design", before the kiosk slide.
- 2026-11-30: Oracare app heading "Oracare: Dental Companion App"; Platform fact removed; Status "Android APK".
- 2026-11-30: Spread now holds for two screens of scroll before the cards gather (6 stages on desktop). Decorative artwork no longer takes clicks: the iPod image's transparent box was covering most of the resume.
- 2026-11-30: Added a full screen of rest after the drag-out (7 stages on desktop) so the resume can be clicked; before, the resume was only clickable in a ~40px band between the drag-out ending and the spread starting.
- 2026-11-30: Note form — email optional ("Your email (optional, if you'd like a reply)"); thank-you promises a reply only when an email was left. Needs the SQL at the end of supabase/notes.sql.
- 2026-11-30: Resume letter shows the resume printed on the ResumeOpen paper (blue recoloured to the frame red), shortened sheet, download button in the band under Education; resume text hidden for screen readers.

## Homepage v2 (2026-11-30, desktop)
Figma: "Homepage scene" (489:2042) and "Homepage back" (498:2344). One world 1440 × 2705; the camera slides down it.
- **Front:** straight postcard (Postcard.png, stamps and text baked in), picnic cloth, ukulele + "Strum it, it plays!" napkin, flowers and leaves.
- **Always on screen:** "Resume →" (top right) opens the resume letter from anywhere. The photo stamp lifts off the postcard as it flips and settles top left; clicking it scrolls back to the front.
- **Flowers and leaves:** a gust pushes them away from the pointer on hover (tap on touch), they flutter and stay; drift capped at 70 units.
- **Ukulele:** sweeping across the strings plucks them (synthesised notes); three strings in one sweep = strum = "Stack 1" fades in at 30 % volume and loops. Mouse: press-and-drag always works; a plain hover sweep works after any click on the page (browser sound rules). Touch: swipe. "Stop music" pill bottom right of the window while playing; strumming again restarts it.
- **Scroll stages (8):** flip → drag-out (resume, then Oracare, OCE, Breezy tickets, stop motion) → rest (resume clickable) → tickets spread across the screen → two screens of hold (click a ticket = its case study) → tickets gather, view slides down to "Get your hands dirty".
- **Sandpit:** press and drag to draw grooves in the sand; "Smooth the sand" (under the box) rakes it flat. Nothing saved.
- **Chalkboard note:** Urbanist chalk text at -8°, "Leave a Note here :)" on an arc following the oval; note, "— signed," name (needed), email (optional); typed letters fade in like chalk. "Send note →" on the grass below; Enter in name/email also sends. Sent: board wipes, "Thank you, {name}. Your note is on its way to me." Goes to Supabase `notes`.
- **Socials:** LinkedIn, Behance, Gmail (Instagram removed); footer line unchanged.
- Deviations from Figma: headline moved right of the docked photo stamp and set at 56 px; socials and footer moved ~35 units down to fit the Send button.
- Mobile: not built yet; phones show the desktop scene scaled down.
- 2026-11-30 (round 2): note text moved clear of the arc title; chalk brighter; sand grooves now lit like dug-in finger marks (shadowed upper wall, lit lower wall, darker floor, pushed-up ridge); "Smooth the Sand" engraved on the sandbox's bottom beam; while the view slides down, the world disappears under a line just below the photo stamp and Resume button (header band, soft fade); ukulele silent while music plays, strummable again after "Stop music"; tickets are dropped on the grass below the picnic after the spread (clickable there too) instead of going back under the postcard; socials and footer line moved to their own footer band at the bottom (world now 2880 tall).
- 2026-11-30 (round 3): strumming needs a press (click-and-drag / touch), never hover; strings silent whenever the ukulele isn't plainly on screen (tickets spread, view moved down, a panel open) or music plays; strings tuned to an F major chord (A C F A) — "Stack 1" opens on F major (~105 BPM) — and the track starts right on the strum, already audible; the view slides down while the tickets settle on the grass so they're followed; ticket names under each ticket when spread and on the grass, underline on hover; hello row: headline top aligned with the sandbox frame top, chalkboard moved 150 down under it.
- 2026-11-30 (round 4): view drifts 400 down while the tickets spread (towards the grass where they land); flowers and leaves carried down the page (by the tickets, round the sandpit, three in the sand); "Draw here" pressed into the sand top left; footer second line "Made with Figma, Claude Code and GitHub" in lighter Instrument Sans.
- 2026-11-30 (round 5): 9 stages — tickets drop to the grass while the view follows to a resting view (tickets mid-screen, below the header), a half-stage pause there, then the slide to the bottom; "Draw here" 46px extra bold; email field placeholder "your email".
- 2026-11-30 (round 6): wide windows fill the width (at least 800 units of height shown, artboard y 540 centred) instead of leaving grass margins, so full-screen desktops match Figma (ukulele half off-screen); stamp and Resume button keep their Figma distances from the window corners; one scroll fewer (drag-out done in ~55% of its stage, spread straight after); on wide windows the slide down stops at "Get your hands dirty" before the footer.
- 2026-11-30 (round 7): header strip removed — the world scrolls freely under the photo stamp and Resume button; spread tickets moved lower (and slightly smaller) so they clear the top; hello stop puts the headline just under the buttons.
- 2026-11-30 (round 8): plucked strings shimmer (blurred copy swings and dies away); music preloaded and starts at full background volume the instant the strum lands; after the first play the music button stays: "Stop music" / "♪ Strum again" (restarts the music); flowers and leaf in the sand are draggable and part of the picture; under the sandbox: "Save as PNG" (sand + grooves + flowers, 2x) and "Send to me" (JPEG file to the private Supabase Storage bucket `drawings`, SQL in supabase/notes.sql).
- 2026-11-30 (round 9): two scrolls fewer — 6 stages (flip, drag-out, spread done in half its scroll, then drop/rest/slide); first screen loads only what it shows: tickets, resume sheet, sandpit, chalkboard and music load after the first scroll/touch or 1.8 s idle; images recompressed (placemat resized to 2520px); browser caching for /assets and /audio.
- 2026-11-30 (round 10): phone layout (portrait, width/height < 0.8): 390-wide column — straight postcard, ukulele peeking bottom-left (swipe the strings), cue napkin right, resume + tickets out from the card, tickets spread two-over-one, drop to the grass, then headline / sandbox / save-send / chalkboard / send / footer stacked. Ukulele, sandpit and chalkboard now scale with their layout boxes. Laptops: width always maps to the 1440 artboard (at least 800 units of height), so 13" and 16" screens show the same composition.

## Round — phone hint and iOS note sheet
- Phones (aspect ≤ 0.8) get an iOS-style alert on first load each visit: "Best on a bigger screen", with "Copy link for later" and "Continue on phone". Escape closes it; it's remembered for the session.
- On phones the chalkboard is read-only; tapping it or "Send note" opens an iOS bottom sheet (Cancel / Leave a Note / Send) with the note, Name (required) and Email (optional). Typing mirrors live onto the chalkboard; Send posts from the sheet and the board shows the thank-you.
- Phones only: a frosted grass-green strip (92 px) fades in behind the photo stamp and Resume as the stamp docks; the world scrolls under it. Desktop keeps no strip.

## Round — phone cue, lighter case-study clips
- Phone: the "Click and Drag to Strum it" note now tucks under the ukulele's neck, matching desktop; the pink flower moved up to make room.
- Case-study clips: VP9 WebM alongside the MP4 fallback (8.9 MB → 2.8 MB). Clips load only when they near the screen and pause when they leave.

## Round — one gesture per step, Explore My Work, compact contact section
- Homepage moves in steps: one wheel flick / swipe / arrow key glides to the next stop and the animations play on the way. Stops: start → postcard turned with resume and tickets out → tickets spread → tickets on the grass → "Get your hands dirty" + footer (phones add a stop between the sandpit and the chalkboard). Momentum and gestures during a glide are ignored. Space/PageDown/arrows/Home/End work; reduced motion jumps.
- "Explore My Work" sits under Resume (beside it in the phone strip) and glides to the tickets on the grass. The photo stamp glides back to the start.
- Desktop contact section fits one screen: headline across the top (it peeks in under the tickets on the grass), chalkboard at 0.66, sandpit at 0.56, buttons under each, footer below.
- Case studies: "Next: <project>" pill top right (opposite Back), "Back to top" under the last slide before More work.
- Desktop contact section re-laid out from Ayushi's Figma arrangement (frame "Get Your Hands Dirty — desktop", 2026-12-01): centred headline; larger chalkboard (0.78) on the left with Send note at its lower left; larger sandpit (0.66) beside it; Send to me / Save as PNG stacked on the right of the sandbox; leaf by the board, pink flower on the right; footer unchanged.
- The postcard front is drawn without the photo (postcard-front-blank); the photo is only the lifting stamp, so the front is bare once it flies to the corner. Resume downloads as "Ayushi Gupta Product Design Resume.pdf" (download attribute + Content-Disposition header on /resume.pdf).
- Ukulele: plucking any single string now starts the music (was three strings in one sweep).
- Case-study clips: explicitly muted before play, retried once loaded, MP4 first on Apple browsers (WebM first elsewhere), automatic switch to MP4 if the first format fails.
- Ukulele: a click-and-drag strum no longer selects (blue-highlights) the ukulele or the scene: selection is blocked on the strum area and all scene pictures.
