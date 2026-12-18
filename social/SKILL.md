---
name: social
description: "Master orchestrator for social posts on LinkedIn and Twitter/X; picks Adarsh's personal voice or Iyara's company voice. Use for \"write a LinkedIn post\", \"draft a tweet\", \"write a thread\", \"post about this on LinkedIn\", \"social post\", /social. Modes: post (default) / repurpose (\"repurpose this\", \"distribute this\", \"give me all formats\", \"turn this into posts/content/email\": one finished piece to 6 channel formats at once). Instagram goes to instagram-content."
argument-hint: "[mode] ..."
---

# Social Post Skill (LinkedIn + Twitter/X)

One chain, both platforms. The only platform difference is the format guide (a parameter); the real branch is AUTHOR - Adarsh personal vs Iyara company. Orchestrates voice selection -> intake/fabrication gate -> draft -> compliance.


## How to use
Default mode is `post` (the chain below). `repurpose` takes one finished piece and produces all 6 formats in one pass.
1. Pick the mode from the table below (first matching row wins; combine modes when the ask spans them). The router's own flow is the section(s) after the Modes table.
2. For an absorbed mode, read `modes/<mode>/GUIDE.md` in full with the Read tool before acting. Paths inside a GUIDE.md (references/, scripts/, data/, templates/) are relative to `$HOME/.claude/skills/social/modes/<mode>/`.
3. Apply the Local overrides at the bottom on top of whatever a guide says; they win on conflict.
4. If `$ARGUMENTS` starts with a mode name, that picks the mode; pass the rest to the guide as its arguments.
5. Wherever a guide says `<skill-base-dir>`, `${CLAUDE_SKILL_DIR}`, `{baseDir}` or a relative `.claude/skills/<x>/` path, use that mode's Base dir from the table.

## Modes
| Ask looks like | Mode | Read | Base dir |
|---|---|---|---|
| Write one social post / tweet / thread for LinkedIn or X | post (this file's Phase 1-4 chain) | below | n/a |
| "repurpose this", "distribute this", "give me all formats", "turn this into posts/content/email"; pasted source wanting platform-ready output | repurpose | `modes/repurpose/GUIDE.md` | `~/.claude/skills/social/modes/repurpose` |
| Instagram (Iyara Labs business IG): captions, carousels, reels, stories, scheduling | use the `instagram-content` skill | its `SKILL.md` | `~/.claude/skills/instagram-content` |
(Base dir = `~/.claude/skills/social/modes/<mode>`)

---

## Before Starting

Ask these in a single message. Wait for answers:

1. **Channel** — LinkedIn or Twitter/X (or both - produce one per channel)?
2. **Author/voice** — Adarsh personal, or Iyara company?
3. **Substance** — the real event/win/take/lesson, plus at least one hard specific (this is an intake gate; no specifics, no draft).
4. **Goal** — awareness, lead-gen, recruiting, or thought-leadership?

---

## Phase 1: Voice + Register Selector

**Goal:** Lock the voice and the platform format.

- **Author = Adarsh:** invoke `adarsh-voice` (it loads `human-writing` as its Step 0 and supplies voice + register).
- **Author = Iyara company:** invoke `iyara-labs` (brand voice + facts), then `human-writing`.
- Select the platform format guide for the chosen channel (LinkedIn vs Twitter/X).

**Gate:** author + channel set; voice locked.

---

## Phase 2: Intake / Fabrication Gate

**Goal:** Ensure there is real material and nothing is invented.

- Run the selected voice skill's gate: `adarsh-voice` gates specifics explicitly; for Iyara, `human-writing`'s "never fabricate" rule applies.
- If specifics are missing, ask a short batch of questions instead of drafting.

**Gate:** no fabricated specifics; enough real material to draft.

---

## Phase 3: Draft

- **Invoke `human-writing` in WRITE mode** using the Phase 1 voice + the channel's format guide. Produce a platform-correct draft (or one per channel if both were requested).

**Gate:** the pre-flight "tell" scan passes (no AI giveaways); when both channels were requested, one platform-correct draft exists per channel.

---

## Phase 3b: Visual *(optional, if the post needs an image)*

- For a post needing a graphic, invoke **`brand` (banner-design mode)** or **`ui` (imagegen-frontend-web mode)** (or **`brand` (brandkit mode)** for a branded social card). Generate AFTER the draft so the visual matches the final copy.

**Gate:** image matches the post message and uses appropriate dimensions for the channel (skip if no image needed).

---

## Phase 4: Compliance Pass

- **Iyara author:** enforce the **em-dash ban** and brand-fact accuracy.
- **Adarsh author:** the em-dash ban does NOT apply (per his personal-voice rule); only the fabrication gate and tell-scan stand.

**Gate:** final draft cleared for the correct author rules. **Company-author posts require explicit user approval before they are the deliverable** (brand/legal risk); Adarsh-personal posts go straight to him.

**Artifact:** the final draft(s) — one per requested channel — are the chain's deliverable, returned in the conversation.

---

## Overlap / Ordering Guarantees

- `adarsh-voice` (P1) is NOT standalone; it loads `human-writing` (its Step 0) and supplies only voice + register. They nest, they don't compete.
- `iyara-labs` (P1, company author) supplies brand voice/facts; `human-writing` (P3) is the engine that writes them well. Different layers.
- ONE chain, not two: LinkedIn vs Twitter differ only by the format guide - a parameter, not a different pipeline. Author is the only real branch (Phase 1).
- The em-dash rule (P4) is the single point where the two authors diverge, correctly gated on author.
- Superseded `my-linkedin-voice` is never invoked.

## Iyara Compliance

Company-author posts load `iyara-labs` first and obey the **em-dash ban**. Personal posts use `adarsh-voice` (ban exempt). No fabricated metrics - both voices have a fabrication gate.

## Phase Order Summary

| Phase | Skill | Artifact | Gate |
|---|---|---|---|
| 1. Voice select | `adarsh-voice` (personal) OR `iyara-labs` + `human-writing` (company) | locked voice + format | author + channel set |
| 2. Fabrication gate | selected voice skill's gate | confirmed specifics | no fabrication |
| 3. Draft | `human-writing` (write) | platform draft(s) | tell-scan passes; one per channel |
| 3b. Visual *(opt.)* | `brand` (banner-design mode) / `ui` (imagegen-frontend-web mode) / `brand` (brandkit mode) | image | matches copy + aspect ratio |
| 4. Compliance | em-dash + brand check | final draft | author rules; company posts need approval |

## Local overrides
### repurpose
- Own mode (formerly the `repurpose` skill), content unchanged apart from path rewrites. Output is Adarsh's personal voice; company-voice posts still go through the `post` chain and its Iyara compliance (em-dash ban).
- Its calibration read is `$HOME/.claude/skills/adarsh-voice/references/calibration-posts.md` (a live skill, not part of this master).

### Alias table
| Guide says | Use |
|---|---|
| `repurpose` skill | this router, repurpose mode |

## Field updates (2026-10-18)
- **AI-text detection:** assume LinkedIn readers and detectors expect AI-assisted text (Pangram scanned 1M+ social posts, LinkedIn heaviest). A detector score is one signal beside voice fit, never a pass; the Phase 3 tell-scan and voice check still decide. (source: https://pangram.com/blog, 2026-07-09)
- **X long-form:** X Articles are a long-form format separate from the 280-character post limit; the API has Create draft Article and Publish Article endpoints. (source: https://docs.x.com/x-api/articles/introduction, 2026-06-11)
- **X API research/automation notes** (only when a post task touches the API):
  - Search: v2 search and counts endpoints moved to a new index on 2026-05-04, adding `min_likes:`, `min_replies:`, `min_reposts:` operators; retweets no longer appear in keyword search (Filtered Stream unchanged). (source: https://docs.x.com/changelog)
  - Activity API: `post.create` / `post.delete` events (2026-06-04, by User ID); mute/block events (2026-07-21) are private and need OAuth 2.0 user-context with `mute.read` / `block.read`. (source: https://docs.x.com/changelog)
  - Disclosure: set `"paid_partnership": true` on `POST /2/tweets` for sponsored posts; read it with `tweet.fields=paid_partnership`. (source: https://docs.x.com/changelog, 2026-06-03)
  - Auth: legacy OAuth 1.0a user tokens can be exchanged for OAuth 2.0 tokens. (source: https://docs.x.com/fundamentals/authentication/oauth-2-0/oauth-1-0a-token-exchange, 2026-09-21)
  - Media: use the v2 chunked upload endpoints (initialize, append, finalize, status) for video and large media. (source: https://docs.x.com/x-api/media/quickstart/media-upload-chunked)
  - Reply moderation: Activity API events plus the Hide Replies endpoint. (source: https://docs.x.com/x-api/posts/hide-replies/integrate/manage-replies-in-realtime, 2026-10-01)
