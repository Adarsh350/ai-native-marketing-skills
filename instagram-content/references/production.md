# Production: drafts, approval, drip

How a post goes from an idea to the Iyara Labs Instagram. The skill produces and
the runner publishes. The runner lives at `$R` =
`C:\Users\JobSearch\Documents\Codex\instagram-content`. Skill files live at `$S` =
`C:\Users\JobSearch\.claude\skills\instagram-content`. All commands use
`python -X utf8`.

## The split

| Side | Where | What it does |
|---|---|---|
| **Produce** (attended) | a Claude session | writes `drafts.md`, generates images, makes reels through `/creator-studio`, runs QA, writes `ready.json` |
| **Publish** (unattended) | the daily drip, `$R\drip.py` | reads only approved `ready.json` files and sends them through the guarded Publora client |

The drip defaults to dry-run. `--live` is the paid-call flag (gate G5). Nothing in
a chat session publishes (O7).

## drafts.md format

File: `$R\drafts.md`. Lines before the first `## ` are ignored. One block per post.

Header (Dubai time, UTC+4, no DST):

```
## IG01 | 2026-11-03 | 18:30 | feed
```

Pattern: `## <ID> | <YYYY-MM-DD> | <HH:MM> | <kind>`

- **ID**: `IG` plus 2 or 3 digits. `TEST` plus digits is reserved for fixtures and
  raises a warning if it appears in the real drafts.
- **kind**: `feed`, `reel`, `story`, or `carousel:N` where N is the slide count (2
  to 10).

Body, in order:

1. The caption: plain text from the header to the first `###` line or `---`.
2. For `feed`, `story` and `carousel:N`: one `### image n` section per image, with
   the full image prompt under it. Feed and story need exactly one. Carousel needs
   exactly N, numbered from 1.
3. For `reel`: one `### reel` section of `key: value` lines:
   - `route:` `explainer` or `promo`
   - `source:` an https URL (an iyaralabs.com page for calendar reels)
   - `length:` `30`, `45` or `60` (seconds)
   - `voice:` the narrator voice
   - `brief:` what the reel must say and show
4. A closing `---` line ends the block.

Worked example (placeholder specifics; fill with real ones from the story bank):

```
## IG01 | 2026-11-03 | 18:30 | carousel:3
{Lived-moment first line, under 125 characters.}

{Felt pain in two short lines.}

{The turn: what the week looks like once it is fixed.}

#iyaralabs #aivisibility

### image 1
Slide 1 of 3. Brand prompt prefix applies. Text (spell exactly): "{hook line}". Keep all text inside the safe margins.

### image 2
Slide 2 of 3. Text (spell exactly): "{point one}".

### image 3
Slide 3 of 3. Text (spell exactly): "{call to action, no bait}".

---

## IG02 | 2026-11-05 | 18:30 | reel
{Caption.}

### reel
route: explainer
source: https://iyaralabs.com/{page}
length: 30
voice: {voice}
brief: {what to say, what to show}

---
```

## What `plan.py check` enforces

Command: `python -X utf8 $R\plan.py check`.

Errors (the run fails):

- a duplicate ID or a duplicate caption
- more than 15 posts in one UTC month, reels included
- carousel N outside 2..10, or an image-spec count that does not equal N
- a feed or story without exactly one image spec
- a reel missing `route`, `source` or `length`, or with a value out of range
- textlint problems in the caption or in any spec (dashes, page-speed claims,
  growth strings)

Warnings (read them, then decide):

- two posts on the same Dubai date
- a `TEST` ID in the real drafts
- a reel source that is not on iyaralabs.com
- any story post (the STORIES video type is unverified until A8 is checked)

## ready.json schema (RJ)

File: `$R\media\<ID>\ready.json`. Written by `produce.py approve`, never by hand.

```json
{"id":"IG01","kind":"feed|carousel|reel|story","scheduled_utc":"2026-11-03T14:30:00Z",
 "caption":"...","caption_sha256":"<hex>",
 "files":[{"path":"media/IG01/01.jpg","sha256":"<hex>","bytes":123,"width":1080,"height":1350,"content_type":"image/jpeg","duration":null}],
 "platform_settings":null,"approved":true,"approved_at":"<UTC ISO>"}
```

- `platform_settings` is `{"instagram": {"videoType": "REELS"}}` for a reel,
  `{"instagram": {"videoType": "STORIES"}}` for a story, else `null`.
- The drip re-verifies every file hash and the caption hash before it sends. Edit
  the caption or a file after approval and the drip logs "stale approval" and skips
  the post. Run `produce.py revoke ID`, fix, and approve again.

## Produce sequence

1. `python -X utf8 $R\plan.py check`. Fix every error.
2. `python -X utf8 $R\gen_images.py` for the image posts (add `--force` to
   regenerate: `gen_images.py IGxx --force`). Images are Codex-generated and cropped
   locally: feed and carousel 1080x1350, story 1080x1920. Reels get no generated
   cover; they are the MP4 only.
3. Reels: `python -X utf8 $R\reels.py brief <ID>`, run `/creator-studio` with that
   exact line, then `python -X utf8 $R\reels.py intake <ID> [mp4 path] [--since EPOCH]`.
   `brief` records a start time in `$R\state\reel_<id>.start`; with no path, intake
   takes the newest `~/Downloads/iyara-ig-<id>-*.mp4` modified after it.
4. `python -X utf8 $R\produce.py qa` writes a `qa.json` per post and one
   `media/_contact_sheet.jpg` covering every post in the run (reels show as a placeholder tile).
5. Read the contact sheet (images) or three frames (reels). Check spelling, margins,
   brand and legibility on every tile.
6. `python -X utf8 $R\produce.py approve ID [ID...]`. This re-runs QA and freezes
   `ready.json`.
7. `python -X utf8 $R\produce.py status` to see where every post stands.

### D1: automatic approval

Adarsh asked for a fully automatic calendar. By default Claude runs the QA gates
(textlint, the visual check of the contact sheet tiles, `ffprobe` plus a visual check of the
MP4) and sets `approved: true` through `produce.py approve` only if all of them
pass. A post that fails any gate is not approved and is reported. Adarsh can
switch to per-post yes with "ask me first". `produce.py revoke ID` removes
`ready.json`, which only stops a post the drip has not sent yet. Once the drip state
for the post is `ok`, it is already in Publora: cancel it there (Publora dashboard),
then revoke and re-approve any fix.

## Drip and quota rules

Command: `python -X utf8 $R\drip.py [--live] [--draft-only] [--only ID] [--clear-unknown ID] [--selftest]`.

- Publora Starter limits: **15 posts per UTC month including reels, 3 scheduled at
  once, a 7-day horizon.** The cadence is about 3 to 4 posts a week, at least 1 day
  apart.
- The drip only touches posts that have a valid `ready.json` and whose time is
  inside the horizon.
- States kept in `drip_state.json`: `draft_started`, `ok`, `unknown`, `missed`,
  `error`. The skip set is {ok, unknown, missed, draft_started}.
- **Reconcile (C1):** every `draft_started` entry is reconciled before any new
  work, so a crash between "draft created" and "scheduled" never double-posts.
- **update_post branching (C3):** a 4xx deletes the draft and records `error`. A
  timeout or a 5xx calls `get_post` to find out what really happened. Never a blind
  delete.
- `unknown` means the outcome could not be confirmed. Check Publora by hand, then
  `--clear-unknown ID` once you know. Do not clear it blind.
- No Zernio fallback exists for Instagram. If Publora is down, the post waits.

## PAUSE

`$S\state\PAUSE` stops all writes. While it exists the drip logs the pause and
exits. To resume, delete `$S\state\PAUSE`.

## Approval gates

| Gate | What | Rule |
|---|---|---|
| G1 | Task Scheduler registration (`IyaraInstagramDrip`) | only after the first live run succeeds, and only with Adarsh's yes |
| G2 | Private GitHub repo and push | Adarsh's yes |
| G3 | Content Desk edits | Adarsh's yes |
| G4 | First Apify call (`--yes-paid`) | Adarsh's yes in this conversation |
| G5 | Any live Publora call (`--live`), including the first live draft | Adarsh's yes; the key goes in `$S\.env` first |
| G6 | Per-post approval (`produce.py approve`) | optional under D1 (automatic only when every QA gate passes) |
| G7 | creator-studio edit | only if intake needs it, with Adarsh's yes |

Until `PUBLORA_IG_API_KEY` exists in this skill's own `.env`, everything runs in
dry-run and draft-only mode. The key is separate from `PUBLORA_API_KEY` and is
never read from linkedin-content's `.env`.
