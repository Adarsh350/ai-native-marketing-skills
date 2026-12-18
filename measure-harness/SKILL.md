---
name: measure-harness
description: Run the harness self-measurement A/B eval end to end. Use whenever the user says "measure my harness", "run the harness eval", "test the scaffolding", "does my scaffolding still help", "re-measure the harness", or asks to check whether fable-mode/advisor are earning their keep. Spawns baseline-vs-scaffolded arms per frozen task, grades objectively, and regenerates the reading. Spends Pro quota — discloses the cost first.
---

# Measure Harness — one phrase runs the whole eval

Goal: turn "measure my harness" into a full A/B run — no manual steps. The eval lives at
`~/.claude/harness-eval/` (frozen tasks + validated graders + `recommend.mjs` + `ANALYSIS.md`).

## Cost gate (no-surprise-costs)
Each task costs ~2 Opus subagent runs (~35-45k tokens each). Count the objective tasks in the
manifest, state the rough total to the user (e.g. "5 tasks → ~10 arm-runs, ~350-450k tokens"),
then proceed — invoking this skill IS the go-ahead. Stop only if they object.

## Steps
0. Resolve the current default session model from CLAUDE.md's "Model routing" bullet (as of
   2026-10-13: Sonnet 5.5 at `medium`). **Both arms of the scaffolding eval run on this model, not a hardcoded
   one** — the question is "does scaffolding help the model I actually drive sessions with",
   and a subagent on any other model answers a different question. Re-check this line each
   time the skill fires; the default has already changed four times (Opus 5 → Sonnet 5, 2026-08-02;
   Sonnet 5 → Opus 5.5 → Sonnet 5, 2026-09-22; Sonnet 5 → Sonnet 5.5, 2026-09-28). Brief subagents at the session's effort, since a subagent
   does not inherit effort. **Also confirm `~/.claude/settings.json`'s `model` key (a full ID, currently `claude-sonnet-5-5`; the SessionStart hook warns on an alias) and `modelSettings` effort agree with that bullet** — on 2026-09-11 it had silently drifted to `opus` while CLAUDE.md still said Sonnet, and by 2026-09-22 the key was gone entirely so the Pro default decided the model, so the eval would have measured a model the policy never selected. CLAUDE.md states policy; settings.json is what actually runs. Check both.
1. Read `~/.claude/harness-eval/tasks/manifest.json` — the frozen task list. Pick a fresh arms
   dir under the scratchpad: `<scratchpad>/measure-<ts>/`.
2. For each `grader:"objective"` task, spawn TWO subagents on the resolved default model
   (`run_in_background:false`), each writing `solution.mjs` to an isolated path. **Never show
   either arm the grader.** Read the spec from the task's `PROMPT.md`.
   - **baseline** → `<arms>/baseline/<id>/solution.mjs`: give ONLY the task spec.
   - **scaffolded** → `<arms>/scaffolded/<id>/solution.mjs`: give the spec PLUS the protocol —
     "0 restate every rule; 1 PLAN all edge cases; 2 IMPLEMENT; 3 VERIFY each case, fix failures;
     4 REVIEW the spec for anything missed."
3. (Optional but nice) Write `<arms>/tokens.json` = `{ "<id>": { "baseline": N, "scaffolded": N } }`
   from the subagent usage reports, so token overhead is captured.
4. Grade + aggregate + regenerate the reading in ONE command:
   `node ~/.claude/harness-eval/run-graders.mjs <arms-dir> measure-<ts>`
5. Report the reading from `ANALYSIS.md`: quality Δ per task + mean, token overhead, the gated
   proposal, and the honest caveats it prints. Do NOT dress up a null as a win.
6. Commit `results/measure-<ts>.json` + the regenerated `ANALYSIS.md` on a branch → PR → merge
   (personal-repo workflow: Claude merges its own).

## Escalation-ladder variant (different question from scaffolding)
"Is my routing system earning its keep over the plain session model?" is NOT the same experiment as "does
scaffolding help", and it is NOT a model shootout either. The session is Sonnet 5.5 at `medium` and
the ceiling is Opus 5.5, so the ladder escalates by MODEL (Sonnet 5.5 session → fresh Opus 5.5
subagent at `xhigh` → advisor gates at `xhigh`) (CLAUDE.md "Model routing"); test the ladder, not a
standalone model.

- **baseline arm**: one Sonnet 5.5 subagent at `medium` (the session setting), task spec only, no escalation, regardless of task shape.
- **harness-routed arm**: apply the actual mechanical triggers to the task before spawning —
  - 3+ files → run the real advisor flow (Opus 5.5 subagent plans at `high` → Sonnet 5.5 workers at `medium`
    execute under fable-mode fallback, sharding narrow legwork to `haiku-worker`, since no Codex/Fable on the eval → fresh-context Opus 5.5
    subagent reviews at `high`, one revise cycle on confirmed findings) instead of a single baseline spawn.
  - scope contains auth/payment/migration/deploy/secret/refactor → Opus 5.5 subagent at `xhigh` + mandatory
    fresh-context review, same as above.
  - otherwise (routine single-file work) → no trigger fires, so this arm IS the baseline arm.
    Don't manufacture a difference where the rule says none should exist.
- **Current manifest coverage**: only `multi-01-ledger` (4 files) trips a trigger — it's the one
  task where the two arms can actually diverge. The 5 single-file tasks will score identically
  by construction; running them here confirms they don't escalate, it doesn't test whether
  escalation helps.
- **What this format cannot test — say so, don't fake it**: the "1 failed attempt → fresh Opus 5.5
  subagent at `xhigh`" trigger is reactive (fires on an observed failure mid-session); a frozen one-shot arm
  has no failure to react to, so it has no valid frozen-eval equivalent yet. Two honest options
  (pick at most one, don't invent a third): (a) add a task where the baseline arm gets sample
  cases in the prompt (not the hidden grader), self-checks against them, and only escalates to a
  fresh Opus subagent on a sample failure — new eval machinery, but a faithful mirror of the real
  trigger; (b) skip frozen-testing this trigger and instead periodically sample real session
  transcripts for how often it fires and what it recovers. Never report the escalation ladder as
  "measured" while this trigger is still untested.
- Same cost gate as the main eval, but the advisor-flow harness arm on `multi-01-ledger` costs
  meaningfully more than one subagent spawn (plan + execute + review passes) — quote that,
  not the flat per-task estimate from the main eval.

## Model A/B variant (should the session model change?)
This answers the CLAUDE.md re-try gate, which says Opus 5.5 becomes the session only if it finishes the same work
at <=0.68x Sonnet 5.5's quota-weighted cost with no score loss. It measures cost, not scaffolding.
- Arms: `<scratch>/model-ab/{sonnet,opus}/<task>/`. Specs are copied to `<scratch>/model-ab/specs/<task>/PROMPT.md`.
  One subagent per task per arm, spec only, with `model` set explicitly and effort matching the session.
- Score it with `node ~/.claude/harness-eval/model-ab.mjs <scratch>/model-ab <tx-dir>`. For `<tx-dir>`, copy only the
  **completed** runs' `~/.claude/projects/<proj>/<session>/subagents/agent-*.jsonl`. Task `.output` files are
  empty stubs, and an arm killed by a 429 would add partial cost.
- Rerun an arm that died on a session limit. Never score it as 0.
- Readings: 2026-09-23 gave **1.07x FAIL** at 7/7 each (single-file 1.15–1.58x, multi-file 0.65–0.95x).
  That reading was against Sonnet 5; re-run it against Sonnet 5.5 before any session switch, and again when a new Opus ships.

## Worker-tier variant (can Haiku take a delegated task class?)
Same harness, different gate: it asks whether Haiku 5.5 can carry worker tasks Sonnet would otherwise do.
- Arms: `<scratch>/model-ab/{sonnet,haiku}/<task>/`; the sonnet arm via `model: "sonnet"`, the haiku arm via `subagent_type: "haiku-worker"` with no `model` (the frontmatter pins the full ID), both at `medium`.
- Score with `node ~/.claude/harness-eval/model-ab.mjs <scratch>/model-ab <tx-dir> --gate worker --expect <N>`. The gate is
  **all N tasks run and clean** (score 1.0), so a partial run can't pass; cost is reported but not gated. The Haiku
  arm is the one whose transcripts show a Haiku model, whatever its directory is called.
- Readings: 2026-10-13 gave **PASS** — Haiku 7/7 clean at $0.081 vs Sonnet $1.488 (0.05x). That unlocked Haiku
  mechanical edits under the fable-mode Haiku contract; a FAIL would put them back to read-only.

## Hard rules
- The eval MEASURES and PROPOSES; it NEVER auto-prunes. Protected set (hooks, settings, memory,
  CLAUDE.md) is never a prune candidate — enforced + selftested in `recommend.mjs`.
- Objective graders only for now (trustworthy). No blind judge for subjective/real-work tasks yet.
- The task set is single-file; a null there does NOT test long-horizon multi-file work. Say so.
- To add a task: drop `tasks/<id>/PROMPT.md` + `grade.mjs`, add it to `manifest.json`, and verify
  the grader discriminates (correct ref 1.0, buggy ref <1) BEFORE trusting it — see [[project_fable_mode_skill]].
