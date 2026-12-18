"""Instagram-only Publora client. Draft first, media second, schedule last.

# Ported from instagram-skills lib/publora_client.py (MIT, see THIRD_PARTY_NOTICES.md)
# and the LinkedIn skill's account_context / get_post / guarded delete_post.

Safety rules enforced in code:
- The key comes only from PUBLORA_IG_API_KEY and is sent per call, never stored on
  the session, never sent to S3.
- create_post is the only publish chokepoint: it checks the platform id and the
  expected username before any write.
- Writes are never retried. A timeout on a write raises PubloraUnknown.
- Redirects are refused on every authenticated request.
"""
from __future__ import annotations

import hashlib
import mimetypes
import os
import re
import sys
import time
from datetime import datetime, timedelta, timezone
from typing import Any, Callable, Optional

import requests

from . import _env, guard

BASE = "https://api.publora.com/api/v1"
PLATFORM_RE = re.compile(r"^instagram-[A-Za-z0-9_-]+$")
PLATFORM_ID_PREFIX = "instagram-"
IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp")
IMAGE_MAX = 8 * 1024 * 1024
VIDEO_MAX = 300 * 1024 * 1024
VIDEO_CONTENT_TYPES = {"video/mp4", "video/quicktime"}
RETRYABLE_GET = {429, 500, 502, 503, 504}
USERNAME_KEYS = ("username", "userName", "handle", "name", "displayName")

# Explicit extension -> MIME map (SB lib/publora_client.py): an unknown container
# must never be mis-tagged as an image.
_EXT_CONTENT_TYPES = {
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
    ".webp": "image/webp", ".gif": "image/gif",
    ".mp4": "video/mp4", ".mov": "video/quicktime", ".m4v": "video/x-m4v",
    ".webm": "video/webm", ".mkv": "video/x-matroska", ".avi": "video/x-msvideo",
}

# Statuses (LI lib/publora_client.py): deleting a live post wipes the only record.
LIVE_STATUSES = ("published", "partially_published")
CANCELLABLE_STATUSES = ("draft", "scheduled")


class PubloraError(Exception):
    def __init__(self, msg: str, status: Optional[int] = None):
        super().__init__(msg)
        self.status = status


class PlatformGuardError(PubloraError):
    pass


class PubloraUnknown(PubloraError):
    """The write outcome is unknown. Never retry; reconcile with get_post."""

    def __init__(self, msg: str, post_group_id: Optional[str] = None):
        super().__init__(msg)
        self.post_group_id = post_group_id


def guess_content_type(file_name: str) -> str:
    ext = os.path.splitext(file_name)[1].lower()
    if ext in _EXT_CONTENT_TYPES:
        return _EXT_CONTENT_TYPES[ext]
    guessed, _ = mimetypes.guess_type(file_name)
    if guessed and (guessed.startswith("image/") or guessed.startswith("video/")):
        return guessed
    raise PubloraError(f"Cannot determine a supported content type for {file_name!r}")


def _group_status(group: dict) -> Optional[str]:
    return (group.get("postGroup") or group).get("status")


def _parse_ts(s: Any) -> Optional[datetime]:
    if not isinstance(s, str):
        return None
    try:
        d = datetime.fromisoformat(s.replace("Z", "+00:00"))
    except ValueError:
        return None
    return d if d.tzinfo else d.replace(tzinfo=timezone.utc)  # a naive timestamp is assumed UTC


class PubloraClient:
    def __init__(self, *, timeout: float = 60.0, session=None):
        self._key = _env.get("PUBLORA_IG_API_KEY")
        if not self._key:
            raise PubloraError("PUBLORA_IG_API_KEY not set in the skill .env")
        self.platform_id = _env.get("INSTAGRAM_PLATFORM_ID")
        if not self.platform_id or not PLATFORM_RE.match(self.platform_id):
            raise PlatformGuardError(f"INSTAGRAM_PLATFORM_ID must match {PLATFORM_RE.pattern}")
        self.timeout = timeout
        self._session = session or requests.Session()
        self._sleep: Callable[[float], None] = time.sleep
        self._verified: Optional[dict] = None

    # ---- guards -----------------------------------------------------------

    def _check_platforms(self, platforms: list[str]) -> None:
        if list(platforms) != [self.platform_id]:
            raise PlatformGuardError(f"platforms must be exactly [{self.platform_id!r}], got {list(platforms)!r}")

    def verify_account(self) -> dict:
        if self._verified:
            return self._verified
        conns = self.instagram_connections()
        mine = [c for c in conns if c.get("platformId") == self.platform_id]
        if len(mine) != 1 or len(conns) != 1:
            raise PlatformGuardError(
                f"expected exactly one Instagram connection ({self.platform_id}), found "
                f"{[c.get('platformId') for c in conns]}")
        found = ""
        for k in USERNAME_KEYS:
            if mine[0].get(k):
                found = str(mine[0][k])
                break
        found = found.lstrip("@").lower()
        expected = (_env.get("INSTAGRAM_EXPECTED_USERNAME") or "").lstrip("@").lower()
        if not expected or found != expected:
            raise PlatformGuardError(f"connected username {found!r} does not match expected {expected!r}")
        self._verified = mine[0]
        return mine[0]

    # ---- transport --------------------------------------------------------

    def _headers(self) -> dict[str, str]:
        return {"x-publora-key": self._key, "Content-Type": "application/json"}

    @staticmethod
    def _handle(r) -> dict[str, Any]:
        if 300 <= r.status_code < 400:
            raise PubloraError(f"HTTP {r.status_code}: authenticated redirects are refused", r.status_code)
        if r.status_code >= 400:
            try:
                body = r.json()
            except Exception:
                body = {"error": r.text[:500]}
            raise PubloraError(f"HTTP {r.status_code}: {body}", r.status_code)
        return r.json()

    def _get(self, path: str, params: Optional[dict] = None) -> dict[str, Any]:
        last: Optional[Exception] = None
        for attempt in range(3):
            try:
                r = self._session.request("GET", BASE + path, headers=self._headers(), params=params,
                                          timeout=self.timeout, allow_redirects=False)
            except (requests.Timeout, requests.ConnectionError) as e:
                last = e
            else:
                if r.status_code not in RETRYABLE_GET:
                    return self._handle(r)
                last = PubloraError(f"HTTP {r.status_code}", r.status_code)
            if attempt < 2:
                self._sleep(1 + attempt)
        if isinstance(last, PubloraError):
            raise last
        raise PubloraError(f"GET {path} failed: {type(last).__name__}")

    def _write(self, method: str, path: str, body: Optional[dict] = None) -> dict[str, Any]:
        """Exactly one attempt. Any transport error (timeout, connection, chunked/decode) means the outcome is unknown."""
        try:
            r = self._session.request(method, BASE + path, headers=self._headers(), json=body,
                                      timeout=self.timeout, allow_redirects=False)
        except requests.RequestException as e:
            raise PubloraUnknown(f"{method} {path}: {type(e).__name__}, outcome unknown") from e
        return self._handle(r)

    def _post(self, path: str, body: dict) -> dict[str, Any]:
        return self._write("POST", path, body)

    def _put(self, path: str, body: dict) -> dict[str, Any]:
        return self._write("PUT", path, body)

    def _delete(self, path: str) -> dict[str, Any]:
        return self._write("DELETE", path)

    # ---- reads ------------------------------------------------------------

    def list_connections(self) -> list[dict[str, Any]]:
        return self._get("/platform-connections").get("connections", [])

    def instagram_connections(self) -> list[dict[str, Any]]:
        return [c for c in self.list_connections() if str(c.get("platformId", "")).startswith(PLATFORM_ID_PREFIX)]

    def account_context(self, *, scheduled_time: Optional[str] = None) -> dict[str, Any]:
        params = {"scheduledTime": scheduled_time} if scheduled_time else None
        return self._get("/account-context", params).get("context", {})

    def get_post(self, *, post_group_id: str) -> dict[str, Any]:
        return self._get(f"/get-post/{post_group_id}")

    def list_posts(self, status: str, page: int = 1, limit: int = 100) -> list[dict[str, Any]]:
        data = self._get("/list-posts", {"status": status, "page": page, "limit": limit})
        rows = data.get("posts") or data.get("data") or []
        return rows if isinstance(rows, list) else []

    # ---- writes -----------------------------------------------------------

    def create_post(self, *, content: str, platforms: list[str],
                    platform_settings: Optional[dict] = None) -> dict[str, Any]:
        """Create a DRAFT (never sends scheduledTime). Only story posts may have empty content."""
        self._check_platforms(platforms)
        is_story = ((platform_settings or {}).get("instagram") or {}).get("videoType") == "STORIES"
        if not (content and content.strip()) and not is_story:
            raise PubloraError("content is required (empty allowed only for story posts)")
        self.verify_account()
        payload: dict[str, Any] = {"content": content or "", "platforms": list(platforms)}
        if platform_settings:
            payload["platformSettings"] = platform_settings
        return self._post("/create-post", payload)

    def get_upload_url(self, *, file_name: str, content_type: str, post_group_id: str,
                       media_type: str = "image") -> dict[str, Any]:
        if media_type not in ("image", "video"):
            raise PubloraError('media_type must be "image" or "video"')
        return self._post("/get-upload-url", {"fileName": file_name, "contentType": content_type,
                                              "type": media_type, "postGroupId": post_group_id})

    def put_to_s3(self, upload_url: str, data: bytes, content_type: str) -> None:
        """Pre-signed S3 PUT: no Publora header, a single attempt."""
        try:
            r = self._session.request("PUT", upload_url, data=data, headers={"Content-Type": content_type},
                                      timeout=self.timeout, allow_redirects=False)
        except requests.RequestException as e:
            raise PubloraError(f"S3 upload failed: {type(e).__name__}") from e
        if r.status_code >= 300:
            raise PubloraError(f"S3 upload failed HTTP {r.status_code}: {r.text[:300]}", r.status_code)

    def upload_media_file(self, post_group_id: str, path: str, *, content_type: Optional[str] = None) -> dict[str, Any]:
        file_name = os.path.basename(path)
        ctype = content_type or guess_content_type(file_name)
        media_type = "video" if ctype in VIDEO_CONTENT_TYPES or ctype.startswith("video/") else "image"
        meta = self.get_upload_url(file_name=file_name, content_type=ctype,
                                   post_group_id=post_group_id, media_type=media_type)
        with open(path, "rb") as f:
            self.put_to_s3(meta["uploadUrl"], f.read(), ctype)
        return meta

    def update_post(self, post_group_id: str, *, scheduled_time: str, status: str = "scheduled") -> dict[str, Any]:
        return self._put(f"/update-post/{post_group_id}", {"status": status, "scheduledTime": scheduled_time})

    def delete_post(self, *, post_group_id: str, allow_live: bool = False) -> dict[str, Any]:
        """Delete a draft or scheduled group. Refuses live groups (the endpoint has no status guard)."""
        if not allow_live:
            status = _group_status(self.get_post(post_group_id=post_group_id))
            if status in LIVE_STATUSES:
                raise PubloraError(f"refusing to delete {post_group_id}: status {status!r} is already live")
            if status not in CANCELLABLE_STATUSES:
                raise PubloraError(f"refusing to delete {post_group_id}: status {status!r} is not draft or scheduled")
        return self._delete(f"/delete-post/{post_group_id}")

    # ---- full flow --------------------------------------------------------

    @staticmethod
    def _validate_media(media: list[str]) -> None:
        if not 1 <= len(media) <= 10:
            raise PubloraError("1 to 10 media files required")
        for p in media:
            if not os.path.isfile(p):
                raise PubloraError(f"media file missing: {p}")
        exts = [os.path.splitext(p)[1].lower() for p in media]
        if len(media) > 1 and not all(e in IMAGE_EXTS for e in exts):
            raise PubloraError("a carousel must be all images")
        for p, e in zip(media, exts):
            size = os.path.getsize(p)
            if e in IMAGE_EXTS:
                if size > IMAGE_MAX:
                    raise PubloraError(f"image over 8 MB: {p}")
            elif e == ".mp4":
                if size > VIDEO_MAX:
                    raise PubloraError(f"video over 300 MB: {p}")
            else:
                raise PubloraError(f"unsupported media type: {p}")

    def _row_on_platform(self, row: dict) -> bool:
        """False only when the row names platforms and ours is not among them (rows with no platform field are kept)."""
        named = []
        for v in (row.get("platforms"), row.get("platformId"), row.get("platform")):
            for x in (v if isinstance(v, list) else [v]):
                x = x.get("platformId") if isinstance(x, dict) else x
                if isinstance(x, str) and x:
                    named.append(x)
        return not named or self.platform_id in named

    def _recover_lost_create(self, content: str, started: datetime, on_draft) -> None:
        """M8: the create response was lost. Find the draft, else PAUSE for a manual check."""
        want = hashlib.sha256((content or "").encode("utf-8")).hexdigest()
        hits = []
        try:
            for row in self.list_posts("draft"):
                if not self._row_on_platform(row):
                    continue
                created = _parse_ts(row.get("createdAt"))
                text = row.get("content") or ""
                if (hashlib.sha256(text.encode("utf-8")).hexdigest() == want and created
                        and abs(created - started) <= timedelta(minutes=2)):
                    hits.append(row)
        except Exception as e:
            print(f"lost-create lookup failed: {e}", file=sys.stderr)
            hits = []
        if len(hits) == 1:
            gid = hits[0].get("postGroupId") or hits[0].get("_id") or hits[0].get("id")
            if gid:
                if on_draft:
                    on_draft(gid)
                raise PubloraUnknown("create response lost; matched draft recorded", post_group_id=gid)
        guard.STATE.mkdir(exist_ok=True)
        guard.PAUSE.write_text("create response lost, no unique draft match; check Publora by hand\n", encoding="utf-8")
        print("PAUSE written: lost create response, manual check needed", file=sys.stderr)

    def publish_media_post(self, *, content: str, platforms: list[str], media: list[str], scheduled_time: str,
                           platform_settings: Optional[dict] = None,
                           on_draft: Optional[Callable[[str], None]] = None) -> dict[str, Any]:
        self._validate_media(media)
        started = datetime.now(timezone.utc)
        try:
            draft = self.create_post(content=content, platforms=platforms, platform_settings=platform_settings)
        except PubloraUnknown as e:
            self._recover_lost_create(content, started, on_draft)
            raise e
        gid = draft.get("postGroupId")
        if not gid:
            raise PubloraError(f"create-post did not return a postGroupId: {draft}")
        try:
            if on_draft:
                on_draft(gid)
            uploaded = [self.upload_media_file(gid, p) for p in media]
        except Exception:
            self._cleanup(gid)
            raise
        try:
            self.update_post(gid, scheduled_time=scheduled_time)
        except PubloraUnknown:
            return self._resolve_update(gid, scheduled_time, uploaded)
        except PubloraError as e:
            if e.status is not None and (e.status == 408 or e.status >= 500):
                return self._resolve_update(gid, scheduled_time, uploaded)
            self._cleanup(gid)  # 4xx: the update was rejected, nothing was scheduled
            raise
        return {"postGroupId": gid, "scheduledTime": scheduled_time, "media": uploaded}

    def _cleanup(self, gid: str) -> None:
        try:
            self.delete_post(post_group_id=gid)
        except Exception as e:
            print(f"cleanup delete failed for {gid}: {e}", file=sys.stderr)

    def _resolve_update(self, gid: str, scheduled_time: str, uploaded: list) -> dict[str, Any]:
        """C3: update_post outcome unknown. Ask Publora what state the group is in."""
        try:
            status = _group_status(self.get_post(post_group_id=gid))
        except Exception as e:
            raise PubloraUnknown(f"update-post outcome unknown and get-post failed: {e}", post_group_id=gid) from e
        if status in ("scheduled", "published", "partially_published"):
            return {"postGroupId": gid, "scheduledTime": scheduled_time, "media": uploaded, "recovered": True}
        self._cleanup(gid)
        raise PubloraError(f"update-post did not land (status {status!r}); draft deleted")


def _main(argv: list[str]) -> int:
    import argparse
    import json
    ap = argparse.ArgumentParser(prog="python -X utf8 -m lib.publora_client")
    ap.add_argument("cmd", choices=["verify", "context"])
    ap.add_argument("--live", action="store_true")
    args = ap.parse_args(argv)
    if not args.live:
        print("refusing: live Publora call needs --live")
        return 2
    c = PubloraClient()
    out = c.verify_account() if args.cmd == "verify" else c.account_context()
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(_main(sys.argv[1:]))
