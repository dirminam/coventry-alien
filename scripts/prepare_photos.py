"""Export the reviewed C-26 set with Pillow and WebP support."""
import argparse
import hashlib
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SOURCE_HASHES = [
    "c7809c0981959a20619eb713d86bcbfedd06ba37ed9d44fc8f9c151b4a01aad6",
    "392581e59fa0068e043e13fc43d8c568d3b8c18ea0ec400545979c25240edbbc",
    "b868260a55287e15d98f33850c771810ee4447eb5cb81c476c8f9a5bc72ab51d",
    "afb5ce70e2fe14dbc79b87c0c109c7e648fbc752a282f8e96d79e0d50483171a",
    "f53005bcc62c3099b352e94700070078cd1ecf77f622499fb5a4c6c40691becc",
    "6b208a65151bd02c9f2938a607bb61d7edaaad42a1d6656ad1cf5aab960ce86e",
    "bdae5c65d636c2c76bd9f6eed5f7cf231b04d7e6f42aafe7946a6ba5ffaf2914",
    "9ae6968aedb0428b2c5ed137727d08b0083c42159a538fd4fe9ed5470d4f05a5",
    "454f69ea30f042812435441f9c039d60aaf9dfcc897f79fa1866ab72ca7f5811",
    "e013eb7a93e0c8081df37f150c7e9abae3c93d889ae1730ef2b4796f697bfa65",
    "0c1e1f7b01a784757746c5921f108503c872218296ede4022171f2ea47ea63a4",
    "6f850d357690e84d087045c5e82304b62b608c38aa5e08805a4daf691a0e8c01",
    "28e959ae2e5c7f00655473cf43243c205e72578b94ee27a97a6df8ba9e28799a",
    "509aaf4cfd42d9b4d83ddc5d5dfdb1a09ff3cac5aa599476ed101d53bcff99de",
    "f0faaf30b9384860cea8532082cc319a3dd6b79e8a11e19af53def3463fb031e",
    "da2dc79ac46b8244c23b5748d91cee0042f232bd2bd9769f58e5b230cf26d31a",
    "21b3186f211f42bdd1bef782498df44bbffa6a8c19d375e90a68890260757ba9",
    "41f19224f569185b50741858083c805df46c662720d8c0208abd48a290db6a3d",
    "1321bc76316ec5175fd02c9a13390d28a0ab75e8ed520253150fe983dbfa5321",
    "764b3f740e7f23e3ac9c10db1d82816af38e1632900f9cb52efd94e5a7873d66",
    "2a481e68c6a58b56a72c114a336a617a7a0fa492eb50e6eef92ce9faf90d32fb",
]

# Reviewed source-pixel bounds. Both published sizes use the same masks.
MASKS = {
    1: ((365, 1053, 480, 1111), (235, 924, 260, 959), (365, 929, 405, 961)),
    2: ((1040, 715, 1086, 950),),
    3: ((777, 798, 850, 843), (865, 791, 905, 835)),
    7: ((17, 594, 58, 647),),
    10: ((199, 724, 407, 929), (997, 649, 1086, 752)),
    16: ((418, 572, 459, 612), (899, 461, 983, 546), (78, 574, 187, 640),
         (99, 688, 197, 739), (112, 900, 211, 977)),
    19: ((286, 1255, 413, 1320), (683, 1248, 724, 1321), (982, 1253, 1040, 1332)),
    21: ((11, 781, 44, 809), (279, 775, 315, 795), (467, 759, 495, 780),
         (532, 765, 562, 788), (820, 742, 860, 767), (942, 701, 1019, 747)),
}


def export(source_dir):
    previews = ROOT / "assets" / "images"
    full = previews / "full"
    full.mkdir(parents=True, exist_ok=True)
    sources = {}
    for source in sorted(source_dir.iterdir()):
        if source.is_file() and source.suffix.lower() in (".jpeg", ".jpg", ".png", ".webp"):
            sources.setdefault(hashlib.sha256(source.read_bytes()).hexdigest(), source)
    seen = set()
    for row in (ROOT / "content" / "photos.tsv").read_text(encoding="utf-8").splitlines():
        number, _, slug, *_ = row.split("|")
        index = int(number)
        digest = SOURCE_HASHES[index - 1]
        if digest not in sources:
            raise ValueError(f"Reviewed source {index} is missing or has changed")
        source = sources[digest]
        if digest in seen:
            raise ValueError(f"Repeated source photograph: {source.name}")
        seen.add(digest)
        with Image.open(source) as original:
            pixels = ImageOps.exif_transpose(original).convert("RGB")
        for bounds in MASKS.get(index, ()):
            region = pixels.crop(bounds)
            pixels.paste(region.resize((1, 1)).resize(region.size), bounds[:2])
        # A new canvas prevents original image metadata from reaching the encoder.
        reviewed = Image.new("RGB", pixels.size)
        reviewed.paste(pixels)
        reviewed.save(full / f"{slug}.webp", "WEBP", quality=89, method=6)
        reviewed.thumbnail((800, 760), Image.Resampling.LANCZOS)
        reviewed.save(previews / f"{slug}.webp", "WEBP", quality=82, method=6)
    print(f"Exported {len(seen)} reviewed photographs in two sizes.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_dir", type=Path)
    export(parser.parse_args().source_dir.resolve(strict=True))
