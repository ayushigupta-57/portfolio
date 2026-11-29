"""Prepare Screen 01 assets from Ayushi's 2x Figma exports.

- Postcard pieces were exported with the card's 13.328 deg tilt baked in.
  They are rotated back to upright and cropped to the card's exact size so
  the flip can turn on the card's own axis.
- Every asset gets a WebP (2x, for sharp screens) and a 1x WebP.
- Source PNGs are never modified.

Usage: python3 -I scripts/prepare-screen-01-assets.py <source-dir> <out-dir>
"""
import sys
from pathlib import Path
from PIL import Image

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)

CARD_TILT = 13.327794081491886  # degrees, counter-clockwise in Figma
SCALE = 2  # exports are @2x

# Upright sizes in Figma units (from the Figma file)
UPRIGHT = {
    "Pattern PC.png": ("postcard-pattern", 844.1259155273438, 613.9857788085938),
    "Offwhite PC.png": ("postcard-paper", 785.0472412109375, 549.6831665039062),
    "Ayushi Stamp.png": ("stamp-ayushi", 223.17843627929688, 223.17843627929688),
}
AS_IS = {
    "Envelope.png": "envelope",
    "Ipod.png": "ipod",
    "Grass Blur.png": "grass-blur",
    "Placemat.png": "placemat",
    "Year Stamp.png": "year-stamp",
    # Screen 2 stage (drag-out); exported upright at rotation 0
    "Resume.png": "resume",
    "Project1.png": "project-1",
    "Project2.png": "project-2",
    "Project3.png": "project-3",
}


def untilt(img: Image.Image, w: float, h: float) -> Image.Image:
    upright = img.rotate(-CARD_TILT, resample=Image.Resampling.BICUBIC, expand=True)
    tw, th = round(w * SCALE), round(h * SCALE)
    cx, cy = upright.width / 2, upright.height / 2
    box = (round(cx - tw / 2), round(cy - th / 2), round(cx - tw / 2) + tw, round(cy - th / 2) + th)
    return upright.crop(box)


# Large photographic textures can take more compression without visible loss.
QUALITY = {"placemat": 78}


def save(img: Image.Image, name: str, lossless: bool = False) -> None:
    q = QUALITY.get(name, 88)
    img.save(OUT / f"{name}@2x.webp", "WEBP", quality=q, lossless=lossless, method=6)
    half = img.resize((img.width // 2, img.height // 2), Image.Resampling.LANCZOS)
    half.save(OUT / f"{name}@1x.webp", "WEBP", quality=q, lossless=lossless, method=6)
    print(f"{name}: {img.size} -> {(OUT / f'{name}@2x.webp').stat().st_size // 1024} KB @2x")


for src_name, (name, w, h) in UPRIGHT.items():
    save(untilt(Image.open(SRC / src_name).convert("RGBA"), w, h), name)

for src_name, name in AS_IS.items():
    img = Image.open(SRC / src_name)
    if name == "grass-blur":
        img = img.convert("RGB")  # background: no transparency needed
    save(img, name)


# Resume letter, split so it can be any length: top + middle strip (repeated) + bottom.
# The strip is exactly 5 waves of the border (550px @2x), so repeats are seamless.
LETTER = SRC / "ResumeOpen.png"
if LETTER.exists():
    img = Image.open(LETTER).convert("RGB")
    TOP, STRIP = 400, 550
    save(img.crop((0, 0, img.width, TOP)), "resume-letter-top")
    save(img.crop((0, TOP, img.width, TOP + STRIP)), "resume-letter-strip")
    save(img.crop((0, TOP + STRIP, img.width, img.height)), "resume-letter-bottom")
