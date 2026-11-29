# Project Brief — Interactive Personal Portfolio

**Status:** Approved concept · visual design not started
**Last updated:** 2026-11-23

## Roles
- **Ayushi Gupta** — designer and creative director. Owns all visual and interaction decisions.
- **Claude** — frontend engineer. Translates references into working code; does not redesign, simplify or reinterpret without discussion.

## Concept
**The portfolio is a piece of personal mail.** The visitor arrives at a closed envelope, opens it, and explores a collection of objects that represent Ayushi's work, interests and personality.

## Concept elements (scope, not design)
These are confirmed as *ideas*. Appearance, arrangement and interaction are undefined until references are supplied.

| # | Element | Purpose |
|---|---|---|
| 1 | Envelope opening sequence | Entry moment |
| 2 | Interactive desktop with scattered objects | Main hub / navigation |
| 3 | Handwritten About Me letter | Introduction |
| 4 | Project postcards → case studies | Core portfolio content |
| 5 | Folded resume booklet | CV |
| 6 | Musical play cards | Personality / interests |
| 7 | Personal illustrations and drawings | Personal work |
| 8 | Contact stamps | Contact links |
| 9 | Mystery notes | Personal facts |
| 10 | Wax-crayon drawing mode (homepage) | Play |
| 11 | Postcard drawing studio + PNG export | Play / take-away |
| 12 | Goodbye note (message or drawing) | Exit + visitor contribution |

## Process
**One screen at a time, approval before code.** For each screen:
1. Analyse the reference
2. Identify layout, hierarchy, visual behaviour, interaction patterns
3. Ask only essential questions
4. Summarise the proposed implementation
5. Wait for approval → build → log in IMPLEMENTATION_LOG.md

## Non-negotiables
- Supplied artwork only. No generated art that could pass as final.
- Placeholders only when necessary, and visibly labelled `PLACEHOLDER`.
- Interactions must be functional, not decorative.
- Accessibility, keyboard, reduced motion and touch are part of every screen, not a later pass.
- Usability over novelty.
- No extra features without approval.

## Primary audiences (provisional — to confirm)
- Recruiters and hiring managers scanning quickly for case studies and resume
- Design peers exploring the experience

**Why this matters:** the experience must stay playful without hiding the case studies and resume from someone with two minutes. See open question Q1 in INFORMATION_ARCHITECTURE.md.

## Project documents
| File | Holds |
|---|---|
| PROJECT_BRIEF.md | This file — concept, roles, rules |
| INFORMATION_ARCHITECTURE.md | Screens, routes, navigation, open IA questions |
| DESIGN_SYSTEM.md | Tokens, type, colour, materials — filled from references |
| INTERACTION_SPECIFICATION.md | Central per-screen spec (the "design specification") |
| ASSET_INVENTORY.md | Every asset needed, supplied or missing |
| IMPLEMENTATION_LOG.md | Dated record of what was built and decided |
