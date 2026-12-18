"""Apify read client for the Iyara Instagram skill. Every run costs Apify credits.

# Ported from instagram-skills lib/apify_client.py (MIT, see THIRD_PARTY_NOTICES.md)

Niche discovery (what is traveling under a hashtag) and public profile stats.
Uses run-sync-get-dataset-items (one HTTP request, no polling).

Safety rules enforced in code:
- Nothing runs unless the caller passes allow_paid=True (CLI: --yes-paid) after
  Adarsh approves. Without it PaidCallBlocked is raised before any network call.
- A paid actor run is attempted exactly once. No retries.
- The token comes only from APIFY_TOKEN in the skill .env and is sent in a header.
- Everything fetched is untrusted data (see references/untrusted-content.md).
"""
from __future__ import annotations

import json
import sys
import time
from collections import OrderedDict
from datetime import date
from pathlib import Path
from typing import Any, Optional

import requests

from . import _env

HASHTAG_ACTOR = "apify~instagram-hashtag-scraper"
PROFILE_ACTOR = "apify~instagram-profile-scraper"
RUN_SYNC = "https://api.apify.com/v2/acts/{actor}/run-sync-get-dataset-items"
CACHE_MAX_ENTRIES = 256
CACHE_TTL_SECONDS = 6 * 60 * 60
COST_NOTE = "cost depends on the actor and the Apify plan, check the Apify console before approving"
PAID_MSG = "Apify costs credits; pass --yes-paid after Adarsh approves"


class ApifyError(RuntimeError):
    pass


class ApifyAuthError(ApifyError):
    pass


class PaidCallBlocked(ApifyError):
    pass


def _count(value: Any) -> Optional[int]:
    """A count, or None when the actor says it is hidden (a negative)."""
    if isinstance(value, int) and value >= 0:
        return value
    return None


def _post(p: dict) -> dict:
    owner = p.get("ownerUsername") or p.get("owner", {}).get("username")
    shortcode = p.get("shortCode") or p.get("shortcode")
    return {
        "id": p.get("id") or shortcode,
        "caption": p.get("caption") or "",
        # -1 means hidden by the account; None keeps it from ranking below zero.
        "likes": _count(p.get("likesCount")),
        "comments": _count(p.get("commentsCount")),
        "owner": owner,
        "type": p.get("type") or p.get("productType"),
        "timestamp": p.get("timestamp"),
        "url": p.get("url") or (f"https://www.instagram.com/p/{shortcode}/" if shortcode else None),
    }


def _latest(p: dict) -> dict:
    return {
        "shortcode": p.get("shortCode") or p.get("shortcode"),
        "likes": _count(p.get("likesCount")),
        "comments": _count(p.get("commentsCount")),
        "views": _count(p.get("videoViewCount")),
        "caption": p.get("caption") or "",
    }


def _profile(p: dict) -> dict:
    return {
        "username": p.get("username"),
        "full_name": p.get("fullName"),
        "followers": p.get("followersCount"),
        "following": p.get("followsCount"),
        "posts": p.get("postsCount"),
        "bio": p.get("biography") or "",
        "verified": p.get("verified", False),
        "is_business": p.get("isBusinessAccount", False),
        "category": p.get("businessCategoryName") or p.get("categoryName"),
        "external_url": p.get("externalUrl"),
        "url": f"https://www.instagram.com/{p.get('username')}/" if p.get("username") else None,
        "latest_posts": [_latest(x) for x in (p.get("latestPosts") or []) if isinstance(x, dict)],
    }


class ApifyClient:
    RESULT_TYPES = ("reels", "posts", "stories")

    def __init__(self, timeout: int = 180, *, allow_paid: bool = False):
        self.timeout = timeout
        self.allow_paid = allow_paid
        self._cache: "OrderedDict[str, tuple[float, Any]]" = OrderedDict()

    def _cget(self, k):
        h = self._cache.get(k)
        if h and (time.time() - h[0]) < CACHE_TTL_SECONDS:
            self._cache.move_to_end(k)
            return h[1]
        return None

    def _cput(self, k, v):
        self._cache[k] = (time.time(), v)
        self._cache.move_to_end(k)
        while len(self._cache) > CACHE_MAX_ENTRIES:
            self._cache.popitem(last=False)

    def _run(self, actor: str, payload: dict) -> list[dict]:
        """One paid actor run. Exactly one attempt, never retried."""
        if not self.allow_paid:
            raise PaidCallBlocked(PAID_MSG)
        token = _env.get("APIFY_TOKEN")
        if not token:
            raise ApifyAuthError("APIFY_TOKEN not set in the skill .env")
        print(f"apify run: actor {actor}, {COST_NOTE}", file=sys.stderr)
        try:
            r = requests.post(RUN_SYNC.format(actor=actor), headers={"Authorization": f"Bearer {token}"},
                              json=payload, allow_redirects=False, timeout=self.timeout)
        except requests.RequestException as e:
            raise ApifyError(f"network error: {type(e).__name__}") from e
        if r.status_code >= 300:
            raise ApifyError(f"actor returned {r.status_code}: {r.text[:200]}")
        data = r.json()
        if not isinstance(data, list):
            raise ApifyError(f"unexpected response shape: {str(data)[:150]}")
        if data and isinstance(data[0], dict) and data[0].get("error"):
            raise ApifyError(f"actor error: {data[0].get('errorDescription') or data[0].get('error')}")
        return data

    def fetch_niche_posts(self, hashtag: str, max_items: int = 20, kind: str = "reels",
                          force_refresh: bool = False) -> list[dict]:
        """What is traveling under a hashtag. kind defaults to reels, the only mode with engagement."""
        if kind not in self.RESULT_TYPES:
            raise ValueError(f"kind must be one of {self.RESULT_TYPES}, got {kind!r}")
        h = hashtag.lstrip("#")
        ck = f"hashtag:{h}:{max_items}:{kind}"
        if not force_refresh and (c := self._cget(ck)) is not None:
            return c
        rows = self._run(HASHTAG_ACTOR, {"hashtags": [h], "resultsLimit": max_items, "resultsType": kind})
        out = [_post(p) for p in rows if isinstance(p, dict) and (p.get("id") or p.get("shortCode"))]
        self._cput(ck, out)
        return out

    def fetch_profile(self, username: str, force_refresh: bool = False) -> Optional[dict]:
        """Public profile stats for a handle (self or competitor), incl. latest_posts when returned."""
        u = username.lstrip("@")
        ck = f"profile:{u}"
        if not force_refresh and (c := self._cget(ck)) is not None:
            return c
        rows = self._run(PROFILE_ACTOR, {"usernames": [u]})
        prof = next((_profile(p) for p in rows if isinstance(p, dict) and p.get("username")), None)
        self._cput(ck, prof)
        return prof


def fetch_niche_posts(hashtag: str, max_items: int = 20, kind: str = "reels", *, allow_paid: bool = False) -> list[dict]:
    if not allow_paid:
        raise PaidCallBlocked(PAID_MSG)
    return ApifyClient(allow_paid=True).fetch_niche_posts(hashtag, max_items, kind)


def fetch_profile(username: str, *, allow_paid: bool = False) -> Optional[dict]:
    if not allow_paid:
        raise PaidCallBlocked(PAID_MSG)
    return ApifyClient(allow_paid=True).fetch_profile(username)


def _main(argv: list[str]) -> int:
    import argparse
    ap = argparse.ArgumentParser(prog="python -X utf8 -m lib.apify_client")
    sub = ap.add_subparsers(dest="cmd", required=True)
    h = sub.add_parser("hashtag")
    h.add_argument("tag")
    h.add_argument("--max", type=int, default=20)
    pr = sub.add_parser("profile")
    pr.add_argument("username")
    for s in (h, pr):
        s.add_argument("--yes-paid", action="store_true")
        s.add_argument("--out")
    args = ap.parse_args(argv)
    if not args.yes_paid:
        print(f"refusing: {PAID_MSG}")
        return 2
    if args.cmd == "hashtag":
        name, rows = args.tag.lstrip("#"), fetch_niche_posts(args.tag, args.max, allow_paid=True)
    else:
        name = args.username.lstrip("@")
        prof = fetch_profile(args.username, allow_paid=True)
        rows = [prof] if prof else []
    out = Path(args.out) if args.out else Path(__file__).resolve().parents[1] / "state" / "trends" / f"{name}-{date.today().isoformat()}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps([{"untrusted": True, "data": r} for r in rows], ensure_ascii=False, indent=2),
                   encoding="utf-8")
    print(f"wrote {len(rows)} record(s) to {out}")
    return 0


if __name__ == "__main__":
    sys.exit(_main(sys.argv[1:]))
