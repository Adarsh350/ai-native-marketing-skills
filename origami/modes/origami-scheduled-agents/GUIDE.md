---
name: origami-scheduled-agents
description: Create and manage recurring (cron) Origami agents via the v2 API - create/list/get/edit, enable/disable, trigger a run now, read run history, and delete. Triggers - "run this agent every week", "schedule a recurring enrichment", "set up a cron agent", "trigger my scheduled agent", "show scheduled-agent run history".
---

# Origami Scheduled Agents API (v2)

Recurring agents backed by cron, under `/api/v2/scheduled-agents`. Auth: `Authorization: Bearer og_live_...`.
Named **scheduled-agents** (not `scheduled-plays`, which is the unrelated AI-suggestions feature).

New agents default to **disabled** (a draft) — recurring credit-spending automation never starts itself.
Plan gating happens at dispatch/trigger; reads surface `planBlocked: true` + an `upgrade-plan` handoff when
the org can't currently run scheduled tasks.

## Create

```bash
curl -X POST https://origami.chat/api/v2/scheduled-agents \
  -H "Authorization: Bearer $ORIGAMI_API_KEY" -H 'content-type: application/json' \
  -d '{"workspaceId":"<uuid>","name":"Weekly founders","prompt":"Find 20 new seed founders in Austin","cron":"0 9 * * 1"}'
# → 201 { id, slug, enabled:false, cron, nextRunAt, planBlocked, url }
```

Cron is validated server-side: invalid → `400 INVALID_CRON`; below the minimum interval → `400 CRON_TOO_FREQUENT`.
Slug is derived from `name` (collisions resolve deterministically: `my-agent`, `my-agent-2`, …).

## List / get / edit

```bash
curl ".../scheduled-agents?workspaceId=<uuid>&enabled=true" -H "Authorization: Bearer $ORIGAMI_API_KEY"
curl ".../scheduled-agents/$ID"                              -H "Authorization: Bearer $ORIGAMI_API_KEY"
curl -X PATCH ".../scheduled-agents/$ID" -H "Authorization: Bearer $ORIGAMI_API_KEY" -H 'content-type: application/json' \
  -d '{"prompt":"...","cron":"0 9 * * *"}'
```

## Enable / disable / trigger

```bash
curl -X POST ".../scheduled-agents/$ID/enable"  -H "Authorization: Bearer $ORIGAMI_API_KEY"
curl -X POST ".../scheduled-agents/$ID/disable" -H "Authorization: Bearer $ORIGAMI_API_KEY"

# Trigger a run now: 202 { runId } | 402 SUBSCRIPTION_REQUIRED (+upgrade-plan handoff) | 409 RUN_ALREADY_ACTIVE
curl -X POST ".../scheduled-agents/$ID/trigger" -H "Authorization: Bearer $ORIGAMI_API_KEY"
```

> Enabling an agent on a plan that can't run scheduled tasks succeeds but the cron won't claim it — the read's
> `planBlocked: true` + `upgrade-plan` handoff is how you detect that without a manual trigger.

## Run history & delete

```bash
curl ".../scheduled-agents/$ID/runs" -H "Authorization: Bearer $ORIGAMI_API_KEY"
# → { runs: [{ id, status, triggerType, startedAt, endedAt, microcreditsCharged, error, handoff? }] }
#   failed runs carry a workspace-chat handoff for in-app investigation.
curl -X DELETE ".../scheduled-agents/$ID" -H "Authorization: Bearer $ORIGAMI_API_KEY"
```

## See also
- `origami` (origami-api mode) — one-off agent runs. Full schemas: `docs/openapi-v2.yaml`.

