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


def arrival_preview():
    with Image.open(IMAGES / "full" / "ship-above-college-entrance.webp") as source:
        for width, quality in ((540, 66), (900, 70)):
            height = round(source.height * width / source.width)
            preview = source.convert("RGB").resize((width, height), Image.Resampling.LANCZOS)
            preview.save(IMAGES / f"c26-arrival-{width}.webp", "WEBP", quality=quality, method=6)


def emblem():
    art = Image.new("RGB", (512, 512), "#030609")
    draw = ImageDraw.Draw(art)
    draw.polygon(((117, 50), (395, 50), (462, 117), (462, 395), (395, 462),
                  (117, 462), (50, 395), (50, 117)), fill="#080e15", outline="#587082", width=8)
    draw.ellipse((119, 96, 393, 370), outline="#405969", width=6)
    silhouette = [(256, 127), (203, 140), (160, 173), (148, 218), (166, 268),
                  (204, 314), (256, 350), (308, 314), (346, 268), (364, 218),
                  (352, 173), (309, 140)]
    mask = Image.new("L", art.size)
    ImageDraw.Draw(mask).polygon(silhouette, fill=255)
    metal = Image.new("RGB", art.size)
    brush = ImageDraw.Draw(metal)
    stops = [(125, (227, 237, 243)), (214, (129, 154, 172)),
             (224, (215, 230, 239)), (351, (110, 138, 158))]
    for (top, light), (bottom, dark) in zip(stops, stops[1:]):
        for y in range(top, bottom + 1):
            t = (y - top) / (bottom - top)
            colour = tuple(round(a + t * (b - a)) for a, b in zip(light, dark))
            brush.line((0, y, 511, y), fill=colour)
    art.paste(metal, (0, 0), mask)
    for eye in (((185, 202), (224, 215), (245, 251), (209, 243)),
                ((327, 202), (288, 215), (267, 251), (303, 243))):
        draw.polygon(eye, fill="#030609")
    arc = [(99, 207), (74, 251), (78, 288), (119, 324), (193, 344), (265, 343),
           (347, 320), (407, 286), (439, 249), (447, 210), (427, 182), (395, 173)]
    draw.line(arc, fill="#55e6e0", width=8, joint="curve")
    for x, y in (arc[1], arc[5], arc[8]):
        draw.ellipse((x - 13, y - 13, x + 13, y + 13), fill="#55e6e0", outline="#030609", width=4)
    draw.line((179, 391, 333, 391), fill="#8298a9", width=4)
    return art


def social_card(fonts):
    card = Image.new("RGB", (1200, 630), "#080e15")
    with Image.open(IMAGES / "full" / "ship-above-college-entrance.webp") as reviewed:
        photo = ImageOps.fit(reviewed.convert("RGB"), (580, 630), centering=(0.52, 0.44))
    card.paste(photo, (620, 0))
    card.paste(emblem().resize((132, 132), Image.Resampling.LANCZOS), (43, 43))
    draw = ImageDraw.Draw(card)
    draw.line((620, 0, 620, 630), fill="#55e6e0", width=2)
    draw.line((62, 197, 560, 197), fill="#536d7c", width=1)
    draw.line((62, 519, 560, 519), fill="#536d7c", width=1)
    title = ImageFont.truetype(str(fonts / "arialbd.ttf"), 68)
    small = ImageFont.truetype(str(fonts / "arialbd.ttf"), 26)
    draw.text((62, 226), "PROJECT C-26", font=title, fill="#f0f7fa")
    draw.text((64, 332), "THE COVENTRY COLLEGE", font=small, fill="#c8d3dc")
    draw.text((64, 367), "ALIEN MYSTERY", font=small, fill="#c8d3dc")
    draw.text((64, 454), "ULTIMATE EDITION", font=small, fill="#55e6e0")
    draw.text((64, 555), "EDUCATIONAL FICTION", font=small, fill="#b5c7d4")
    card.save(IMAGES / "c26-social.png", optimize=True)


def mobile_icons():
    art = emblem()
    for size in (192, 512):
        art.resize((size, size), Image.Resampling.LANCZOS).save(
            ROOT / "assets" / "icons" / f"mobile-{size}.png", optimize=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--social-fonts", type=Path, help="Folder containing Arial font files")
    parser.add_argument("--artwork-only", action="store_true", help="Keep existing responsive thumbnails")
    args = parser.parse_args()
    if not args.artwork_only:
        thumbnails()
    arrival_preview()
    mobile_icons()
    if args.social_fonts:
        social_card(args.social_fonts)
