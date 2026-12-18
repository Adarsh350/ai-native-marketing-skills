---
name: origami
argument-hint: "[mode] ..."
description: Origami (origami.chat) cold-outreach lead gen - API, list building, ops/health, scheduled agents, sequencer, webhooks. ALWAYS load for any Origami work. Modes - api ("find me leads", build/enrich a list, agent runs); list-building (read/upsert rows, upload CSV, batch status, export a table); ops (campaign status, pause/resume, draft QA, credits, health check, cold email batches); scheduled-agents (cron agent, recurring enrichment); sequencer (show/stop/delete sequences, pause campaign); webhooks (react to Origami events, receiver).
---
# Origami
Everything for Origami (cold-email / LinkedIn outreach and list building): the v2 API, direct data reads/writes, guardrailed ops, cron agents, the sequencer and webhooks. Six sources merged into one skill; each keeps its full guide.

## How to use
1. Pick the mode from the table (first matching row wins; combine modes when the ask spans them). Any Origami session that touches campaigns or credits starts with `origami-ops`.
2. Read `modes/<mode>/GUIDE.md` in full with the Read tool before acting — the router is an index, not the instructions. Paths inside a GUIDE.md (scripts/) are relative to `$HOME/.claude/skills/origami/modes/<mode>/`.
3. Apply the Local overrides below on top of whatever the guide says; they win on conflict.
4. If `$ARGUMENTS` starts with a mode name, that picks the mode; pass the rest to the guide as its arguments.
5. Wherever a guide says `<skill-base-dir>`, `${CLAUDE_SKILL_DIR}`, `{baseDir}` or a relative `.claude/skills/<x>/` path, use that mode's Base dir from the table.

## Modes
| Ask looks like | Mode | Read | Base dir |
|---|---|---|---|
| "find me leads", build/enrich a list from a prompt, look up companies, agent runs, export via an agent | origami-api | `modes/origami-api/GUIDE.md` | `~/.claude/skills/origami/modes/origami-api` |
| Direct data read/write: read rows/tables/columns/cells, upsert leads, upload a CSV, check batch status, workspace docs (not an agent prompt) | origami-list-building | `modes/origami-list-building/GUIDE.md` | `~/.claude/skills/origami/modes/origami-list-building` |
| Campaign status, pause/resume, draft QA, launching sends, list-building runs, credit spend, reply handling, health check (ALWAYS for campaign work) | origami-ops | `modes/origami-ops/GUIDE.md` | `~/.claude/skills/origami/modes/origami-ops` |
| Recurring/cron agents: create/list/edit, enable/disable, trigger now, run history, delete | origami-scheduled-agents | `modes/origami-scheduled-agents/GUIDE.md` | `~/.claude/skills/origami/modes/origami-scheduled-agents` |
| Inspect/control the sequencer: list sequences, read steps, stop/delete a sequence, pause/resume a campaign (sending and copy edits go via origami-api) | origami-sequencer | `modes/origami-sequencer/GUIDE.md` | `~/.claude/skills/origami/modes/origami-sequencer` |
| Webhook receiver for Origami events (Slack on reply, CRM sync, signature verification, idempotency) | origami-webhooks | `modes/origami-webhooks/GUIDE.md` | `~/.claude/skills/origami/modes/origami-webhooks` |

## Shared rules
- API auth is `Authorization: Bearer og_live_...`; the key lives in `C:/Users/JobSearch/.env`, never in files or git. No surprise costs: flag before any run that spends credits (ops guardrails apply).
- Reads that need no agent (tables/rows/batches) must not spawn an agent; use origami-list-building, not origami-api, for plain data I/O.

## Local overrides
Dated field updates (looot MCP enrichment source, CSV template step) live in `FIELD-UPDATES.md`; read it when sourcing leads outside Origami or preparing a CSV upload.

### Alias table
| Guide says | Use |
|---|---|
| `origami-api`, `origami-api-v2`, `origami-list-building`, `origami-ops`, `origami-scheduled-agents`, `origami-sequencer`, `origami-webhooks` | this skill, same-named mode |
| `.cursor/skills/origami-api/SKILL.md` install steps (origami-api, origami-webhooks) | upstream download instructions for other projects; not needed here, skip |

### origami-ops
- Scripts run as `node ~/.claude/skills/origami/modes/origami-ops/scripts/health.mjs` (and `og.mjs`, `qa.mjs`, `run-list.mjs`, `campaign.mjs`).
- Weekly task installer: `powershell -ExecutionPolicy Bypass -File "C:\Users\JobSearch\.claude\skills\origami\modes\origami-ops\scripts\install-weekly-task.ps1"`. The "OrigamiWeeklyHealth" scheduled task already points at `modes\origami-ops\scripts\weekly-check.ps1` (re-pointed 2026-10-18; still Disabled; enable it deliberately).
