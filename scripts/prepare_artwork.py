"""Generate shared responsive thumbnails and a social card from reviewed files."""
import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "assets" / "images"


def thumbnails():
    out = IMAGES / "thumbs"
    out.mkdir(exist_ok=True)
    for row in (ROOT / "content" / "photos.tsv").read_text(encoding="utf-8").splitlines():
        slug = row.split("|")[2]
        with Image.open(IMAGES / "full" / (slug + ".webp")) as image:
            image = image.convert("RGB")
            height = round(image.height * 360 / image.width)
            preview = image.resize((360, height), Image.Resampling.LANCZOS)
            preview.save(out / (slug + ".webp"), "WEBP", quality=81, method=6)


def social_card(fonts):
    card = Image.new("RGB", (1200, 630), "#193b30")
    photo = Image.open(IMAGES / "full" / "ship-above-college-entrance.webp")
    photo = ImageOps.fit(photo.convert("RGB"), (527, 568), centering=(0.52, 0.42))
    card.paste(photo, (642, 31))
    draw = ImageDraw.Draw(card)
    draw.rectangle((30, 30, 1169, 599), outline="#c5ab70", width=1)
    draw.line((62, 157, 587, 157), fill="#b89a60", width=2)
    draw.line((62, 508, 587, 508), fill="#b89a60", width=2)
    serif = ImageFont.truetype(str(fonts / "georgiab.ttf"), 118)
    small = ImageFont.truetype(str(fonts / "arialbd.ttf"), 30)
    draw.ellipse((64, 64, 130, 130), outline="#efddb0", width=3)
    draw.ellipse((82, 64, 112, 130), outline="#efddb0", width=2)
    draw.line((64, 97, 130, 97), fill="#efddb0", width=2)
    orbit = [(55, 114), (73, 103), (98, 95), (122, 87), (139, 81)]
    draw.line(orbit, fill="#cdb376", width=3)
    for x, y in (orbit[0], orbit[2], orbit[-1]):
        draw.ellipse((x-4,y-4,x+4,y+4), fill="#f7e4a9")
    draw.text((60, 221), "C-26", font=serif, fill="#fff9e6")
    for x in (68, 84, 100):
        draw.ellipse((x, 425, x+6, 431), fill="#e7d193")
    draw.text((64, 539), "02 · 12 · 2026", font=small, fill="#f7e9c5")
    card.save(IMAGES / "c26-social.png", optimize=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--social-fonts", type=Path, help="Folder containing Georgia and Arial font files")
    args = parser.parse_args()
    thumbnails()
    if args.social_fonts:
        social_card(args.social_fonts)
