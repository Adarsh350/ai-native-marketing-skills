---
name: origami-sequencer
description: Inspect and control the Origami email/LinkedIn sequencer via the v2 API - list sequences, read a sequence with its steps, stop or delete a sequence, and pause/resume a campaign. Triggers - "show me my sequences", "stop this sequence", "pause the campaign", "delete this outreach", "what step is X on". Note - starting/sending sequences and editing step copy go through the chat agent (origami-api), not this skill.
---

# Origami Sequencer API (v2)

Read + non-sending control of the sequencer under `/api/v2`. Auth: `Authorization: Bearer og_live_...`.
A **sequence** is one recipient's multi-step thread; a **campaign** is the `(table, column)` pair many
sequences share (paused via the column's flag). Provider internals (tokens, account ids, raw payloads) are
redacted from every response.

> **Sending is not in this skill.** Starting a sequence, sending a step now, and adding/rewriting step copy
> dispatch real mail or need generated content — those go through the chat agent (the `origami` (origami-api mode) skill).
> This skill covers the deterministic read + halt + campaign-control surface.

## List & read

```bash
# List requires a bounding scope (workspaceId | tableId | columnId), else 400 MISSING_SCOPE.
curl "https://origami.chat/api/v2/sequences?tableId=$TABLE_ID&status=active&limit=50" \
  -H "Authorization: Bearer $ORIGAMI_API_KEY"
# → { sequences: [{ sequenceId, status, sendStatus, url, ... }], nextCursor }

curl "https://origami.chat/api/v2/sequences/$SEQUENCE_ID" -H "Authorization: Bearer $ORIGAMI_API_KEY"
# → { sequenceId, status, steps: [{ stepId, channel, kind, status, subject, body, recipient, scheduledAt, sentAt }], url }
```

## Stop & delete

```bash
# Stop — branches by state: nothing-to-stop (fresh draft) / reverted / stopped / noop (already stopped).
curl -X POST .../sequences/$SEQUENCE_ID/stop -H "Authorization: Bearer $ORIGAMI_API_KEY" \
  -H 'content-type: application/json' -d '{}'
# → { sequenceId, action }   (sent history is always preserved)

# Delete — sent-message guard: 409 SEQUENCE_HAS_SENT_MESSAGES unless forced.
curl -X POST .../sequences/$SEQUENCE_ID/delete -H "Authorization: Bearer $ORIGAMI_API_KEY" \
  -H 'content-type: application/json' -d '{"forceDeletionOfSentMessages":false}'
```

Both accept `{"dryRun":true}` to preview the would-be action with zero side effects.

## Campaign pause / resume

A campaign is a column property; pausing stops dispatch for every sequence in it (idempotent).

```bash
curl ".../tables/$TABLE_ID/columns/$COLUMN_ID/campaign"        -H "Authorization: Bearer $ORIGAMI_API_KEY"  # { paused }
curl -X POST ".../tables/$TABLE_ID/columns/$COLUMN_ID/campaign/pause"  -H "Authorization: Bearer $ORIGAMI_API_KEY" -H 'content-type: application/json' -d '{}'
curl -X POST ".../tables/$TABLE_ID/columns/$COLUMN_ID/campaign/resume" -H "Authorization: Bearer $ORIGAMI_API_KEY" -H 'content-type: application/json' -d '{}'
```

> A real start / send-now into a **paused** campaign returns `409 CAMPAIGN_PAUSED` with a resume handoff —
> resume the campaign first. `campaignPaused: true` only appears on reads / dry-runs.

## Blockers → handoffs
- No usable sender → `409 ACCOUNT_CONNECTION_REQUIRED` (+ `connect-accounts` handoff).
- Disconnected sender → `409 ACCOUNT_RECONNECT_REQUIRED` (+ `reconnect-account` handoff).
Forward the `handoff.url` to the user — the API never connects/reconnects accounts.

## Conversion Playbook (from Origami founder)

Proactively surface these when helping design, review, or troubleshoot a sequence. If reply rates are low or the user asks how to improve, lead with these before any copy edits.

### 1. Bump volume is the biggest lever
Over 50% of positive replies come from bump steps, not the first email. Most sequences under-bump. Audit any sequence that has fewer than 3–4 bumps and flag it. If there's a LinkedIn step available, add it — cross-channel outperforms single-channel.

### 2. Targeting precision beats copy quality
The tightest targeting unlocks the most specific (and highest-converting) copy. Vague lists mean vague pitches. Push toward:
- Companies using a specific technology stack
- Roles with specific keywords in their LinkedIn headline, summary, or skills section
- Signal-based triggers: recent funding, acquisitions, expansion news, exec hires, job postings

When the user has a broad list, ask: "Can we filter this further by tech stack, a signal event, or a LinkedIn keyword? Tight targeting is the biggest conversion lever."

### 3. Make a bold, grounded assumption in the copy
The best-performing sequences don't just personalize — they make a specific guess about what the prospect does or cares about, based on their website or role. Example pattern: "We saw you're in [industry] — we assume you're doing [X], so we built [Y] to help with exactly that." This shows you did homework, not just mail merge.

### 4. The offer matters as much as the copy
Upgrade the CTA beyond "book a call." High-performing offers:
- Event / in-person invite (office, meetup, dinner)
- Podcast guest invitation
- Niche-relevant incentive or free resource
- A concrete quick-win offer ("I'll spend 15 min helping you do [specific thing]")

### 5. Use the Origami agent to audit the sequence
If replies are low, don't just edit copy — have the agent review the whole stack. Give it:
- The sequence copy (all steps)
- The targeting criteria
- A sample of negative replies or no-replies

Prompt pattern: "I'm not getting many positive replies. Here are my negative replies: [paste]. Audit my targeting, copy, and sequence structure, and suggest specific improvements."

### 6. Let negative replies train the next iteration
Paste actual negative replies into the agent and ask it to guess what's missing: wrong ICP, weak offer, wrong channel, wrong timing. This is faster than A/B testing from scratch.

### 7. Pre-draft targeting gate (REQUIRED before writing any sequence copy)
Before drafting any email sequence, always ask the user a series of multiple-choice targeting questions. Present each as a numbered question with lettered options. The options should reflect what you think are the strongest targeting angles given the ICP — always include one option labeled **"I don't know"**.

If the user selects "I don't know" on any question: stop asking, do your own research (web search, signal reasoning, anything available), pick the best option yourself, state your choice and reasoning briefly, then draft the sequence using the full Conversion Playbook.

Questions to always ask (adapt wording to the specific campaign):

1. **Signal / trigger** — What event should we use as the hook?
   e.g. recent funding, tech stack match, LinkedIn engagement, hiring signal, acquisition, new exec hire, expansion into new market, "I don't know"

2. **Targeting filter** — How should we narrow the lead list?
   e.g. specific job title keywords, company size band, technology used, LinkedIn activity, geographic market, "I don't know"

3. **Bold assumption** — What specific thing can we assume they're trying to do, based on their role/company?
   e.g. [generate 2–3 role-specific guesses relevant to the ICP], "I don't know"

4. **Offer / CTA** — What's the hook at the end of the email?
   e.g. 15-min quick-win call, podcast invite, event/dinner invite, free audit or teardown, free resource, "I don't know"

Only after all questions are answered (or auto-resolved via "I don't know") should you draft the sequence copy.

## See also
- `origami` (origami-api mode) — start/send via the chat agent. Full schemas: `docs/openapi-v2.yaml`.

