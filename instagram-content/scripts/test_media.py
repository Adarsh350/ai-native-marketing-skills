"""Offline asserts for igimage, manifest and textlint."""
import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from PIL import Image

from lib import igimage, manifest, textlint

n = 0


def ok(cond, msg):
    global n
    assert cond, msg
    n += 1


with tempfile.TemporaryDirectory() as d:
    d = Path(d)
    Image.new("RGBA", (1024, 1536), (200, 50, 50, 128)).save(d / "a.png")
    Image.new("RGBA", (1536, 1024), (50, 50, 200, 255)).save(d / "b.png")
    r = igimage.fit(d / "a.png", d / "m" / "01.jpg", igimage.FEED, "crop")
    ok((r["width"], r["height"]) == (1080, 1350), "crop size")
    with Image.open(d / "m" / "01.jpg") as im:
        ok(im.size == (1080, 1350) and im.mode == "RGB" and im.format == "JPEG", "crop jpeg")
    r2 = igimage.fit(d / "b.png", d / "m" / "02.jpg", igimage.STORY, "pad")
    with Image.open(d / "m" / "02.jpg") as im:
        ok(im.size == (1080, 1920) and r2["height"] == 1920, "pad size")
    files = [d / "m" / "01.jpg", d / "m" / "02.jpg"]
    cap = "plain text, no dashes"
    ready = manifest.build(post_id="T1", kind="carousel", caption=cap,
                           scheduled_utc="2026-11-03T14:30:00Z", files=files, root=d, platform_settings=None)
    rp = d / "m" / "ready.json"
    rp.write_text(json.dumps(ready, ensure_ascii=False, indent=2), encoding="utf-8")
    good, probs = manifest.verify(rp, d)
    ok(good and not probs, f"verify good {probs}")
    # caption edit fails
    edited = dict(ready, caption="edited caption")
    rp.write_text(json.dumps(edited, ensure_ascii=False, indent=2), encoding="utf-8")
    good, probs = manifest.verify(rp, d)
    ok(not good and any("caption" in p for p in probs), "caption edit fails")
    # platform_settings must fit the kind (item 9)
    for kind, ps, want_ok in (("reel", {"instagram": {"videoType": "REELS"}}, True), ("reel", None, False),
                              ("story", {"instagram": {"videoType": "REELS"}}, False),
                              ("story", {"instagram": {"videoType": "STORIES"}}, True),
                              ("carousel", {"instagram": {"videoType": "REELS"}}, False)):
        rr = manifest.build(post_id="T2", kind=kind, caption=cap, scheduled_utc="2026-11-03T14:30:00Z",
                            files=files, root=d, platform_settings=ps)
        rp.write_text(json.dumps(rr), encoding="utf-8")
        got, pr = manifest.verify(rp, d)
        ok(got == want_ok and (want_ok or any("platform_settings" in p for p in pr)), f"settings {kind} {ps} {pr}")
    # flipped byte fails
    rp.write_text(json.dumps(ready, ensure_ascii=False, indent=2), encoding="utf-8")
    raw = bytearray(files[0].read_bytes())
    raw[-10] ^= 0xFF
    files[0].write_bytes(bytes(raw))
    good, probs = manifest.verify(rp, d)
    ok(not good and any("hash mismatch" in p for p in probs), "flipped byte fails")

ok(textlint.dashes("a — b"), "em dash")
ok(textlint.dashes("a -- b"), "double hyphen")
ok(any("claim" in p for p in textlint.caption_problems("Great PageSpeed score")), "pagespeed")
ok(textlint.caption_problems("plain text, no dashes") == [], "clean passes")
ok(textlint.caption_problems("") == ["empty caption"], "empty")
ok(textlint.growth("Use utm_source"), "growth")
ok(any("growth" in p for p in textlint.caption_problems("Use utm_source here")), "growth in caption_problems")
print(f"test_media: {n} checks passed")
