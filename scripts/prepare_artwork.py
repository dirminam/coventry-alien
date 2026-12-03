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
    card = Image.new("RGB", (1200, 630), "#081520")
    with Image.open(IMAGES / "full" / "ship-above-college-entrance.webp") as reviewed:
        photo = ImageOps.fit(reviewed.convert("RGB"), (527, 568), centering=(0.52, 0.42))
    card.paste(photo, (642, 31))
    draw = ImageDraw.Draw(card)
    draw.rectangle((30, 30, 1169, 599), outline="#86b9c0", width=1)
    for x in range(61, 590, 43):
        draw.line((x, 151, x, 502), fill="#182d3b")
    for y in range(151, 503, 43):
        draw.line((61, y, 587, y), fill="#182d3b")
    draw.line((62, 157, 587, 157), fill="#77a8af", width=2)
    draw.line((62, 508, 587, 508), fill="#77a8af", width=2)
    serif = ImageFont.truetype(str(fonts / "georgiab.ttf"), 118)
    small = ImageFont.truetype(str(fonts / "arialbd.ttf"), 30)
    draw.polygon(((97, 60), (129, 79), (129, 114), (97, 134), (65, 114), (65, 79)), outline="#63dedb", width=2)
    draw.polygon(((97, 72), (80, 84), (81, 102), (97, 119), (113, 102), (114, 84)), fill="#cce9f5")
    draw.polygon(((84, 89), (95, 93), (94, 100)), fill="#081520")
    draw.polygon(((110, 89), (99, 93), (100, 100)), fill="#081520")
    orbit = [(55, 114), (73, 103), (98, 95), (122, 87), (139, 81)]
    draw.line(orbit, fill="#a3e4e2", width=3)
    for x, y in (orbit[0], orbit[2], orbit[-1]):
        draw.ellipse((x-4,y-4,x+4,y+4), fill="#d5f0eb")
    draw.text((60, 221), "C-26", font=serif, fill="#edf8fe")
    for x in (68, 84, 100):
        draw.ellipse((x, 425, x+6, 431), fill="#91d9d7")
    draw.text((64, 539), "02 · 12 · 2026", font=small, fill="#d8eaef")
    card.save(IMAGES / "c26-social.png", optimize=True)


def mobile_icons():
    art = Image.new("RGB", (512, 512), "#081520")
    draw = ImageDraw.Draw(art)
    draw.polygon(((256, 91), (396, 170), (396, 335), (256, 416), (116, 335), (116, 170)), outline="#63dedb", width=9)
    draw.ellipse((190, 152, 322, 333), fill="#b6eceb")
    draw.polygon(((198, 255), (314, 255), (256, 355)), fill="#b6eceb")
    for triangle in (((207, 220),(246, 243),(213, 254)), ((305, 220),(266, 243),(299, 254))):
        draw.polygon(triangle, fill="#132637")
    orbit = [(93, 304), (107, 328), (154, 337), (244, 318), (330, 279), (399, 229), (421, 195), (395, 182)]
    draw.line(orbit, fill="#8bdadd", width=11, joint="curve")
    for x,y in (orbit[1],orbit[4],orbit[6]):
        draw.ellipse((x-11,y-11,x+11,y+11),fill="#e2f5e6")
    for size in (192,512):
        art.resize((size,size),Image.Resampling.LANCZOS).save(ROOT / "assets" / "icons" / f"mobile-{size}.png",optimize=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--social-fonts", type=Path, help="Folder containing Georgia and Arial font files")
    parser.add_argument("--artwork-only", action="store_true", help="Keep existing responsive thumbnails")
    args = parser.parse_args()
    if not args.artwork_only:
        thumbnails()
    mobile_icons()
    if args.social_fonts:
        social_card(args.social_fonts)
