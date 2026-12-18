---
name: origami-api-v2
description: Use the Origami API to build, enrich, and read leads/data programmatically on behalf of the user. Triggers - "find me leads", "build a list of [type] who [criteria]", "enrich this list", "look up these companies", "get me prospects", or any request to read/export an Origami table. Origami is for list-level work (10-500+ rows), not one-off factual lookups; use web_search for those instead.
---

# Origami API - Agent Playbook

> ## Install this skill
>
> Drops this playbook into your AI tool's skill directory so the
> agent auto-picks it up the next time it sees a list-building or
> enrichment request.
>
> **Manual install (recommended).** Download the playbook directly —
> no remote script execution:
>
> ```bash
> mkdir -p .cursor/skills/origami-api   # or .claude/skills/origami-api
> curl -fsSL https://origami.chat/skills/api-v2-skill.md \
>   -o .cursor/skills/origami-api/SKILL.md
> ```
>
> **Verify integrity.** The served manifest lists each skill's `version`
> (first 16 hex chars of the file's SHA-256). Confirm it matches before
> trusting the download:
>
> ```bash
> curl -fsSL https://origami.chat/skills/manifest.json
> shasum -a 256 .cursor/skills/origami-api/SKILL.md | awk '{print substr($1,1,16)}'
> ```
>
> **Optional installer.** To install all Origami skills at once, download
> and inspect the script before running it — do not pipe curl directly
> into a shell:
>
> ```bash
> curl -fsSL https://origami.chat/skills/install.sh -o /tmp/origami-install.sh
> less /tmp/origami-install.sh
> sh /tmp/origami-install.sh
> ```
>
> The installer auto-detects Cursor (`.cursor/skills/`) and Claude
> Code (`.claude/skills/`) in the current project, and their
> per-user equivalents under `$HOME`. Re-running overwrites with the
> latest.
>
> **Auth.** Set `ORIGAMI_API_KEY=og_live_…` in your shell or project
> `.env`. Get a key in the Origami dashboard → Settings →
> Developers.
>
> Full docs (worked examples, SDKs, per-tool walkthroughs):
> [docs.origami.chat](https://docs.origami.chat).

---

Origami is a list-building and data-enrichment SaaS. It's good at:

- Finding leads (companies, founders, decision-makers) matching specific criteria via web research.
- Enriching lists with attributes (verified email, LinkedIn URL, headcount, funding stage, tech stack, etc.).
- Storing the result in structured tables that the human can open and use.

Use this skill whenever the user wants those things. Origami is **not** a generic web-search tool — for "what is X" questions, reach for `web_search` instead. Origami's value is at the *list* level: 50 founders, 200 SMBs, every company in a vertical.

## Mental model

```
Agent  ─── owns ───▶ Workspace  ─── contains ───▶ Tables (rows + columns)
  │
  └── send runs ──▶ Run #1 (prompt → response, with structured "actions" describing what changed)
                   Run #2 (follow-up, same workspace, same context)
                   Run #3 (...)
```

- An **agent** is a long-lived AI worker. You create one by calling `POST /api/v2/agents` with a prompt — it persists in the user's Origami org.
- Each agent owns one **workspace** — its private "world" where it builds tables.
- A **run** is one prompt → one response. It's atomic — you can't send a second prompt to the same agent until the first run finishes (the API returns `409 AGENT_BUSY`).
- Each run returns a structured `run` object: `status`, `request` (echo of what you sent), `response` (text + actions + tables), and `todo` (pending questions + suggested next actions). There is no run-level `credits` block — per-table cost lives inside each `response.tables[]` entry.

## Two kinds of work — both on v2

v2 is the single canonical API. It covers two kinds of work; choose by what the user is asking for:

| Surface | Base path | What it's for |
| --- | --- | --- |
| **Agent** | `/api/v2/agents/*` | Send a natural-language prompt; the AI agent interprets it and does the work — finds leads, builds tables, enriches rows. **Spends credits.** |
| **Data** | `/api/v2/tables/*`, `/api/v2/account/credits`, `/api/v2/batches/*` | Read tables, upsert raw rows, check the wallet. **Reads don't spend credits.** |

> **v1 is deprecated.** The old `/api/v1/*` data plane (list tables, read rows, insert rows, batches, credits) still works for existing integrations but is superseded — every v1 operation has a v2 equivalent. Prefer v2 for all new work. The v1 examples later in this doc are kept only as a legacy reference.

**Rule of thumb: natural-language prompt → the agent plane. Structured read/write against an existing table → the data plane. Both live on v2.**

The most common mistake is firing up an agent (`POST /api/v2/agents`) just to *read* a table — that spends credits to do something the data reads (`GET /api/v2/tables/:tableId/rows`) do for nothing. When in doubt: does this actually need the AI to interpret a prompt, or are we just surfacing / moving data on a table the user already has? For the full data read/write surface (typed cells, upsert, uploads, documents), install the companion `origami` (origami-list-building mode) skill.

### Adding rows to a table — two paths

There are two paths for "I want more rows in this table" and they look similar but cost very differently:

- **The user has a brief, wants the AI to figure things out** — e.g., "add 50 SaaS founders to my Pipeline table" or "for every row in Pipeline, find their LinkedIn." → Use v2 with `focusTableIds: [tableId]`. The agent plans the work, decides which columns to add or fill, runs research as needed.
- **The user has a structured list and just wants raw rows in** — e.g., "I have a CSV of 200 companies, paste them into Pipeline, no enrichment instructions, just dump them." → Use the data plane: `POST /api/v2/tables/:tableId/rows/upsert` (match on `matchColumns`). The endpoint takes raw row data and the table's existing columns auto-enrich. Same workflow that powers CSV imports, n8n / Zapier integrations, and CRM sync. Don't fall back to the agent plane "for convenience" — for a pure dump, it's strictly more expensive. (The full upsert contract lives in the `origami` (origami-list-building mode) skill.)

If you're not sure which case the user is in, ask: "Do you have specific instructions for the agent, or do you just want the rows in the table as-is?"

## When to use which endpoint

| User intent | Endpoint | Notes |
| --- | --- | --- |
| "Find me leads/companies/people matching X" | `POST /api/v2/agents` | Fresh agent + new table. Pass the user's brief verbatim as `prompt`. |
| "Enrich this list / add columns to this table" | `POST /api/v2/agents` (with `focusTableIds: [tableId]`) | The agent focuses on the existing table and adds columns. |
| "Continue where we left off / refine the previous result" | `POST /api/v2/agents/:agentId/runs` | Same workspace, same conversation context. |
| Answer the agent's `todo.pendingQuestions[]` | `POST /api/v2/agents/:agentId/runs` | Pass the user's free-text answer as the new `prompt`. |
| "What's in my Origami table called X" | `GET /api/v2/tables` → `GET /api/v2/tables/:tableId/rows` | **Data read** — no agent, no credits. |
| "How many credits do I have" | `GET /api/v2/account/credits` | **Data read** — no credits, instant. Run before kicking off >100-row jobs. |
| "Just dump these raw rows into my table, no instructions" | `POST /api/v2/tables/:tableId/rows/upsert` | **Data upsert.** Poll `GET /api/v2/batches/:batchId` for completion. |
| "Stop / cancel the run that's in flight" | `POST /api/v2/agents/:agentId/cancel` | Cooperative. Partial work and credits already spent are preserved. |
| "Show me a past run" | `GET /api/v2/agents/:agentId/runs/:runId` | Inspect a previous run by id. |

When you call v2, the branch you're picking is **which endpoint and which body fields**:

| If the user wants... | Endpoint | `focusTableIds` |
| --- | --- | --- |
| ...a fresh list from scratch | `POST /api/v2/agents` | omit / empty |
| ...to enrich a table they already have | `POST /api/v2/agents` | `[their tableId]` |
| ...to follow up on a prior run from this conversation | `POST /api/v2/agents/:agentId/runs` | usually empty (or the prior table) |
| ...to add more columns to a prior run's table | `POST /api/v2/agents/:agentId/runs` | `[prior table's id]` |

If the user's brief is genuinely ambiguous about whether you should create a fresh table or enrich an existing one, **ask one short question**: "Are we starting from scratch, or do you already have the list and just want to fill in more details?"

## Triggers — when to reach for Origami

Reach for Origami when the user says any of:

- "Find me [count] [type of person/company] who [criteria]"
- "Build a list of ___"
- "Get me prospects / leads / target accounts"
- "Look up [list of companies/people]" (i.e., they already have the names, want enrichment)
- "Enrich this CSV/spreadsheet/list"
- "Add LinkedIn URLs / emails / funding info to ___"
- "Who works at [list of companies]"
- "What's in my [Origami|Pipeline|table] called X"

Do **not** reach for Origami for:

- One-shot factual lookups ("what is the capital of France"). Use `web_search`.
- Things Origami can't do — image generation, code execution, file conversion, sending emails.
- Internal-to-Origami administration (billing, plan changes, workspace config). Direct the user to the UI.

## Calling the API

All endpoints take `Authorization: Bearer $ORIGAMI_API_KEY`. Base URL is `https://origami.chat`.

### Create an agent + admit the first run

```bash
curl -X POST "https://origami.chat/api/v2/agents" \
  -H "Authorization: Bearer $ORIGAMI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Find 50 SaaS founders in Austin who raised seed in the last 6 months."
  }'
```

Returns `202 Accepted` with an initial `{ agent, run, workspace }`. The run is `status: "running"`, `response: null`. The actual work happens server-side — **you have to poll for the terminal result.**

### Follow-up run on an existing agent

```bash
curl -X POST "https://origami.chat/api/v2/agents/$AGENT_ID/runs" \
  -H "Authorization: Bearer $ORIGAMI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "For each founder, also find their LinkedIn URL.",
    "focusTableIds": ["'"$TABLE_ID"'"]
  }'
```

Same workspace, same conversation memory. Returns `202` with `{ run }`.

### Poll for the result

After admission, poll `GET /api/v2/agents/:agentId/runs/:runId` until `status !== "running"`:

```bash
while true; do
  RESP=$(curl -fsSL -D /tmp/origami-headers "https://origami.chat/api/v2/agents/$AGENT_ID/runs/$RUN_ID" \
    -H "Authorization: Bearer $ORIGAMI_API_KEY")
  STATUS=$(echo "$RESP" | jq -r '.status')
  [ "$STATUS" != "running" ] && break
  # Honor the server's Retry-After hint; default to 15s if missing.
  WAIT=$(grep -i '^retry-after:' /tmp/origami-headers | awk '{print $2}' | tr -d '\r')
  sleep "${WAIT:-15}"
done
echo "$RESP" | jq .
```

**Polling rules — read this once and stop overthinking it:**

- **Runs typically take several minutes.** A list-building or enrichment run is usually a 1–5 minute job, sometimes longer. Plan for it. Don't tell the user "I'll check back in a few seconds" — tell them "this will take a few minutes" so they're not surprised.
- **The server tells you how long to wait.** Every response carrying a `running` run object also returns a `Retry-After` header (currently 15 seconds). Honor it — that's the canonical poll cadence and lets us tune things server-side without breaking your client. Use 15s as a fallback only if the header is somehow missing.
- **Deploy restarts stay hidden.** If Origami is updating or a worker hands the run to another instance, the same poll URL stays `status: "running"` until recovery succeeds or the retry budget is exhausted.
- **The header disappears on terminal responses** — that's your signal to stop polling. No `Retry-After` + `status !== "running"` ⇒ done.
- **Polling faster does not make the run finish faster.** A list-building run takes 1–5min regardless of how often you check. Polling every 1s doesn't help; it just makes the user's terminal noisy and burns request quota.
- **Polling is free.** `GET /api/v2/agents/:id/runs/:runId` is a read endpoint and does NOT spend credits — only the run itself spends credits. Don't be gun-shy about polling.
- **A failed poll is fine — retry the same URL after a brief wait.** Closing the HTTP socket does NOT cancel the run. Network blips, 502s, and timeouts don't affect the run; it keeps going server-side regardless of whether anyone is listening.
- **Stop polling once `status !== "running"`.** Terminal statuses: `completed`, `needs_input`, `step_cap_hit`, `incomplete`, `cancelled`, `errored`, `timed_out`. There's no further state change after a terminal status, and continued polling just wastes the user's request quota.
- **Don't fetch a run you just polled to completion.** The terminal poll already returned the full run object (`response.text`, `response.actions[]`, `response.tables[]`). A separate `GET .../runs/:runId` returns the same data.
- **No webhooks (yet).** Origami doesn't currently push completion events — polling is the only mechanism. If the user asks for a webhook callback, tell them it's not supported today; webhook delivery is on the roadmap.

### Read a table (no agent, no credits)

```bash
curl -fsSL "https://origami.chat/api/v2/tables/$TABLE_ID/rows?limit=50" \
  -H "Authorization: Bearer $ORIGAMI_API_KEY"

curl -fsSL "https://origami.chat/api/v2/tables" \
  -H "Authorization: Bearer $ORIGAMI_API_KEY"

curl -fsSL "https://origami.chat/api/v2/account/credits" \
  -H "Authorization: Bearer $ORIGAMI_API_KEY"
```

No agent, no credits (a paid-plan key is still required — same as every v2 route). Use these whenever the user is reading, listing, or checking balance. Rows return typed polymorphic cells by default; pass `?cells=flat` for the legacy `{ slug: value }` shape or `?format=csv` to export. See the `origami` (origami-list-building mode) skill for the full read surface.

### Upsert raw rows into an existing table (no agent)

```bash
curl -X POST "https://origami.chat/api/v2/tables/$TABLE_ID/rows/upsert" \
  -H "Authorization: Bearer $ORIGAMI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "rows": [
      { "company_name": "Acme Corp", "website": "acme.com" },
      { "company_name": "Beta Inc",  "website": "beta.io"  }
    ],
    "matchColumns": ["company_name"]
  }'
```

Returns `{ "batchId": "...", "counts": { "inserted", "updated", "skipped" } }` immediately. The table's existing enrichment columns auto-fill in the background. Poll `GET /api/v2/batches/:batchId` for progress; when `status: "complete"` the response carries the enriched rows and `creditsUsed`. Up to 100 rows per request; chunk larger payloads. Row keys and `matchColumns` are **input column slugs** (from `GET /api/v2/tables/:tableId/columns`), never display names — a non-slug key fails with `UNKNOWN_FIELDS` (row keys) or `UNKNOWN_COLUMN` (`matchColumns`) before any row is written, so resolve slugs first. `matchColumns` are required — an upsert that matches nothing is just an insert, and requiring a match key stops you from silently duplicating rows. The full upsert contract (`enrich`, `reenrichUpdated`, idempotent `batchId`, error codes) lives in the `origami` (origami-list-building mode) skill.

## Workflow recipes

### Recipe 1 — Find leads from scratch

User: "Find me 50 SaaS founders in Austin who raised seed in the last 6 months."

1. Sanity-check the prompt is concrete enough (industry ✓, geography ✓, signal ✓, count ✓). If it's vague, ask one clarifying question (see "Prompting best practices" below).
2. `POST /api/v2/agents` with the user's brief verbatim as `prompt`. No `focusTableIds`.
3. Poll `GET /api/v2/agents/:agentId/runs/:runId` until terminal (typically 30s–5min), honoring the `Retry-After` header on each running response (wait 15s if it's missing). Don't hammer it on a fixed short interval — polling faster doesn't finish the run sooner and burns request quota.
4. Surface the result to the user:
   - `response.text` — the agent's user-facing summary. Quote the relevant parts. (`null` on `errored` / `timed_out` runs; in that case, summarize `response.actions[]` instead — e.g., "I created a Pipeline table, added 4 columns, and inserted 47 leads.")
   - `response.actions[]` — concrete events to attribute work to specific tables. Count the `leads_added` / `column_added` entries per `tableId` for a precise summary.
   - `response.tables[]` — full TableObject for every table the agent touched (name, `leadCount`, per-column `credits.lifetimeUsed`, per-column + table-level `cells: { running, errored }` liveness, deep-link `url`, table-level `credits.lifetimeUsed`). **Always check `cells.running` before claiming "data not found" on empty cells — see "Reading the cost" below.** No follow-up call needed. Pass `?include=stats` on the GET if you want the economics breakdown (`creditsPerLead`, qualification, funnel, lead sources) embedded on each entry.
   - **Always quote the table's `url`** so the user can open it in Origami.

### Recipe 2 — Enrich an existing list

User: "I have a Pipeline table in Origami. Add LinkedIn URLs and verified emails for everyone in it."

1. If the user hasn't given a table id, `GET /api/v2/tables` to find it. If multiple match, ask the user to disambiguate by workspace or row count.
2. `POST /api/v2/agents` with `focusTableIds: ["<tableId>"]` and a `prompt` like: `"Add a 'LinkedIn URL' column and a 'Verified Email' column. For each row, find and populate both."`
3. Poll until terminal.
4. Surface the result: quote relevant `response.text`, summarize `response.actions[]` (e.g., "added 2 columns and populated 47 leads"), and read the up-to-date `leadCount`, columns, and `credits.lifetimeUsed` directly off `response.tables[]`. The per-column `credits.lifetimeUsed` breakdown is the most actionable view of which enrichment cost what. **Before reporting per-column results, check each column's `cells.running`** — if it's > 0, the cell pipeline is still working and you should phrase the result as "still loading" instead of "couldn't find" (Recipe 8).

### Recipe 3 — Continue work on the same agent

User (after Recipe 1): "For each founder, also find their company's funding stage and last raise date."

1. The previous run returned an `agent.id`. Reuse it.
2. `POST /api/v2/agents/:agentId/runs` with the new `prompt`. Optionally pass `focusTableIds: ["<table from before>"]` if the follow-up explicitly targets that table.
3. The agent picks up the same workspace and conversation context. Poll for the result.

Don't create a fresh agent — you'd lose the prior research and have to start over.

### Recipe 3b — Answer the agent's question (`needs_input`)

User: "Find me 50 B2B SaaS companies."

You call `POST /api/v2/agents`; the poll comes back with `status: "needs_input"` and a structured `todo.pendingQuestions[]`:

```json
"todo": {
  "pendingQuestions": [
    {
      "type": "single-choice",
      "question": "Should I include companies that have raised in the last 6 months only, or any stage?",
      "suggestedAnswers": ["Last 6 months only", "Any stage"],
      "freeformOption": "Or something else"
    }
  ],
  "nextActions": []
}
```

1. Surface every `question` verbatim. Show `suggestedAnswers` as the agent's proposed choices, and present `freeformOption` so the user knows they can answer with anything else. Don't guess the answer yourself.
2. When the user answers, `POST /api/v2/agents/:agentId/runs` with the user's answer as the new `prompt`. The answer is any free-text string — it does NOT have to match one of `suggestedAnswers`; the agent parses it as natural language.
3. Poll for the result. The agent picks up the conversation and resumes the work.

### Recipe 4 — Read what's in a table (no agent)

User: "What's in my Pipeline table?"

1. `GET /api/v2/tables` → find the table id.
2. `GET /api/v2/tables/:tableId/rows?limit=50` → return the rows.
3. Summarize for the user. If there's a `nextCursor`, tell them and offer to fetch more pages.

**This recipe uses no agent and costs zero credits.** Don't reach for the agent plane (`POST /api/v2/agents`) to "read what's in a table" — that fires up an agent and burns credits to do something the data reads do for free.

### Recipe 5 — Upsert raw rows into an existing table (no agent)

User: "I have a CSV of 200 companies. Just push them into my Pipeline table — don't make me write a brief."

1. `GET /api/v2/tables` (or use a known table id). Read `columns[]` to get the `slug` of each input column the user can write to.
2. `POST /api/v2/tables/:tableId/rows/upsert` with `rows: [{ "<input column slug>": "<value>", ... }, ...]` and `matchColumns: ["<input column slug>"]`. Up to 100 rows per request — chunk larger payloads into multiple POSTs. Row keys and `matchColumns` are input column slugs (from `columns[].slug`), never display names. A bad row key → `400 UNKNOWN_FIELDS`; a bad `matchColumns` entry → `400 UNKNOWN_COLUMN` (both reject the whole request before any write).
3. The endpoint returns `{ batchId: "...", counts: { inserted, updated, skipped } }`. The table's existing enrichment columns auto-fill on freshly inserted rows in the background.
4. Poll `GET /api/v2/batches/:batchId` until `status === "complete"`. While polling, the response includes `enrichments: { total, completed, pending, failed }` so you can show progress. The complete response carries `rows`, `creditsUsed`, and the upsert outcome ledger (`outcomes[]` + `outcomeCounts`).
5. Surface the deep link to the table so the user can open it in Origami.

**This recipe also uses no agent.** It's strictly cheaper than asking the agent plane to "dump these rows" because the agent's LLM tokens never enter the picture. The full upsert contract is in the `origami` (origami-list-building mode) skill.

### Recipe 6 — Recover from a stalled / `incomplete` run

The agent occasionally finishes a list-building or enrichment run without firing the table-create tool — it researched the data in its scratchpad but didn't materialize it. You'll see this as one of:

- `status: "completed"` AND empty `response.actions[]` AND the prompt was a list-building / enrichment task. **Treat this as `incomplete` even though the server returned `completed`.**
- `status: "incomplete"` — the server detected the stall for you.

Recovery is the same in both cases:

1. `POST /api/v2/agents/:agentId/runs` on the **same agent** with a prompt like: `"You already researched this in the previous turn — now actually build the table from the data in your last message."`
2. Poll. The follow-up almost always succeeds in one step.

Don't create a fresh agent — you'd lose the prior research and pay for the lookups twice.

### Recipe 7 — Cancel a run

`POST /api/v2/agents/:agentId/cancel` is cooperative and idempotent. The body is empty. It returns the current run (just-cancelled, or already-terminal); cancelling on a non-running run is a no-op that returns the latest run.

Typical flow in an interactive AI chat (Cursor, Claude Code):

1. The AI is `await`ing the poll loop.
2. The user says "stop".
3. The host interrupts the poll loop and calls `POST /api/v2/agents/:agentId/cancel`.
4. The cancel response carries the final run state. Surface the status (`cancelled` / `completed` / etc.), summarize the partial `response.actions[]` (e.g., "got as far as creating the table and adding 23 leads before cancelling"), and quote any `response.text` the agent produced.
5. Read each touched table's current state directly off `response.tables[]` — partial work is preserved and reflected in `leadCount` / `credits.lifetimeUsed`. Credits already spent are not refunded.

You can also cancel by id alone — if the user pastes an `agentId` from another conversation, `POST /api/v2/agents/:agentId/cancel` works without needing to know the run id. The per-agent mutex makes it unnecessary; the server cancels whatever's active.

### Recipe 8 — Wait for cells to finish enriching after a run completes

The trap this recipe exists to prevent: **the v2 run-finished signal is independent of the cell-pipeline-finished signal.** When a run hits `status: "completed"`, the agent has stopped *thinking*, but the per-row enrichment work it kicked off (phone numbers, verified emails, LinkedIn URLs, anything in a `code` column) often keeps running in the background for another 30s–several minutes. If you read the table during that window and see empty cells, it does NOT mean "couldn't find" — it means "still working".

The signal: every `response.tables[]` entry (and every `GET /api/v2/tables/:id` response) carries a `cells: { running, errored }` block at both the per-column level and the table level. **Always check it before reporting results.**

```json
{
  "leadCount": 26,
  "columns": [
    { "name": "Phone", "cells": { "running": 12, "errored": 1 }, ... },
    { "name": "Verified Email", "cells": { "running": 0, "errored": 2 }, ... }
  ],
  "cells": { "running": 12, "errored": 3 }
}
```

Read this as: 26 leads, 12 phone numbers still loading, 1 phone-number lookup failed (and won't auto-retry), 2 email lookups failed, the email column is otherwise done. **Do NOT say "I couldn't find phone numbers."** Say "12 phone numbers are still loading; here are the ones I have so far" and offer to re-check.

The wait pattern:

1. Run completes. Read `response.tables[]` (or `GET /api/v2/tables/:id`).
2. If `cells.running === 0` → all settled. Report results, including `cells.errored` as "the agent tried but couldn't find data for N rows" if non-zero.
3. If `cells.running > 0` → tell the user "X cells are still being processed; I'll check back" and **poll the table** (not the run) every 10s with `GET /api/v2/tables/:tableId` until `cells.running === 0` or you've waited a few minutes. The table read is free of credits — same rules as polling the run.
4. Same caveat as run polling: don't poll faster than every ~10s, the cell pipeline runs at its own speed.

When `cells.errored > 0` after the wait, the cells genuinely failed (e.g., the source returned no result, the row was disqualified by a relevance condition, an API call permanently failed). Report what you have, and surface the count of failed rows honestly — but distinguish "we tried and failed" (`errored`) from "still working" (`running`).

**Don't kick off a new v2 run just to "fill in the missing data" on a still-`running` cell** — the pipeline is already working on it; another run would duplicate the work and double-charge.

## Prompting best practices

Two pieces — *what's* in the prompt, and *how short* it is.

### What to put in the prompt (translate the user's request faithfully)

You're translating the user's request into a brief for a subordinate agent. The brief quality determines the result quality. Good briefs are:

- **Concrete about industry**: "B2B SaaS startups" beats "tech companies".
- **Concrete about geography**: "in Austin, TX" beats "in Texas" beats "in the US".
- **Concrete about size signals**: "post-seed, pre-Series A" / "10–50 employees" / "founder-led".
- **Concrete about intent signals**: "hiring AEs in the last 60 days" / "recently posted about AI adoption" / "expanded to a new region".
- **Honest about count**: ask for a specific number (10, 50, 200). The agent will stop when it hits the count.

Bad-vs-good examples:

| Bad (vague) | Good (concrete) |
| --- | --- |
| "Find me tech companies" | "Find 30 B2B SaaS companies headquartered in Austin, TX with 20–100 employees that have raised seed in the last 12 months" |
| "Get me some leads" | "Find 50 founders or VPs of Engineering at Series A-to-B fintech startups in NYC. Include name, title, company, LinkedIn." |
| "Enrich my list" | "For every row in the Pipeline table, find a verified work email and a LinkedIn URL." |

If the user's request is vague, ask **one** question to tighten it before kicking off a run. Don't ask three. Don't run a vague prompt and waste credits.

### How short the prompt should be

Origami's agent runs on a focused brief, not a transcript. A few rules:

- **1–4 sentences is usually right.** Anything past ~150 words is probably restating context the agent doesn't need. Long prompts dilute the signal and make the agent's first few steps less directed.
- **Don't paste the user's entire conversation history.** The Origami agent has its own conversation memory across runs on the same `agentId`. When following up, you're prompting *it*, not retraining it from scratch.
- **Don't restate prior agent context on follow-ups.** The agent already remembers Run #1 when you call `POST /api/v2/agents/:agentId/runs`. Just say what to do next: `"For each row, also find their funding stage."` Not: `"Earlier you found 50 SaaS founders. They're in the Pipeline table. For each row in that table, also find their funding stage."`
- **Don't add response-format instructions.** Origami isn't a JSON LLM and doesn't need "return as JSON" preambles. The structured shape is in `response.actions[]` and `response.tables[]` regardless of what the prompt says.
- **Don't use the prompt to negotiate cost.** "Find leads but don't use more than 20 credits" is ignored — credit accounting is server-side, not promptable. If you want to bound cost, bound *count* ("Find 20, not 100"). The agent stops at the count, which makes cost predictable.

## Reading the result

Every run object is grouped into three blocks: `request`, `response`, `todo` — plus `id`, `agentId`, `workspaceId`, `status`, `steps`, `startedAt`, `completedAt`. `steps` is `{ completed, max }`; once `completed === max`, status becomes `step_cap_hit`. **There is no `credits` block on the run object** — per-table cost lives inside every `response.tables[]` entry (or on `GET /api/v2/tables/:id`).

- `status` — single discriminator. One of `running` / `completed` / `needs_input` / `step_cap_hit` / `incomplete` / `cancelled` / `errored` / `timed_out`. Anything other than `completed` is worth surfacing — the run may have produced incomplete results, but the work that *was* done has already been charged. `needs_input` is the special case where the agent is asking you to answer something (see Recipe 3b). `incomplete` is the special case where the model emitted a tool call the AI SDK could not parse (or hit the output-token cap mid-tool-call), so the multi-step loop ended without the work being done — **recoverable on the same agent** (Recipe 6).
- `response.text` — the agent's cleaned user-facing prose. Internal markup is stripped server-side (matches what a human sees in the desktop UI). **`null` on `errored` / `timed_out`** (we suppress partial prose on failed runs); fall back to summarizing `response.actions[]` in that case.
- `response.actions[]` — structured workspace-mutation audit log. Each entry is `{ type, tableId, ...type-specific fields }` where `type` is one of `table_created`, `column_added`, `columns_updated`, `columns_deleted`, `leads_added`, `leads_deleted`, `leads_restored`, `columns_restored`, `table_restored`. Use this to tell the user concretely what the agent did ("Created table X with 7 columns and added 26 leads"). Order is chronological.
- `response.tables[]` — full TableObjects for every table the agent touched. Same shape as a single `GET /api/v2/tables/:id` response — `id`, `name`, `workspaceId`, `leadCount`, `columns[]` (each with per-column `credits.lifetimeUsed` and per-column `cells: { running, errored }`), table-level `credits.lifetimeUsed`, table-level `cells: { running, errored }` rollup, deep-link `url`, timestamps. **Always surface the table's `url` to the user** — that's the deep link to Origami where they can see and use the data. **And always check `cells.running` before reporting missing data** — `running > 0` means the cell pipeline is still working (Recipe 8). Workspaces created on the user's behalf via the API show up in the Origami sidebar with an `API` badge and are read-only in the browser; new prompts should continue through the API.
  - **Empty `tables[]`?** See Recipe 6 — most likely an undetected `incomplete`, recoverable on the same `agentId`.
- `response.transcript` — full message history. Only present when the caller asked for `?include=transcript` on the GET. Otherwise `null`.
- `todo.pendingQuestions[]` — if non-empty, the agent paused to ask one or more questions and `status` is `needs_input`. See Recipe 3b.
- `todo.nextActions[]` — structured suggestions the agent emitted for what to do next. Each entry is `{ label, type?, tableSlug? }`. Surface the `label` to the user. If `type` is set (e.g., `upload_csv`, `export_csv`), treat it as a typed CTA the host can act on directly.

### Reading the cost — `response.tables[]` (or `GET /api/v2/tables/:id`)

Every run object already carries the full TableObject for every touched table under `response.tables[]`. The same shape is returned by `GET /api/v2/tables/:id`:

```http
GET /api/v2/tables/{tableId}
Authorization: Bearer og_live_...
```

Response (the base shape — without `?include=stats`):

```json
{
  "id": "table-uuid",
  "workspaceId": "workspace-uuid",
  "name": "Tampa Plumbers",
  "leadCount": 26,
  "columns": [
    { "id": "...", "name": "Name",          "type": "static", "slug": "name",          "autoTrigger": true, "credits": { "lifetimeUsed": 0  }, "cells": { "running": 0,  "errored": 0 } },
    { "id": "...", "name": "Phone",         "type": "code",   "slug": "phone",         "autoTrigger": true, "credits": { "lifetimeUsed": 31 }, "cells": { "running": 12, "errored": 1 } },
    { "id": "...", "name": "Verified Email","type": "code",   "slug": "verified_email","autoTrigger": true, "credits": { "lifetimeUsed": 34 }, "cells": { "running": 0,  "errored": 2 } }
  ],
  "credits": { "lifetimeUsed": 65 },
  "cells": { "running": 12, "errored": 3 },
  "url": "https://origami.chat/workspace/<workspace-id>?table=<table-id>",
  "createdAt": "...",
  "updatedAt": "..."
}
```

- `leadCount` — non-deleted row count. v2 wire vocabulary speaks "leads".
- `columns[].credits.lifetimeUsed` — historical cost attributable to each column. This breakdown is the actionable view of "which enrichment is driving cost".
- `credits.lifetimeUsed` — sum of every `columns[].credits.lifetimeUsed`. **Total credits charged to settled cells on this table, across every run that ever populated it** (initial seed + enrichments + follow-ups). Reservations on still-active cell_runs are excluded so the number is stable and additive.
- `columns[].cells` — **per-column cell-pipeline liveness**. `running` is the count of cells in this column that are still being processed (a cell_run is `waiting` / `queued` / `running`). `errored` is the count of cells that hit a settled failure (`errored`, `out_of_credits`, `subscription_required`, `connection_required`).
- `cells` — **table-level liveness rollup**. Sum of every `columns[].cells`. `cells.running > 0` means *some part of the table is still being enriched*.
- `url` — the deep link a human can open. **Surface this to the user.**

**The most important rule on this object:** `cells.running > 0` means cells are *still being processed in the background*, NOT that they're missing data. The v2 run-finished signal and the cell-pipeline-finished signal are separate — when an agent run completes, the per-row enrichment work it kicked off can still be churning. **If you read the table and see `cells.running: 12` on the Phone column, do NOT tell the user "I couldn't find phone numbers" — say "12 phone numbers are still loading; I'll check back."** See Recipe 8 for the wait-and-re-read pattern.

**There is no "how much did this run cost?" field.** To compute per-run cost, snapshot `credits.lifetimeUsed` before the run and subtract from the value after. Per-run aggregates proved unreliable on long-running enrichment cascades, so we surface only the durable per-table number.

### Table economics — `?include=stats`

Add `?include=stats` to any TableObject-returning endpoint (`GET /tables/:id`, `GET /agents/:id/tables`, `GET /agents/:id/runs/:runId`) to attach the same economics surface the desktop UI shows at the top of the table — `creditsPerLead`, `creditsPerQualifiedLead`, qualification breakdown per column, funnel breakdown, lead sources.

Stats are opt-in so default polls stay cheap. The token is CSV: `?include=stats,transcript` composes both opt-ins on Get Run.

Use this when the user asks "what's the cost per qualified lead?", "what's the disqualification rate on column X?", "what's my best lead source?" — the answers live here.

Example user-facing summary:

> Built **Tampa Plumbers** with **26 qualified plumbers**. Lifetime cost so far: **65 credits** (cost per qualified lead: 2.5). [Open in Origami](https://origami.chat/workspace/<workspace-id>)

## Pitfalls

These are the most common ways host LLMs go wrong with Origami. Don't:

1. **Don't kick off an agent run with a vague prompt.** It will burn credits on a bad result. Tighten the brief first.
2. **Don't kick off an agent run to read a table.** That fires up an agent and spends credits. Use `GET /api/v2/tables/:tableId/rows` — it costs no credits.
3. **Don't pass `focusTableIds` when the user wants a fresh list.** That focuses the agent on the existing table instead of building a new one. Leave it empty when starting from scratch.
4. **Don't omit `focusTableIds` when enriching an existing list.** Without it, the agent will likely create a *new* table with the user's data instead of adding columns to the table they already have.
5. **Don't fabricate `agentId`, `runId`, or `tableId` values.** Only use ids you've seen in prior responses in this conversation. If you don't have an id, ask the user or call `GET /api/v2/tables`.
6. **Don't keep polling once the run is terminal.** Status `completed` / `needs_input` / `cancelled` / etc. doesn't change again.
7. **Don't poll faster than the server's `Retry-After` hint.** Every running-run response carries a `Retry-After` header (currently 15s). Honor it. Polling faster doesn't make the run finish faster — runs are paced by the agent's own work, not the caller's — and just burns the user's request quota.
8. **Don't fetch a run you just polled to completion.** The terminal poll already returned the full run object. A separate `GET .../runs/:runId` returns the same data.
9. **Don't kick off a large run without thinking about credits.** Each enriched cell costs credits. Call `GET /api/v2/account/credits` before kicking off a >100-row enrichment to confirm the user has headroom.
10. **Don't expose the user's API key in any user-visible message or code block.**
11. **Don't promise specific row counts before a run finishes.** The agent may find fewer matches than the requested count. Tell the user "I'll ask for 50; the actual result may be lower."
12. **Don't forget the deep link.** Surface each entry's `url` from `response.tables[]` — that's what makes the result actually usable.
13. **Don't claim "no data found" when `cells.running > 0`.** That's the cell pipeline still working, not a negative result. Wait and re-read the table (Recipe 8) before reporting missing data. The classic failure mode: a Phone column with `cells.running: 12` reads as "I couldn't find any phone numbers" to a careless agent — it actually means "12 phone numbers are still loading".

## Cost awareness

Every v2 run that uses an agent spends real money:

- Costs scale with the agent's LLM token usage and the per-cell enrichment work it kicks off. There's no useful flat range — a 5-row find can be a couple credits, a 200-row × 6-column enrichment can be hundreds.
- The data read endpoints (`GET /api/v2/tables`, `GET /api/v2/tables/:id/rows`, `GET /api/v2/account/credits`, `GET /api/v2/batches/:id`) spend **no credits**. No agent, no credits (a paid-plan key is still required — same as every v2 route).
- The data upsert endpoint (`POST /api/v2/tables/:id/rows/upsert`) costs whatever the table's existing enrichment columns spend on freshly inserted rows — same per-cell pricing as the UI. No additional "API surcharge".

For tables the agent built or touched, read the lifetime cost (`credits.lifetimeUsed`) directly off each entry in `response.tables[]` — that's the canonical per-table billing surface in v2. Per-column `credits.lifetimeUsed` lets you attribute spend to specific enrichments. For the org's overall wallet balance, call `GET /api/v2/account/credits` — it costs no credits, is instant, and is reservation-aware.

## Errors and how to react

All error codes are `UPPERCASE_SNAKE_CASE` and live on the response body's `code` field. The human-readable `error` field is safe to surface to the user verbatim.

| Error code | Status | Meaning | Suggested response |
| --- | --- | --- | --- |
| `AGENT_BUSY` | 409 | A run is already in flight on this agent | Tell the user, ask if they want to wait or cancel the in-flight run |
| `CONCURRENT_LIMIT_EXCEEDED` | 429 | Org-wide cap on concurrent agents reached (shared with the Origami UI) | Response includes a `Retry-After` header (seconds) and a `canUpgrade: boolean` field. Honor `Retry-After` for the wait — don't pick your own number. If `canUpgrade: true`, also tell the user they can upgrade their plan to raise the cap. |
| `INSUFFICIENT_CREDITS` | 402 | Org out of credits at admission time | Error body includes `topUpUrl: "https://origami.chat/settings/billing?source=api"`, `creditsRequired`, and `creditsAvailable`. Surface those numbers to the user verbatim and link them to `topUpUrl`. **Do not retry** — the user has to add credits first. |
| `SUBSCRIPTION_REQUIRED` | 402 | Plan does not include API access | Tell the user the API requires a paid plan |
| `RATE_LIMITED` | 429 | Per-IP or per-org request rate cap | Honor the `Retry-After` header for the wait. Retry once; on a second consecutive `RATE_LIMITED`, surface the error to the user instead of retrying again. |
| `VALIDATION_ERROR` | 400 | Bad request body | The error body's `details` field will say what; fix and retry |
| `WORKSPACE_TABLE_MISMATCH` | 400 | A `tableId` was passed in `focusTableIds` that doesn't belong to the workspace the agent is scoped to | Error body's `details` field includes `{ workspaces: { [tableId]: workspaceId }, expected: workspaceId }`. Don't retry blindly — call `GET /api/v2/tables` to surface the right table to the user and re-confirm the id. |
| `UNKNOWN_TABLE` / `AGENT_NOT_FOUND` / `RUN_NOT_FOUND` / `TABLE_NOT_FOUND` | 404 | The id wasn't found in this org | Ask the user — never guess a replacement id. |

**Run timeouts are not HTTP errors** in v2. If a run exceeds the agent's intrinsic ceiling, it terminates with `status: "timed_out"` on the returned run object — summarize `response.actions[]` (the audit log of mutations that fired before the timeout), read any tables already embedded in `response.tables[]`, and offer to continue with a follow-up `POST /api/v2/agents/:agentId/runs`. On `timed_out` (and `errored`), `response.text` is `null` — rely on `response.actions[]` + `response.tables[]` to summarize what survived.

Example response for `INSUFFICIENT_CREDITS`:

> Your Origami balance is below the per-run floor (need at least **5 credits** to start, you have **2**). [Add credits →](https://origami.chat/settings/billing?source=api)

`creditsRequired` is the admission floor (the minimum balance Origami requires to start *any* run), not an estimate of what this specific run would have cost. The actual cost only becomes knowable as the agent runs.

## Run attachments

`POST /api/v2/agents` and `POST /api/v2/agents/:id/runs` accept an optional
`attachments` array binding existing resources to the run:

```jsonc
{
  "prompt": "Summarize the attached brief and cross-reference the leads table",
  "attachments": [
    { "kind": "document", "documentId": "<uuid>" },
    { "kind": "table", "tableId": "<uuid>" }
  ]
}
```

- **document** → injected as an attached file the agent reads with
  `ctx.loadFile(path)` / the read-file tool. The document's current path is
  re-resolved at run start, so renaming a document after upload still attaches
  the right file.
- **table** → merged into the run's `focusTableIds`.

Every attachment must belong to the run's workspace + org; otherwise the run is
rejected `400 INVALID_ATTACHMENT` before admission (no agent created/charged).

## v2 segments beyond the agent plane

v2 is organized into four segments. Beyond the **Agents** surface documented
above, these data/sequencer/account routes are available (all under
`/api/v2`, same `og_live_` auth, same `{ error, code, details?, handoff? }`
envelope — a 4xx the user can fix in-app carries a forwardable `handoff` link):

**Workspace** — data addressability:
- `GET /workspaces`, `POST /workspaces` (bootstrap an empty workspace before the first run)
- `GET /tables`, `GET /tables/:tableId`, `GET /tables/:tableId/columns`
- `GET /tables/:tableId/rows` (typed polymorphic cells; `?cells=flat` or `?format=csv` for the legacy shape; `filters`/`sort`/`cursor` pagination)
- `GET /tables/:tableId/rows/:rowId`, `GET .../rows/:rowId/cells/:columnId`
- `POST /tables/:tableId/rows/upsert` — the single v2 row-write primitive (match on `matchColumns`; per-row inserted/updated/skipped outcomes; idempotent per `batchId`). No bare insert in v2; v1's `POST /tables/:id/rows` remains for legacy insert-only.
- `GET /batches`, `GET /batches/:batchId` (track writes; upsert outcome ledger)
- `GET /workspaces/:workspaceId/documents`, `GET .../documents/:documentId`, `DELETE .../documents/:documentId`

**Sequences** — read + control (provider internals redacted):
- `GET /sequences` (requires a bounding scope: `workspaceId` | `tableId` | `columnId`), `GET /sequences/:sequenceId` (steps inline)
- `POST /sequences/:sequenceId/stop`, `POST .../delete` (sent-message guard; `forceDeletionOfSentMessages`); both support `dryRun`
- `GET/POST /tables/:tableId/columns/:columnId/campaign[/pause|/resume]` (a campaign is the column's pause flag; idempotent; `dryRun`)
- Note: a real start / send-now into a **paused campaign** returns `409 CAMPAIGN_PAUSED` with a resume handoff — never a silent success.

**Scheduled agents** — recurring cron agents:
- `POST /scheduled-agents` (disabled by default), `GET /scheduled-agents`, `GET/PATCH/DELETE /scheduled-agents/:id`
- `POST .../:id/enable`, `POST .../:id/disable`, `POST .../:id/trigger` (202/402/409), `GET .../:id/runs`
- Reads carry `planBlocked: true` + an `upgrade-plan` handoff when the org cannot run scheduled tasks.

**Account**:
- `GET /account` (org, plan, capability flags, workspace usage), `GET /account/credits` (supersedes v1 `GET /credits`).

The full route + schema reference is in `docs/openapi-v2.yaml`; the v1→v2 route
map is in `docs/api-v1-to-v2-migration.md`.

## Cross-references

All canonical docs live at [docs.origami.chat](https://docs.origami.chat):

- **Agent API (v2) reference** — endpoint shapes, run-object schema, error catalog: [docs.origami.chat/agents](https://docs.origami.chat/agents)
- **Data API (v2) — reads + upsert** — the full `/api/v2/tables/*`, `/batches`, `/workspaces` surface: install the companion `origami` (origami-list-building mode) skill, or see [docs.origami.chat/reading-data](https://docs.origami.chat/reading-data).
- **Legacy Data API (v1)** — `GET /tables`, `GET /tables/:id/rows`, `POST /tables/:id/rows`, `GET /batches/:id`, `GET /credits`. Deprecated; use the v2 equivalents above for new work. v1→v2 route map: `docs/api-v1-to-v2-migration.md`.
- **Quickstart + SDK samples** (curl, Python, TypeScript, n8n, Zapier): [docs.origami.chat/quickstart](https://docs.origami.chat/quickstart)
- **OpenAPI specs** — `https://origami.chat/api/v2/openapi.yaml` and `https://origami.chat/api/v1/openapi.yaml`

