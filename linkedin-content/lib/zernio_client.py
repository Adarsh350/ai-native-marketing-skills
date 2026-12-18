"""Thin Zernio REST client (formerly Late / getlate.dev) for LinkedIn.

Written from Zernio's published docs and OpenAPI, NOT yet verified against the
live API. Run `python -m lib.zernio_client --check` once a key exists; it only
reads (list accounts), so it costs nothing and posts nothing.

Endpoints used (base https://zernio.com/api/v1, auth `Authorization: Bearer sk_...`):
- GET  /accounts                    connected accounts; `_id` is the accountId
- POST /posts                       publish now, schedule, or save a draft
- GET  /posts/<id>                  status
- POST /media/presign + PUT         upload a local file, returns a public URL
- POST /inbox/comments              comment on a post by URN (third-party: unverified)
- GET  /analytics                   post analytics; personal accounts: only posts made via Zernio

DELETE /posts/<id> removes a scheduled post (verified 2026-10-20; published posts untested).
Known limits: no reaction endpoint, LinkedIn
rejects mixed media, duplicate content returns 422, free tier is 60 req/min.
"""
from __future__ import annotations
import mimetypes
import os
import random
import sys
import time
from pathlib import Path
from typing import Any, Optional

import requests

from ._env import load_env


class ZernioError(RuntimeError):
    pass


RETRYABLE_STATUSES = {408, 429, 500, 502, 503, 504}


def _retry(attempts: int = 3, base_delay: float = 1.0):
    """Backoff on 408/429/5xx and network errors. 422 (duplicate) never retries."""

    def decorator(fn):
        def wrapper(*args, **kwargs):
            for attempt in range(attempts):
                try:
                    return fn(*args, **kwargs)
                except ZernioError as e:
                    retryable = any(f"HTTP {s}" in str(e) for s in RETRYABLE_STATUSES)
                    if not retryable or attempt == attempts - 1:
                        raise
                except (requests.ConnectionError, requests.Timeout):
                    if attempt == attempts - 1:
                        raise
                time.sleep(base_delay * (2**attempt) + random.uniform(0, 0.25))

        return wrapper

    return decorator


class ZernioClient:
    BASE_URL = "https://zernio.com/api/v1"

    def __init__(self, api_key: Optional[str] = None, timeout: float = 30.0):
        load_env()
        self.api_key = api_key or os.getenv("ZERNIO_API_KEY")
        if not self.api_key:
            raise ZernioError("ZERNIO_API_KEY not set. Export it or pass api_key= explicitly.")
        self.timeout = timeout
        self._s = requests.Session()
        self._s.headers.update({"Authorization": f"Bearer {self.api_key}",
                                "Content-Type": "application/json"})

    # ---- Accounts ---------------------------------------------------------

    def list_accounts(self) -> list[dict[str, Any]]:
        p = self._request("GET", "/accounts")
        rows = p.get("accounts") or p.get("data") or p
        return rows if isinstance(rows, list) else []

    def resolve_linkedin_account_id(self, kind: str = "company") -> Optional[str]:
        """The LinkedIn accountId of `kind` ("company" = organization page,
        "personal" = member profile), read from `metadata.accountType`.

        Returns None unless exactly one account matches: with several, guessing
        would post to the wrong account."""
        want = "organization" if kind == "company" else "personal"
        li = [a for a in self.list_accounts() if str(a.get("platform", "")).lower() == "linkedin"]
        match = [a.get("_id") or a.get("id") for a in li
                 if (a.get("metadata") or {}).get("accountType") == want]
        if match:
            return match[0] if len(match) == 1 else None
        return (li[0].get("_id") or li[0].get("id")) if len(li) == 1 else None

    # ---- Media ------------------------------------------------------------

    def upload_media(self, path: str) -> str:
        """Upload a local file and return its public URL (presign, then PUT).

        This sends the file to Zernio's storage. Callers must have the user's
        go-ahead for that, same as for publishing."""
        f = Path(path)
        ctype = mimetypes.guess_type(f.name)[0] or "application/octet-stream"
        p = self._request("POST", "/media/presign", {"filename": f.name, "contentType": ctype})
        upload_url = p.get("uploadUrl")
        public = p.get("publicUrl") or p.get("url")
        if not upload_url or not public:
            raise ZernioError(f"presign response missing uploadUrl/publicUrl: {p}")
        r = requests.put(upload_url, data=f.read_bytes(), headers={"Content-Type": ctype},
                         timeout=120)
        if r.status_code >= 400:
            raise ZernioError(f"HTTP {r.status_code}: media upload failed: {r.text[:300]}")
        return public

    # ---- Posts ------------------------------------------------------------

    def create_post(
        self,
        *,
        content: str,
        account_id: str,
        media_urls: Optional[list[str]] = None,
        first_comment: Optional[str] = None,
        scheduled_time: Optional[str] = None,
        timezone: str = "Asia/Dubai",
        draft: bool = False,
        document_title: Optional[str] = None,
        reshare_url: Optional[str] = None,
        organization_urn: Optional[str] = None,
        extra_platform_data: Optional[dict] = None,
    ) -> dict[str, Any]:
        """Publish now (default), schedule (`scheduled_time` ISO 8601), or save
        a draft (`draft=True`, use this for tests).

        `first_comment` is where a link belongs: LinkedIn suppresses reach on
        posts with a URL in the caption. `media_urls` takes images OR a single
        video OR a single PDF (set `document_title`); never mixed. For a repost
        pass `reshare_url`."""
        psd: dict[str, Any] = dict(extra_platform_data or {})
        if first_comment:
            psd["firstComment"] = first_comment
        if document_title:
            psd["documentTitle"] = document_title
        if reshare_url:
            psd["reshareUrl"] = reshare_url
        if organization_urn:
            psd["organizationUrn"] = organization_urn
        platform: dict[str, Any] = {"platform": "linkedin", "accountId": account_id}
        if psd:
            platform["platformSpecificData"] = psd
        body: dict[str, Any] = {"content": content, "platforms": [platform]}
        if media_urls:
            body["mediaItems"] = [{"type": _media_type(u), "url": u} for u in media_urls]
        if draft:
            body["isDraft"] = True
        elif scheduled_time:
            body["scheduledFor"] = scheduled_time
            body["timezone"] = timezone
        else:
            body["publishNow"] = True
        return self._request("POST", "/posts", body)

    def get_post(self, post_id: str) -> dict[str, Any]:
        return self._request("GET", f"/posts/{post_id}")

    # ---- Comments ---------------------------------------------------------

    def create_comment(self, *, account_id: str, post_urn: str, message: str) -> dict[str, Any]:
        """Top-level comment on a LinkedIn post by URN. Docs say third-party
        posts work; verify on a post of your own before relying on it."""
        if len(message) > 1250:
            raise ZernioError("message exceeds 1,250 char LinkedIn limit")
        return self._request("POST", "/inbox/comments",
                             {"accountId": account_id, "platformPostId": post_urn, "text": message})

    def reply_to_comment(self, *, comment_id: str, message: str) -> dict[str, Any]:
        """Reply to a comment. Docs list LinkedIn support on organization posts
        only, so personal-account replies may be rejected."""
        return self._request("POST", f"/inbox/comments/{comment_id}/reply", {"text": message})

    def delete_comment(self, comment_id: str) -> dict[str, Any]:
        return self._request("DELETE", f"/inbox/comments/{comment_id}")

    # ---- Analytics --------------------------------------------------------

    def post_analytics(self, **params: Any) -> dict[str, Any]:
        return self._request("GET", "/analytics", params=params)

    def linkedin_org_analytics(self, account_id: str, **params: Any) -> dict[str, Any]:
        """Page-level impressions, clicks, engagement rate and follower change
        (default: last 30 days). Org accounts only; LinkedIn lags up to 48h."""
        return self._request("GET", "/analytics/linkedin/org-aggregate-analytics",
                             params={"accountId": account_id, **params})

    # ---- Internals --------------------------------------------------------

    def _request(self, method: str, path: str, body: Optional[dict] = None,
                 params: Optional[dict] = None) -> dict[str, Any]:
        # Only GETs retry: a retried write after a landed request duplicates.
        if method.upper() == "GET":
            return self._request_once(method, path, body, params)
        return self._request_raw(method, path, body, params)

    @_retry()
    def _request_once(self, method, path, body=None, params=None):
        return self._request_raw(method, path, body, params)

    def _request_raw(self, method: str, path: str, body: Optional[dict] = None,
                     params: Optional[dict] = None) -> dict[str, Any]:
        r = self._s.request(method, self.BASE_URL + path, json=body, params=params,
                            timeout=self.timeout)
        if r.status_code >= 400:
            try:
                detail: Any = r.json()
            except Exception:
                detail = r.text[:500]
            raise ZernioError(f"HTTP {r.status_code}: {detail}")
        return r.json() if r.content else {}


def _media_type(url: str) -> str:
    ext = url.split("?")[0].rsplit(".", 1)[-1].lower()
    if ext in ("mp4", "mov", "webm"):
        return "video"
    if ext == "pdf":
        return "document"
    return "image"


if __name__ == "__main__":
    if sys.argv[1:2] == ["--check"]:
        accounts = ZernioClient().list_accounts()
        for a in accounts:
            print(a.get("platform"), a.get("_id") or a.get("id"), a.get("username") or a.get("displayName"))
        print(f"OK: {len(accounts)} account(s)")
    else:
        print(__doc__)
