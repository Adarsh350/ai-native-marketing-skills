"""Detect which publishing backend is configured and format user-facing messages.

The skills support three tiers:

  TIER 0 — manual (default, zero setup)
    No credentials in env. Skills produce drafts; user copies and pastes
    them into LinkedIn manually. Works for anyone, any setup.

  TIER 1 — publora (recommended, 2-min setup)
    `PUBLORA_API_KEY` + `LINKEDIN_PLATFORM_ID` present. Skills auto-post
    on approval via the Publora REST API. Free tier: 15 posts/month.
    Sign up: https://app.publora.com/signup

  TIER 2 — diy (advanced)
    `LINKEDIN_SKILLS_CUSTOM_POSTER` set to a command or module path the
    user has built themselves (e.g. via Claude Code or Codex). Skills delegate
    publishing to that custom tool.

`active_backend()` picks the highest-privilege available. `manual_mode_message()`
is what skills show the user when no backend auto-posts — it includes the
Publora signup CTA so repeated copy-paste converts to a registration.

`publish()` and `fetch_post()` are the high-level wrappers skills should
call — they hide tier detection so SKILL.md files don't need to repeat
the three-branch dispatch. `unpublish()` is the counterpart to `publish()`:
it cancels a draft or scheduled post by the `postGroupId` that `publish()`
returned, so an approved-then-reconsidered post can be called back.
"""
from __future__ import annotations
import json
import os
import shlex
import subprocess
from typing import Any, Literal, Optional

from ._env import load_env

load_env()

BackendName = Literal["hybrid", "zernio", "publora", "manual", "diy"]
PublishKind = Literal["comment", "reply", "post", "reshare"]


PUBLORA_SIGNUP_URL = "https://app.publora.com/signup"


def resolve_reshare_parent(post: dict) -> Optional[str]:
    """Pick the reshare `parent` URN from an Apify `fetch_post` payload.

    The reshare endpoint requires `urn:li:share:<id>` or `urn:li:ugcPost:<id>`
    and rejects `urn:li:activity:<id>`. Apify returns the correct value in
    `shareUrn`, so prefer it. The activity id and share id can differ, so only
    fall back to converting an activity URN when no `shareUrn` is present.
    """
    share = post.get("shareUrn") or ""
    if share.startswith(("urn:li:share:", "urn:li:ugcPost:")):
        return share
    urn = post.get("urn") or ""
    if urn.startswith(("urn:li:share:", "urn:li:ugcPost:")):
        return urn
    if urn.startswith("urn:li:activity:"):
        # Best-effort only; ids can differ, so this may fail validation.
        return "urn:li:share:" + urn.rsplit(":", 1)[-1]
    return None


def manual_reshare_message(target_url: str, commentary: Optional[str]) -> str:
    """Copy-paste instructions for the manual tier (no auto-post backend)."""
    thoughts = f"""

Paste this above the reshare ("Repost with your thoughts"):

```
{commentary}
```""" if commentary else ""
    return f"""✅ Ready to reshare. On LinkedIn, open the post and click **Repost → Repost with your thoughts**:{thoughts}

**Original post:** {target_url}

---

💡 **Tired of copy-pasting?** Auto-reshare in 2 minutes: sign up free at {PUBLORA_SIGNUP_URL}, connect LinkedIn, add `PUBLORA_API_KEY` + `LINKEDIN_PLATFORM_ID` to `.env`, and reshares publish on approval.
"""


def active_backend() -> BackendName:
    """Return the active publishing backend.

    Priority: hybrid > zernio > publora > diy > manual. With both configured the
    two work together (see `_route`): Zernio carries Adarsh's personal posts
    (no post cap, image upload), Publora carries the Iyara company page and ALL
    comments, replies and reactions (Zernio has no reaction endpoint).
    """
    if os.getenv("ZERNIO_API_KEY"):
        if os.getenv("PUBLORA_API_KEY") and os.getenv("LINKEDIN_PLATFORM_ID"):
            return "hybrid"
        return "zernio"
    if os.getenv("PUBLORA_API_KEY") and os.getenv("LINKEDIN_PLATFORM_ID"):
        return "publora"
    if os.getenv("LINKEDIN_SKILLS_CUSTOM_POSTER"):
        return "diy"
    return "manual"


def _half_configured() -> str:
    """Warn when Publora is half set up, naming the half that is missing.

    A present key with a missing platform id looks exactly like no Publora at
    all: the user gets the generic setup pitch and reasonably concludes the key
    never saved. Say which half is actually missing instead.
    """
    key = bool(os.getenv("PUBLORA_API_KEY"))
    pid = bool(os.getenv("LINKEDIN_PLATFORM_ID"))
    if key and not pid:
        return ("\n> **Publora is half configured.** `PUBLORA_API_KEY` is set but "
                "`LINKEDIN_PLATFORM_ID` is not, so publishing stays manual. Add it and "
                "this step publishes on approval.\n")
    if pid and not key:
        return ("\n> **Publora is half configured.** `LINKEDIN_PLATFORM_ID` is set but "
                "`PUBLORA_API_KEY` is not, so publishing stays manual.\n")
    return ""


def manual_mode_message(draft_text: str, target_url: str, kind: str = "comment") -> str:
    """Format the copy-paste approval output for the manual/draft-only tier.

    The user approved a draft and nothing auto-posts, so first give them what
    they need to finish by hand. Then, once, say what would remove the step.

    Tone matters here and the previous version got it wrong: "Tired of
    copy-pasting?" is an advert. The manual path genuinely works, the user may
    have chosen it deliberately, and being told what they are missing is a
    service only if it is stated plainly and not repeated. The skills are
    instructed to surface this once per conversation, not per draft.

    It also used to offer only the API-key route. The connector is one
    authorization and no file on disk, and it was the path nobody was told about.
    """
    return f"""✅ Draft approved. Copy the text below and paste it as a {kind} on LinkedIn:

```
{draft_text}
```

**Target URL:** {target_url}

---

Pasting by hand works fine and nothing here depends on changing it. If you would
rather this went out on approval, there are two ways:

- **On claude.ai or Claude Code:** authorize the Publora connector in your
  connector settings. One click, no key on disk, nothing to rotate.
- **Anywhere else:** sign up at {PUBLORA_SIGNUP_URL} (free tier covers 15
  LinkedIn posts a month), connect LinkedIn under Channels, copy the API key
  from the API section, and put `PUBLORA_API_KEY=sk_...` in `.env`. The bundle
  works the platform id out from the key on its own.
{_half_configured()}"""


def signup_nudge() -> str:
    """One-liner to drop into skill outputs when we want to remind the user
    that Publora exists without being pushy."""
    return f"Powered by Publora. Free auto-posting: {PUBLORA_SIGNUP_URL}"


def unpublish(post_group_id: Optional[str] = None, **kwargs: Any) -> Optional[dict]:
    """Cancel a draft or scheduled post before it goes out.

    The counterpart to `publish(kind="post", ...)`. That call returns a
    `postGroupId`; pass it here to call the post back. Skills should surface
    this whenever a user reconsiders after approving, since on the publora tier
    the post is already queued on Publora's side and nothing in the bundle
    otherwise takes it down.

    **It cannot take down a post that already went out, and the name oversells
    that.** Once a post is live, Publora answers 409 `POST_IS_PUBLISHED` and
    `PubloraClient.delete_post` refuses before even asking. That is deliberate
    on both sides: deleting the record of a live post destroys its media and its
    stats while the post stays up on LinkedIn. A live post comes down on
    LinkedIn, by hand. Same for 409 `POST_HAS_LIVE_CONTENT` (part of a
    multi-platform group is already out) and `POST_IS_PROCESSING` (it is being
    sent right now, so try again in a moment).

    There is no comment equivalent here: comments are removed with
    `PubloraClient.delete_comment`, which needs the post URN and comment id
    rather than a post group.

    Args:
        post_group_id: `postGroupId` from the `publish()` / `create_post()`
            response. Required on the publora tier, unused on manual.
        **kwargs: Backend-specific extras. `target_url` is used in the manual
            message to point the user at the right place. On the hybrid tier
            the call goes to Publora unless `via="zernio"` (the `via` field of
            the publish() result), which returns the Zernio manual-delete note.

    Returns:
        - publora: `{"success": True}` from the API.
        - manual:  `{"mode": "manual", "message": <instructions>}` — nothing was
          ever scheduled through the bundle, so there is nothing to revoke.
        - diy:     `{"mode": "diy", "returncode": int, ...}` from the custom poster.
        Returns None if the backend cannot run (publora tier with no id, or a
        diy tier with no poster configured).
    """
    backend = active_backend()

    if backend == "manual":
        target = kwargs.get("target_url") or "https://www.linkedin.com/in/me/recent-activity/all/"
        return {
            "mode": "manual",
            "message": (
                "Nothing was scheduled through this bundle, so there is nothing "
                "to cancel here.\n"
                "If you already pasted the post into LinkedIn, delete it there: "
                f"{target} -> the post's \u2026 menu -> Delete post."
            ),
        }

    if backend == "hybrid":
        # Zernio results carry via="zernio"; anything else came from Publora.
        backend = "zernio" if kwargs.get("via") == "zernio" else "publora"

    if backend == "zernio":
        return {
            "mode": "zernio",
            "message": (
                "Scheduled Zernio posts: ZernioClient()._request_raw('DELETE', f'/posts/{id}') "
                "(verified 2026-10-20), or the Zernio dashboard. "
                "Live posts: delete on LinkedIn (the post's … menu -> Delete post)."
            ),
        }

    if backend == "publora":
        if not post_group_id:
            return None  # caller must supply the id from the publish() response
        # Local import so manual-tier users never need `requests` installed.
        from .publora_client import PubloraClient

        return PubloraClient().delete_post(post_group_id=post_group_id)

    if backend == "diy":
        cmd = os.getenv("LINKEDIN_SKILLS_CUSTOM_POSTER")
        if not cmd:
            return None
        payload = {"kind": "unpublish", "post_group_id": post_group_id, **kwargs}
        argv = shlex.split(cmd) + ["unpublish", post_group_id or ""]
        proc = subprocess.run(
            argv,
            input=json.dumps(payload),
            capture_output=True,
            text=True,
            timeout=120,
        )
        return {
            "mode": "diy",
            "returncode": proc.returncode,
            "stdout": proc.stdout,
            "stderr": proc.stderr,
        }

    raise ValueError(f"unknown backend: {backend!r}")


def _route(kind: str, account: str) -> str:
    """Hybrid routing. Posts and reposts follow the account (personal -> Zernio,
    company -> Publora); every comment, reply and reaction goes to Publora."""
    if kind in ("post", "reshare") and account == "personal":
        return "zernio"
    return "publora"


def _publora_platform_id(account: Optional[str]) -> Optional[str]:
    """`LINKEDIN_COMPANY_PLATFORM_ID` for the company page, else `LINKEDIN_PLATFORM_ID`
    (Adarsh's personal channel)."""
    if account == "company":
        return os.getenv("LINKEDIN_COMPANY_PLATFORM_ID")
    return os.getenv("LINKEDIN_PLATFORM_ID")


# Narrow on purpose: 429/403 are rate/permission errors, not "monthly cap hit".
_QUOTA_HINTS = ("quota", "monthly limit", "post limit", "HTTP 402", "SCHEDULE_HORIZON_REACHED")


def _publish_zernio(kind: str, draft_text: str, **kwargs: Any) -> dict:
    """Zernio dispatch. `account="company"` (default, the Iyara Labs page) or
    `"personal"` picks the LinkedIn account by type; `account_id=` overrides.
    Extras for kind="post": `media_urls` and `media_paths`
    (local files, uploaded to Zernio first), `first_comment` (put links here),
    `scheduled_time`, `timezone`, `draft` (True = save without publishing),
    `document_title`, `organization_urn`. Reactions use Publora when it is also
    configured (Zernio has no reaction endpoint), else they are skipped."""
    from .zernio_client import ZernioClient

    client = ZernioClient()
    account_id = (kwargs.get("account_id") or os.getenv("ZERNIO_LINKEDIN_ACCOUNT_ID")
                  or client.resolve_linkedin_account_id(kwargs.get("account", "company")))
    if not account_id:
        raise RuntimeError("No matching LinkedIn account on Zernio: set ZERNIO_LINKEDIN_ACCOUNT_ID.")

    if kind in ("comment", "reply"):
        reaction = kwargs.get("reaction_type")
        if reaction and os.getenv("PUBLORA_API_KEY") and os.getenv("LINKEDIN_PLATFORM_ID"):
            try:
                from .publora_client import PubloraClient

                PubloraClient().create_reaction(
                    post_urn=kwargs.get("parent_comment") or kwargs["post_urn"],
                    platform_id=os.environ["LINKEDIN_PLATFORM_ID"], reaction_type=reaction)
            except Exception:
                pass                      # nice-to-have, never blocks the comment
        if kind == "reply" and kwargs.get("comment_id"):
            return client.reply_to_comment(comment_id=kwargs["comment_id"], message=draft_text)
        return client.create_comment(account_id=account_id, post_urn=kwargs["post_urn"],
                                     message=draft_text)

    if kind == "reshare":
        url = kwargs.get("reshare_url") or kwargs.get("target_url")
        return client.create_post(content=draft_text, account_id=account_id, reshare_url=url,
                                  draft=kwargs.get("draft", False))

    if kind == "post":
        media = list(kwargs.get("media_urls") or [])
        media += [client.upload_media(p) for p in kwargs.get("media_paths") or []]
        return client.create_post(
            content=draft_text, account_id=account_id, media_urls=media or None,
            first_comment=kwargs.get("first_comment"),
            scheduled_time=kwargs.get("scheduled_time"),
            timezone=kwargs.get("timezone", "Asia/Dubai"),
            draft=kwargs.get("draft", False),
            document_title=kwargs.get("document_title"),
            organization_urn=kwargs.get("organization_urn"))

    raise ValueError(f"unknown publish kind: {kind!r}")


def _publish_impl(
    kind: PublishKind,
    draft_text: str,
    target_url: str,
    **kwargs: Any,
) -> Optional[dict]:
    """Dispatch a draft to the active backend.

    One call replaces the 10-line "On approval — adapt to the active backend"
    block that skills used to inline. Routes to publora / manual / diy
    based on `active_backend()`.

    Args:
        kind: "comment" | "reply" | "post".
        draft_text: The approved draft body.
        target_url: Where the draft will land (post URL for comments/replies,
            composer URL for new posts). Used in manual-mode copy-paste output.
        **kwargs: Backend-specific payload. For publora:
            - comment: post_urn, platform_id, reaction_type (optional)
            - reply:   post_urn, platform_id, parent_comment, reaction_type (optional)
            - post:    platforms, scheduled_time (optional), media_urls (optional)
            (`message` / `content` come from `draft_text`.)

    Returns:
        - publora: dict from PubloraClient (comment/post payload).
        - manual:  dict with `{"mode": "manual", "message": <copy-paste block>}`.
        - diy:     dict with `{"mode": "diy", "returncode": int, "stdout": str, "stderr": str}`.
        Returns None only if the chosen backend cannot run (missing deps).
    """
    backend = active_backend()

    if backend == "manual":
        message = (
            manual_reshare_message(target_url, draft_text or None)
            if kind == "reshare"
            else manual_mode_message(draft_text, target_url, kind=kind)
        )
        return {"mode": "manual", "message": message}

    hybrid = backend == "hybrid"
    if hybrid:
        # Posting as the wrong identity is not recoverable, so posts must say
        # which account. Engagement defaults to Adarsh personally.
        account = kwargs.get("account")
        if kind in ("post", "reshare") and account not in ("company", "personal"):
            raise ValueError("publish(): pass account='company' (Iyara page) or "
                             "account='personal' (Adarsh) for posts and reposts.")
        kwargs["account"] = account or "personal"
        backend = _route(kind, kwargs["account"])

    if backend == "zernio":
        result = _publish_zernio(kind, draft_text, **kwargs)
        result["via"] = "zernio"
        return result

    if backend == "publora":
        # Local import so manual-tier users never need `requests` installed.
        from .publora_client import PubloraClient

        client = PubloraClient()
        platform_id = kwargs.get("platform_id") or _publora_platform_id(kwargs.get("account"))
        if not platform_id:
            # Derivable from the key, so do not make the user fetch it by hand.
            # Only when the account has exactly one LinkedIn channel: with
            # several, picking one would publish to the wrong account.
            try:
                platform_id = client.resolve_linkedin_platform_id()
            except Exception:
                platform_id = None                # stay on the documented path

        if kind in ("comment", "reply"):
            post_urn = kwargs["post_urn"]
            parent_comment = kwargs.get("parent_comment") if kind == "reply" else None
            reaction_type = kwargs.get("reaction_type")
            if reaction_type:
                try:
                    # For replies, react on the parent_comment URN if provided,
                    # otherwise react on the post itself.
                    react_target = parent_comment or post_urn
                    client.create_reaction(
                        post_urn=react_target,
                        platform_id=platform_id,
                        reaction_type=reaction_type,
                    )
                except Exception:
                    # Reaction is a nice-to-have; never block the comment on it.
                    pass
            return client.create_comment(
                post_urn=post_urn,
                message=draft_text,
                platform_id=platform_id,
                parent_comment=parent_comment,
            )

        if kind == "post":
            # Publora /create-post wants a list of platform ID strings, not dicts.
            platforms = kwargs.get("platforms") or [platform_id]
            media_urls = list(kwargs.get("media_urls") or [])
            if kwargs.get("media_paths"):
                # Publora takes hosted URLs only; host local files on Zernio first
                # rather than silently posting without the image.
                if not os.getenv("ZERNIO_API_KEY"):
                    raise ValueError("Publora cannot upload local files: pass media_urls "
                                     "or set ZERNIO_API_KEY to host them.")
                from .zernio_client import ZernioClient

                zc = ZernioClient()
                media_urls += [zc.upload_media(p) for p in kwargs["media_paths"]]
            try:
                return client.create_post(
                    content=draft_text,
                    platforms=platforms,
                    scheduled_time=kwargs.get("scheduled_time"),
                    media_urls=media_urls or None,
                )
            except Exception as exc:
                # Publora's free tier is 15 posts/month. When it says no for quota
                # reasons, Zernio (no cap) carries the same account instead.
                # Only on quota-shaped errors: any other failure may have partly
                # posted, and retrying elsewhere would duplicate it.
                if hybrid and any(h in str(exc) for h in _QUOTA_HINTS):
                    result = _publish_zernio(kind, draft_text, **kwargs)
                    result["via"] = "zernio"
                    result["fallback_reason"] = f"Publora refused: {str(exc)[:200]}"
                    return result
                raise

        if kind == "reshare":
            # `parent` is the original post's share/ugcPost URN; callers may pass
            # it directly, otherwise it must be resolved (see repost() below).
            parent = kwargs.get("parent")
            if not parent:
                return None  # unresolved parent -> caller asks user for the URN
            return client.create_reshare(
                parent=parent,
                platform_id=platform_id,
                commentary=draft_text or None,
                visibility=kwargs.get("visibility", "PUBLIC"),
            )

        raise ValueError(f"unknown publish kind: {kind!r}")

    if backend == "diy":
        cmd = os.getenv("LINKEDIN_SKILLS_CUSTOM_POSTER")
        if not cmd:
            return None
        payload = {
            "kind": kind,
            "draft_text": draft_text,
            "target_url": target_url,
            **kwargs,
        }
        # User's poster receives JSON on stdin and the kind/target as argv.
        argv = shlex.split(cmd) + [kind, target_url]
        proc = subprocess.run(
            argv,
            input=json.dumps(payload),
            capture_output=True,
            text=True,
            timeout=120,
        )
        return {
            "mode": "diy",
            "returncode": proc.returncode,
            "stdout": proc.stdout,
            "stderr": proc.stderr,
        }

    raise RuntimeError(f"unknown backend: {backend!r}")



def publish(kind: PublishKind, draft_text: str, target_url: str, **kwargs: Any) -> Optional[dict]:
    """Guarded entry point: kill switch + duplicate check + ledger, then dispatch."""
    from . import guard
    if active_backend() == "manual":
        return _publish_impl(kind, draft_text, target_url, **kwargs)
    h = guard.content_hash(kind, str(kwargs.get("account") or "personal"),
                           target_url, draft_text)
    guard.check(h)
    try:
        result = _publish_impl(kind, draft_text, target_url, **kwargs)
    except Exception as exc:
        guard.record(h, kind, str(kwargs.get("account") or "personal"),
                     guard.classify_error(exc), exc)
        raise
    guard.record(h, kind, str(kwargs.get("account") or "personal"),
                 "ok" if result is not None else "noop", result)
    return result


def fetch_post(url: str, **kwargs: Any) -> Optional[dict]:
    """Fetch a LinkedIn post body via Apify, or return None if unavailable.

    Skills should treat `None` as "ask the user to paste the post text".
    This keeps every skill's fetch path a single line:

        post = lib.fetch_post(url) or ask_user_to_paste(url)

    Args:
        url: Any LinkedIn post URL shape (activity / ugcPost / share).
        **kwargs: Forwarded to `ApifyClient.fetch_post` (e.g. `force_refresh`).

    Returns:
        Post payload dict on success, or None if `APIFY_TOKEN` is not set
        or the Apify call errors. Callers should fall back to user-paste.
    """
    if not os.getenv("APIFY_TOKEN"):
        return None
    try:
        from .apify_client import ApifyClient, ApifyError

        client = ApifyClient()
        return client.fetch_post(url, **kwargs)
    except Exception:
        # Network/auth failures collapse to the same "ask user to paste" path
        # as missing-token. Skills don't need to branch on the reason.
        #
        # This also swallows the shape error ApifyError now raises on a
        # malformed dataset response. That is deliberate at this layer, but it
        # means the specific diagnosis is only visible to a caller that uses
        # `ApifyClient.fetch_post` directly, which the reading skills do for
        # comments and engagers. Reach for the client, not this wrapper, when
        # you want to tell the user *why* a read failed.
        return None


def repost(
    post_url: str,
    commentary: Optional[str] = None,
    **kwargs: Any,
) -> Optional[dict]:
    """Reshare an existing LinkedIn post via the active backend.

    Resolves the reshare `parent` URN from Apify (prefers `shareUrn`, so it is
    correct even when the activity id differs from the share id), refuses posts
    the author disabled resharing on (`canShare` is False), then reshares with
    optional `commentary`. This is the reshare analogue of `publish()`.

    Args:
        post_url: URL of the ORIGINAL post to reshare.
        commentary: Optional text above the reshare (<=3000 chars). Omit for a
            plain reshare.
        **kwargs: `parent` (skip Apify and pass the URN directly), `platform_id`,
            `visibility` ("PUBLIC" | "CONNECTIONS").

    Returns:
        - publora: dict from PubloraClient (`result["reshare"]["id"]` is the new URN).
        - manual:  `{"mode": "manual", "message": <copy-paste block>}`.
        - diy:     `{"mode": "diy", ...}`.
        - `{"mode": "error", "message": ...}` if the post cannot be reshared.
        - None if the parent URN could not be resolved (ask the user to paste it).
    """
    parent = kwargs.get("parent")
    if not parent:
        post = fetch_post(post_url)
        if post is not None:
            if post.get("canShare") is False:
                return {
                    "mode": "error",
                    "message": "The author disabled resharing on this post (canShare=false).",
                }
            parent = resolve_reshare_parent(post)
        needs_urn = active_backend() == "publora" or (
            active_backend() == "hybrid" and kwargs.get("account") == "company")
        if not parent and needs_urn:
            # Can't reshare via API without a valid share/ugcPost URN.
            return None
    if parent:
        kwargs["parent"] = parent
    return publish("reshare", commentary or "", post_url, **kwargs)


# ─────────────────────────────────────────────────────────────────
# IMAGE LAYER (Codex) — free illustrations through the Codex CLI's built-in
# image tool on the ChatGPT login. Writes a local PNG; attach it by hand or
# hand the path to a publisher that accepts uploads.
# ─────────────────────────────────────────────────────────────────

_ASPECTS = {"wide": "16:9", "link": "16:9", "portrait": "4:5", "carousel": "4:5",
            "quote": "4:5", "square": "1:1", "post": "1:1"}
LINKEDIN_MAX_IMAGES = 10  # LinkedIn multi-image grid cap (swipeable carousels are API-unsupported)


def image_backend() -> Literal["codex", "manual"]:
    """`codex` when a usable Codex binary is found, else `manual`."""
    from .codex_image import find_codex

    return "codex" if find_codex() else "manual"


def illustrate(prompt: str, out_path: str, *, kind: str = "wide", aspect: Optional[str] = None) -> dict[str, Any]:
    """Generate one illustration to `out_path` (uses ChatGPT quota, ~30-60s).

    Returns {"backend": "codex", "path", "seconds", "thread_id"}, or
    {"backend": "manual", "message"} with the drafted prompt when Codex is missing.
    """
    ratio = aspect or _ASPECTS.get(kind, "16:9")
    if image_backend() == "manual":
        return {"backend": "manual", "message": (
            "Codex not found, so I can't generate the image.\n"
            f"Image prompt ({ratio}):\n{prompt}\n"
            "Generate it with your preferred image tool and attach it yourself.")}
    from .codex_image import generate

    return generate(prompt, out_path, aspect=ratio)


def illustrate_set(prompts, out_dir: str, **kwargs) -> list[dict[str, Any]]:
    """Generate 2-10 images for a LinkedIn grid post, one Codex run each, in order."""
    prompts = list(prompts)
    if not 2 <= len(prompts) <= LINKEDIN_MAX_IMAGES:
        raise ValueError(f"illustrate_set takes 2-{LINKEDIN_MAX_IMAGES} prompts; use illustrate() for one")
    return [illustrate(p, os.path.join(out_dir, f"image-{i}.png"), **kwargs) for i, p in enumerate(prompts, 1)]




if __name__ == "__main__":
    print(f"Active backend: {active_backend()}")
    print(f"Image backend:  {image_backend()}")
    if active_backend() == "manual":
        print("\nExample manual message:")
        print("-" * 60)
        print(manual_mode_message(
            draft_text="This is a great draft for LinkedIn.",
            target_url="https://www.linkedin.com/posts/someone-activity-123",
            kind="comment",
        ))
