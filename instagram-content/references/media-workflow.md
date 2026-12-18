# Instagram Media Publishing Workflow

Limits quoted from an upstream doc; verify on the first live Publora call (A1).

Instagram requires media on every post. There is no text-only Instagram post:
the API rejects it. So the writer skills in this bundle produce the **caption,
hook, hashtags, and slide or shot plan**, and the **user supplies the image or
video file**. Publishing is always a media flow.

## Contents

- The flow (Publora)
- Container rules (what the media list becomes)
- Media limits (publish-time)
- No key yet: draft and dry-run only
- Cleaning up a failed upload

## The flow (Publora)

Instagram publishing is a three-step flow. Creating a post with a `scheduledTime`
up front races Instagram's scheduler against the S3 upload, so the order is
mandatory:

```
1. POST /create-post          -> create a DRAFT (no scheduledTime), get postGroupId
2. POST /get-upload-url       -> pre-signed S3 URL for one file
   PUT  {uploadUrl}            -> upload the file bytes to S3
   (repeat 2 per image for a 2-10 item carousel, in slide order)
3. PUT  /update-post/:postGroupId  -> status="scheduled" + scheduledTime
```

Here, `lib/publora_client.py` wraps the flow in one method, and only the unattended
runner drip calls it (see `production.md`). This skill never publishes from a
chat session.

```python
from lib.publora_client import PubloraClient

client = PubloraClient()  # reads PUBLORA_IG_API_KEY from the skill's own .env
result = client.publish_media_post(
    content="the caption, already linted",
    platforms=[client.platform_id],   # INSTAGRAM_PLATFORM_ID, guarded
    media=["slide1.jpg", "slide2.jpg", "slide3.jpg"],  # local paths, in order
    scheduled_time="2026-11-03T14:30:00.000Z",
    on_draft=callback,   # records draft_started before any upload
)
```

The client refuses any platform id other than the configured Iyara one, never
falls back to another Publora key, and never retries a write.

Failure handling after the draft exists, in order of what the error looks like:

- **HTTP 4xx from `update_post`:** the draft is deleted and the post is recorded as
  `error`. An `error` post does not block a later retry.
- **Timeout, connection error, 408 or 5xx:** the client asks `get_post` what state
  the group is in. Scheduled means `ok`. A draft is deleted and recorded as
  `error`. If `get_post` also fails, the group id stays in state as unknown and the
  next drip run reconciles it.
- **A lost create response:** the client lists recent drafts, keeps only rows on the
  configured Instagram platform id (rows that name other platforms are dropped), and
  matches on the caption hash within 2 minutes. Exactly one match
  is adopted as `draft_started`. Anything else touches `state/PAUSE` for a manual check.

There is no blind delete on any exception. Deleting a post that may already be
scheduled would silently drop it, and leaving it would double-publish on retry.

## Container rules (what the media list becomes)

| Media supplied | Becomes | Notes |
|---|---|---|
| 1 image (JPEG/PNG/WebP) | a single photo post | WebP auto-converts to JPEG |
| 2-10 images | a carousel, in list order | no mixed media, all images |
| 1 video (MP4/MOV) | a Reel by default | Story via `videoType: "STORIES"` |
| mixed images + video | rejected | the API does not allow mixed carousels |

Set the surface with `platform_settings`:

```json
{ "platformSettings": { "instagram": { "videoType": "REELS" } } }
```

`videoType` is `"REELS"` (default) or `"STORIES"`. The bundle sets this
automatically for `kind="reel"` and `kind="story"`.

## Media limits (publish-time)

| Item | Limit |
|---|---|
| Image formats | JPEG, PNG, WebP (WebP auto-converts to JPEG) |
| Image max size | 8 MB |
| Carousel items | 2-10 (API) |
| Reel duration | up to 3 min (180s); 5-90s eligible for the Reels tab |
| Reel/video size | 300 MB |
| Carousel video clip | up to 60s |
| Aspect ratio | 4:5 portrait to 1.91:1 landscape; 4:5 fills the feed best |
| Caption | 2,200 chars (first ~125 visible) |
| Account type | Business or Creator (personal is not supported) |

## No key yet: draft and dry-run only

Until `PUBLORA_IG_API_KEY` exists in the skill's own `.env`, nothing talks to
Publora. Produce sessions still write `drafts.md`, generate images and reels and
build `ready.json`; the drip runs in dry-run and prints what it would schedule.
Instagram still needs an image or video on every post, so a post with no media is
never ready.

## Cleaning up a failed upload

If a `get-upload-url` call succeeds but the S3 PUT fails, the draft holds a
broken media reference that blocks re-scheduling. The client deletes that draft
only when it knows the group never reached the scheduled state (the 4xx and
confirmed-draft cases above), using `delete_post(post_group_id=gid)`. The S3 PUT
carries no Publora key header; the key is attached per API call only.
