"""sha256 helpers and ready.json build/verify."""
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

_CT = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".mp4": "video/mp4"}


def sha256_file(path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_text(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def _dims(p: Path):
    if p.suffix.lower() == ".mp4":
        return None, None
    from PIL import Image
    with Image.open(p) as im:
        return im.width, im.height


def build(*, post_id, kind, caption, scheduled_utc: str, files: list[Path], root: Path, platform_settings) -> dict:
    root = Path(root)
    entries = []
    for f in files:
        f = Path(f)
        w, h = _dims(f)
        entries.append({
            "path": f.resolve().relative_to(root.resolve()).as_posix(),
            "sha256": sha256_file(f), "bytes": f.stat().st_size, "width": w, "height": h,
            "content_type": _CT.get(f.suffix.lower(), "application/octet-stream"),
            "duration": None,
        })
    return {
        "id": post_id, "kind": kind, "scheduled_utc": scheduled_utc,
        "caption": caption, "caption_sha256": sha256_text(caption),
        "files": entries, "platform_settings": platform_settings,
        "approved": True,
        "approved_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }


def verify(ready_path: Path, root: Path) -> tuple[bool, list[str]]:
    ready_path = Path(ready_path)
    if not ready_path.exists():
        return False, ["ready.json missing"]
    try:
        r = json.loads(ready_path.read_text(encoding="utf-8"))
    except ValueError as e:
        return False, [f"ready.json unreadable: {e}"]
    probs = []
    if r.get("approved") is not True:
        probs.append("not approved")
    if r.get("caption_sha256") != sha256_text(r.get("caption", "")):
        probs.append("caption sha256 mismatch")
    kind = r.get("kind")
    vt = {"reel": "REELS", "story": "STORIES"}.get(kind)
    want = {"instagram": {"videoType": vt}} if vt else None
    if (r.get("platform_settings") or None) != want:
        probs.append(f"platform_settings {r.get('platform_settings')!r} does not fit kind {kind!r}")
    if not r.get("files"):
        probs.append("empty file list")
    for f in r.get("files", []):
        p = Path(root) / f["path"]
        if not p.exists():
            probs.append(f"missing file {f['path']}")
        elif p.stat().st_size != f.get("bytes") or sha256_file(p) != f.get("sha256"):
            probs.append(f"hash mismatch {f['path']}")
    return not probs, probs
