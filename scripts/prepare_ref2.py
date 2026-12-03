"""Export the reviewed second batch of C-26 photographs from an untouched source folder."""
import argparse
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]

# Coordinates refer to the reviewed, upright photographs. Each patch is reduced
# to a few colour samples before it is painted back into the publishable copy.
MASKS = {
    1: [(.329,.828,.419,.877),(.462,.818,.673,.867),(.712,.826,.785,.88)],
    2: [(0,.696,.037,.75),(.214,.842,.277,.966),(.374,.684,.424,.75),(.631,.735,.72,.799)],
    3: [(.036,.847,.089,.883),(.231,.834,.28,.869),(.415,.822,.47,.863),(.515,.829,.562,.864),(.595,.842,.651,.878)],
    4: [(.29,.932,.326,.965),(.861,.871,.917,.912)],
    5: [(.307,.795,.369,.884),(.713,.843,.769,.936),(.95,.908,1,1)],
    7: [(.389,.383,.422,.441)],
    8: [(.522,.332,.551,.386),(.635,.349,.655,.393),(.688,.336,.704,.38)],
    9: [(.19,.537,.258,.645),(.164,.353,.294,.451),(.263,.283,.313,.347),
        (.733,.331,.798,.414),(.636,.292,.683,.35),(.079,.306,.122,.365)],
    10: [(.935,.447,1,.554),(.974,.681,1,.75)],
    11: [(.43,.30,.478,.382),(.188,.469,.242,.537)],
    12: [(.022,.584,.112,.722),(.078,.552,.136,.652),(.125,.567,.191,.651),
         (.145,.608,.233,.724),(.251,.58,.295,.668)],
    13: [(.014,.535,.066,.625),(.663,.50,.838,.646)],
    14: [(.545,.847,.613,.914),(.752,.679,.814,.725),(.419,.73,.462,.792),
         (.82,.511,.949,.564),(.52,.567,.707,.635)],
    18: [(.956,.342,1,.625)],
    21: [(.132,.276,.225,.412),(.35,.265,.594,.369),(.877,.254,.964,.394),
         (.789,.277,.852,.343)],
    22: [(.006,.354,.167,.510),(.197,.373,.302,.508),(.361,.382,.449,.464),
         (.513,.363,.553,.437),(.912,.375,.994,.469)],
    23: [(.335,.589,.379,.667),(.647,.573,.687,.633),(.668,.585,.716,.659),(.78,.56,.799,.629)],
    24: [(.659,.562,.744,.631),(.335,.589,.408,.651),(.966,.616,1,.681)],
    27: [(.021,.598,.103,.722),(.062,.552,.135,.657),(.141,.588,.218,.727),
         (.122,.554,.179,.642),(.23,.583,.281,.669)],
}


def source_hashes(source):
    hashes = {}
    for path in source.iterdir():
        if path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"} and path.is_file():
            digest = hashlib.sha256(path.read_bytes()).hexdigest()
            hashes.setdefault(digest, path)
    return hashes


def redact(image, rectangles):
    for rect in rectangles:
        box = tuple(round(value * (image.height if index % 2 else image.width))
                    for index, value in enumerate(rect))
        patch = image.crop(box)
        size = patch.size
        coarse = patch.resize((3, 3), Image.Resampling.BOX)
        filtered = coarse.resize(size, Image.Resampling.BILINEAR).filter(
            ImageFilter.GaussianBlur(min(size) / 9))
        image.paste(filtered, box)


def export(source):
    records = json.loads((ROOT / "content/ref2-sources.json").read_text(encoding="utf-8"))
    hashes = source_hashes(source)
    root = ROOT / "assets/images"
    for record in records:
        original = hashes[record["sha256"]]
        with Image.open(original) as opened:
            image = ImageOps.exif_transpose(opened).convert("RGB")
        if image.size != (1448, 1086):
            raise ValueError(f"Unexpected reviewed source size for {record['slug']}")
        redact(image, MASKS.get(record["source"], ()))
        for directory, size, quality in [
            ("full", image.size, 86), ("", (800, 600), 80), ("thumbs", (360, 270), 79)
        ]:
            derivative = image if size == image.size else image.resize(size, Image.Resampling.LANCZOS)
            derivative.save(root / directory / f"{record['slug']}.webp", "WEBP", quality=quality, method=6)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    export(parser.parse_args().source)
