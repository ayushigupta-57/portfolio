# Ayushi Gupta — Portfolio

Interactive portfolio. Designed by Ayushi Gupta; built with Claude.

## Run it on your laptop

You need **Node.js 20 or newer** (check with `node -v` in a terminal; install from nodejs.org if missing).

Open a terminal in this folder, then:

```
npm install      # first time only — downloads the libraries into node_modules
npm run dev      # starts the site at http://localhost:5173
```

Stop it with `Ctrl + C`.

## How changes happen

Claude edits this repository and pushes to `main`; Vercel rebuilds the live site automatically on every push.

## Adding or replacing artwork

1. Export from Figma as **PNG @2x** (turn off *Clip content* on the frame so nothing gets cropped).
2. Share the files with Claude (attach in chat, or put them in the connected laptop folder).
3. Originals are kept in `design-exports/<screen>/`; Claude regenerates the web images with
   `python scripts/prepare-screen-01-assets.py design-exports/screen-01 public/assets/screen-01`

## Where things are

| Path | What |
|---|---|
| `src/screens/screen-01/` | Screen 1 — postcard on the grass |
| `src/screens/screen-01/layout.ts` | Every position, size and angle, copied from Figma |
| `public/assets/` | Optimised web images (generated — don't edit by hand) |
| `versions/` | Zipped source of earlier versions |
| `docs/` | Brief, IA, design system, interaction spec, asset inventory, log |
| `design-exports/` | Your original Figma exports (never modified) |
| `Ayushi Gupta- UXDesignerResume.pdf` | Resume (was already in the repo) |

## Note on OneDrive (only if you run it locally)

If you clone this into OneDrive, `npm install` creates a `node_modules` folder with thousands of small files that OneDrive will try to sync. Right-click `node_modules` → **Free up space**, or keep the clone outside OneDrive.
