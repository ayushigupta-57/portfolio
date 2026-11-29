# Information Architecture

**Status:** Initial draft · provisional until approved
**Visual map:** FigJam board (link in IMPLEMENTATION_LOG.md, 2026-11-23 entry)

## Structure at a glance

```
Envelope (closed)                         [entry]
  └─ Opening sequence
       └─ Desk  ←──────────── hub, every object returns here
            ├─ About Me letter
            ├─ Project postcards
            │    └─ Case study (one per project)
            ├─ Resume booklet
            │    └─ PDF download (provisional)
            ├─ Music play cards
            ├─ Illustrations & drawings
            ├─ Contact stamps  → external links / email
            ├─ Mystery notes
            ├─ Crayon mode   (layer over the Desk)
            ├─ Postcard studio
            │    └─ PNG export
            └─ Goodbye note
                 └─ Submit message or drawing  → Supabase
```

## Screen inventory

| ID | Screen | Type (provisional) | Entry from | Exit to |
|---|---|---|---|---|
| S01 | Envelope | Route `/` (first visit state) | Direct URL | S02 |
| S02 | Opening sequence | Transition | S01 | S03 |
| S03 | Desk | Route `/` (opened state) | S02, any object close | Any object |
| S04 | About letter | Overlay on Desk | S03 | S03 |
| S05 | Postcard (front/back) | Overlay on Desk | S03 | S03, S06 |
| S06 | Case study | **Own route** `/work/:slug` | S05, direct URL | S03, next/prev case study |
| S07 | Resume booklet | Overlay | S03 | S03, PDF |
| S08 | Music play cards | Overlay | S03 | S03 |
| S09 | Illustrations | Overlay or route — TBD | S03 | S03 |
| S10 | Contact stamps | On-desk interaction | S03 | External |
| S11 | Mystery notes | On-desk interaction | S03 | S03 |
| S12 | Crayon mode | Mode toggle over S03 | S03 | S03 |
| S13 | Postcard studio | **Own route** `/studio` | S03 | S03 |
| S14 | Goodbye note | Overlay or route — TBD | S03 | S03 / end |

**Recommendation (needs approval):** give case studies and the studio their own URLs. Case studies get shared as links in applications, and they need to open directly without the envelope. Everything else can stay as overlays on the Desk so the "one table" feeling holds.

## Global behaviour (provisional — needs references)
- **Return to Desk** from any object — mechanism TBD (close, click-outside, Esc).
- **Repeat visits:** skip the envelope, or always show it? (Q2)
- **Direct links** to a case study bypass the envelope.
- **Keyboard path** through every Desk object in a defined order.
- **Mobile:** the Desk will need a different arrangement on small screens (Q4).

## Open questions
| # | Question | Why it matters |
|---|---|---|
| Q1 | Is there a fast path for recruiters (e.g. skip intro, a list view of projects, direct resume access)? | A two-minute visitor may never find the postcards |
| Q2 | Envelope on every visit, first visit only, or skippable? | Affects routing and stored state |
| Q3 | How many projects / postcards at launch, and which? | Desk density, case study template |
| Q4 | What happens to the scattered Desk on mobile? | May be a separate layout, not a scaled one |
| Q5 | Is Crayon mode the same tool as the Postcard studio, or a separate one? | Shared canvas engine vs two tools |
| Q6 | Goodbye notes: private to you, or shown publicly to other visitors? | Moderation, Supabase rules, privacy |
| Q7 | Do music cards play real audio? Source files and licensing? | Audio assets, autoplay rules |
| Q8 | Are mystery notes fixed, random, or revealed one at a time? | Content model |
| Q9 | Sound design anywhere else (paper, crayon)? Global mute? | Asset list, accessibility |
| Q10 | Case study structure — one shared template or bespoke per project? | Component reuse |
