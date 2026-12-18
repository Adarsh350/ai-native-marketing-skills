---
name: agent-opus-model-conflict
description: |
  Historical note on advisor/subagent model-family conflicts in Agent tool calls.
  As of 2026-10-13 the session runs claude-sonnet-5-5 (pinned by full ID) and the "opus" alias
  resolves to Opus 5.5, used only for planner/critic/reviewer subagents.
  There is NO Fable access — never spawn model: "fable"; the advisor planner is model: "opus".
  Verified no advisorModel pin in settings.json, so "opus", "sonnet", and "haiku" subagent spawns
  are all safe. Watch: any advisorModel pin to claude-opus-5 would now 400 every "opus" spawn. This file records how to tell a quota wall from the
  400 advisor-conflict error, and the conditions under which that conflict COULD recur.
author: Claude Code
version: 5.0.0
date: 2026-10-13
---

# Agent Tool — Advisor Model Conflict (historical + when it can recur)

## Current state (2026-10-13) — Sonnet 5.5 is the session; Opus 5.5 only as subagents

`settings.json` pins `"model": "claude-sonnet-5-5"` by full ID (an alias there has resolved to the wrong
model before), plus per-model effort in `modelSettings`. On Claude Code v2.1.280+ the `opus` alias resolves
to **Opus 5.5**, so every `model: "opus"` subagent the advisor, ultraplan, and ultrareview flows spawn is
Opus 5.5. The `haiku-worker` and `Explore` agents pin `claude-haiku-5-5` in their frontmatter. Still **no
`advisorModel` key**, so `"opus"`, `"sonnet"`, and `"haiku"` spawns are all safe.

**New watch condition this created:** the Opus family now has two live versions. If anything re-pins
`advisorModel` to `claude-opus-5` (an older note, a plugin, a copied settings block), every
`model: "opus"` subagent becomes a *newer* Opus than its advisor and hits the 400 below. Fix: remove the
pin or set it to `claude-opus-5-5`. Never pin an advisor below the session model.

## Prior state (2026-08-11) — Fable is NOT available; `opus`/`sonnet`/`haiku` all safe

Adarsh has no Fable access. **Do not spawn `model: "fable"` at all** — it will only ever return the
quota message below. The advisor flow now uses `model: "opus"` as its planner outright (no Fable
step, no fallback branch). The rest of this file is a historical record of the *conflict* failure
mode, which is a different thing from the quota wall and can still recur per the watch conditions.

Verified against `settings.json` on 2026-08-11: still **no `advisorModel` key**, so `model: "opus"`,
`"sonnet"`, and `"haiku"` subagent spawns — which the new routing leans on heavily — are all safe.

## Prior state (2026-07-14) — ban LIFTED

`model: "fable"` subagents are **used deliberately** as the planner in the advisor skill's team
flow (see [[feedback_advisor_workflow]] / advisor SKILL.md). Verified this date: spawning a
`model: "fable"` Agent returns `You've reached your Fable 5 limit` (a quota boundary — the spawn
was accepted and reached Fable's API), NOT the 400 advisor-conflict below. settings.json has **no
`advisorModel` key**, so the pinned-advisor mechanism that caused the old conflict is not active.

- **Safe subagent models now**: `"fable"`, `"opus"`, `"sonnet"`, `"haiku"` — all spawn-accepted.
- **The only limit on `"fable"` is quota**, not a wiring conflict. When Fable quota is out the
  advisor flow falls back to an Opus planner — that fallback is by design, not because fable is banned.

## When the conflict CAN recur (watch conditions)

The original failure needs BOTH: (a) an `advisorModel` pinned in settings.json to some model X,
AND (b) a subagent requested on a *newer* version of X's family. Constraint: advisor model must be
`>=` request model within a family. If a future setup re-pins `advisorModel` to an older Fable
while a newer Fable ships, `model: "fable"` subagents would 400 again. The same applies to Opus: a pin to
`claude-opus-5` while `opus` resolves to Opus 5.5 breaks every Opus subagent. Neither condition holds today.

### The historical error (for recognition)

```
API Error: 400 tools.9.model: 'claude-fable-5' cannot be used as an advisor 
when the request model is 'claude-fable-6'
```

The agent completes in ~400ms with 0 tokens and 0 tool uses — it never starts work. If you see
THIS (not a quota message), an `advisorModel` pin has returned; drop the fable override for that
call and check settings.json.

## Prior state (2026-06-10, superseded)

- Advisor was pinned to `claude-fable-5` via `advisorModel`; main model `claude-sonnet-4-6`. Under
  that pin, `model: "fable"` subagents were unsafe (they'd hit the 400 above). That pin was later removed.
- Root-cause mechanism (kept for the watch conditions above): the harness embeds an `advisor` tool
  pinned to `advisorModel`; if a subagent runs on a *newer* version of that same family, the harness
  wires an older advisor to a newer request model and the API rejects it. Rule: advisor `>=` request
  within a family. With no `advisorModel` pinned, there is nothing to violate.

## Notes

- Applies to both `run_in_background: true` and foreground Agent calls.
- Distinguish the two failure signatures: **quota** (`reached your Fable 5 limit`) = expected, use the
  Opus 5.5 planner; **400 advisor-conflict** = a pin regression, investigate settings.json.
- If a future setup re-pins `advisorModel`, re-derive the unsafe model set from the `>=` rule.

## Advisor-rejected fallback (2026-12-04)

Claude Code now retries the request **without the advisor** when the API rejects the advisor's model, instead of failing every message (previously: a 400 on every call). A rejected advisor model therefore no longer shows as an error: the planner is silently missing. If a plan/critique seems absent, check for an advisor pin mismatch. The `>=` version-match rule above still applies. Source: https://code.claude.com/docs/en/changelog
