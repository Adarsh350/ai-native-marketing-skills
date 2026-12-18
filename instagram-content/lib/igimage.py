"""Fit images to Instagram sizes with Pillow (RGB JPEG)."""
import hashlib
from pathlib import Path

from PIL import Image, ImageOps

FEED = (1080, 1350)
STORY = (1080, 1920)
OBSIDIAN = (10, 9, 8)
MAX_BYTES = 8 * 1024 * 1024


def _rgb(im):
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        im = im.convert("RGBA")
        bg = Image.new("RGB", im.size, OBSIDIAN)
        bg.paste(im, mask=im.getchannel("A"))
        return bg
    return im.convert("RGB")


def fit(src, dst, target=FEED, mode="crop") -> dict:
    if mode not in ("crop", "pad"):
        raise ValueError("mode must be crop or pad")
    Image.init()
    tw, th = target
    with Image.open(src) as im:
        im = _rgb(im)
    w, h = im.size
    if mode == "crop":
        s = max(tw / w, th / h)
        im = im.resize((max(tw, round(w * s)), max(th, round(h * s))), Image.LANCZOS)
        left, top = (im.width - tw) // 2, (im.height - th) // 2
        out = im.crop((left, top, left + tw, top + th))
    else:
        s = tw / w
        im = im.resize((tw, max(1, round(h * s))), Image.LANCZOS)
        out = Image.new("RGB", target, OBSIDIAN)
        out.paste(im, (0, (th - im.height) // 2))
    dst = Path(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(dst, "JPEG", quality=92, optimize=True)
    if dst.stat().st_size > MAX_BYTES:
        out.save(dst, "JPEG", quality=85, optimize=True)
    data = dst.read_bytes()
    return {"width": tw, "height": th, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
