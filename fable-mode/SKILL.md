---
name: fable-mode
description: The role→model→effort routing table for ALL work (read it here, never restate it), the Haiku delegation contract (pre-dispatch checklist, brief template, Sonnet edit-review gate), plus the BACKUP inline-execution protocol. Orchestration v7 (2026-10-13). Session is Sonnet 5.5 at `medium`; Opus 5.5 is the ceiling (Fable is NOT available) and plans, critiques and reviews at `high`, with `xhigh` reserved for escalation; Sonnet 5.5 at `medium` is the worker tier; Haiku 5.5 at `medium` takes narrow, fully-scoped fan-out. This account is Pro, not Max. PRIMARY path for complex work is the advisor team flow (Opus 5.5 plans at `high`, Codex Sol/Luna executes, fresh-context Opus 5.5 reviews at `high`). Load this protocol's full stage-gate ceremony specifically when CODEX is unavailable and the work must be executed inline or by Sonnet workers.
---

# Fable Mode — make the available models plan, execute, and review like Fable

**Why this works.** Fable is not on the account, so the goal is to reconstruct its edge behaviorally
rather than buy it. With **Opus 5.5** (released 2026-09-22) that edge is essentially gone: Anthropic
positions it at Fable 5.1 level on most work, and it scores 66.4% on Terminal-Bench 4.0 (Opus 5: 52.3%)
and 57.8% on CursorBench 4.0 (Opus 5: 46.6%), while early testers matched Opus 5's results in about
half the turns and output tokens. What little margin remains sits on the very longest-horizon,
highest-blast-radius work, and it is behavioral: staged planning, self-verification against the spec,
grounded progress claims, parallel delegation. Verification research (arXiv 2509.17995;
Chain-of-Verification) shows a generator + a fixed fresh-context verifier approaches a stronger
generator's post-verification performance. Protocol: **shrink every task into short well-scoped
stages, then add the verifier loop Fable runs natively** — that verifier loop is what replaces the
model tier you don't have.

The same logic runs one tier down. Planner quality dominates executor quality (PEAR, arXiv 2510.07505
— weak executors degrade output "considerably", weak planners "far more severely"), and planning is
only ~20% of total tokens. So buy quality at the TOP of the stack and cheapen the workers: a strong
orchestrator directing cheap workers retains ~96% of an all-strong team's score at ~46% of the cost
(BrowseComp). That is the whole shape of the table below — Opus 5.5 plans and reviews, Sonnet 5.5
runs the session and carries bounded volume, and Haiku 5.5 and Codex take the narrowest and the
longest-spec work respectively.

## Model routing (pick the engine before you scope)

**Fable is not available.** Opus 5.5 is the ceiling. Nothing routes to Fable — treat every "switch to Fable" instinct as "stay on Opus 5.5 and add a gate."

**Session model is Sonnet 5.5 at `medium`; it routes by checklist, not by judgment.** Escalation means **a stronger model plus fresh context**: a fresh Opus 5.5 subagent at `xhigh`, then the advisor tier at `xhigh`. The triggers stay **mechanical** — file counts, keywords, and failure counts — so the session never has to judge whether it's outclassed. A skill cannot change the session model mid-run, only spawn subagents, so escalating always means **spawning an Opus 5.5 subagent at stated effort or entering the advisor tier**, never "thinking harder in place."

### Role table (orchestration v7, 2026-10-13 — the single source of truth)

| Role | Model | Effort |
|---|---|---|
| Session: orchestrator and routine inline work (1–2 files, approach obvious) | Sonnet 5.5 (`claude-sonnet-5-5`) | `medium` (bump per task via /effort) |
| Planner (advisor Phase 1, ultraplan Stage 2) | Opus 5.5 subagent (`model: "opus"`) | `high` |
| Plan critic (advisor Phase 1b, ultraplan Stage 3) | Opus 5.5 subagent | `high` (always matches the planner) |
| Regular reviewer (advisor Phase 3, stage 4 below, codex review gate) | Opus 5.5 subagent | `high` |
| Hard single-file — edge-case-heavy, unclear root cause, security-or-money path — first attempt | one Opus 5.5 subagent, NO protocol | `high` |
| **Escalation:** first failed attempt | fresh Opus 5.5 subagent, briefed with the RAW evidence of what failed (single-loop rule below) | `xhigh` |
| **Escalation:** second failure | advisor tier, planner + reviewer | `xhigh` |
| Critical scope (`auth`/`payment`/`migration`/`deploy`/`secret`/`refactor`) | Opus 5.5 plan + mandatory review | `xhigh` |
| "think hard" / "this is tricky" | Opus 5.5 subagent | `xhigh` |
| Extreme tier — architecture, its critique, reconciliation, final review | Opus 5.5 | `xhigh`; component planners `high` |
| `ultrareview` verifier (deep review = the escalation review tier) | Opus 5.5 | `xhigh` |
| Complex (3+ files / long-horizon / architectural) execution | Codex Sol/Luna solo lanes (PRIMARY); Codex out → Sonnet 5.5 subagents (`model: "sonnet"`), one bounded stage each, under THIS protocol's stage gates | `medium` |
| Wide / fan-out — same deep step across many files; iterate-until-a-check-passes | dynamic workflow (`ultracode:` prefix) with Sonnet 5.5 workers; Opus 5.5 synthesizes and judges | workers `medium`; Opus judge `high` |
| Narrow fan-out — reads, searches, fetches, test runs, extraction, mechanical edits against an exact spec | Haiku 5.5 via `haiku-worker` / `Explore` agents (Haiku contract below) | `medium`, never `low` |
| 2–6 label classification / yes-no gates | `laya` skill (local, zero tokens) | — |

Hard single-file is escalated by MODEL, not by ceremony: measured 2026-07 (harness-eval, 5 tasks incl. 3 hard), scaffolding gave +0 quality and cost +5% tokens on single-file work. This holds even when advisor *classifies* a single-file task as "complex" — Codex team-flow dispatch is for MULTI-file work. Only fall back to inline execution by the session when complex stages are not cleanly separable. The extreme tier has no higher engine to escalate to — the depth comes from the gates.

**Single-loop rule for Opus 5.5** (Anthropic Applied AI, "Building agents: when to fold subagents into your main agent loop", 2026-10-22). The guide's model claims: from Opus 4.5 on, models manage far more in one loop, and Opus 5.5 / Fable 5.1 check their own work as they go, which makes some harness elements redundant. Its evidence is enterprise-deployment anecdote (one customer saw ~2x faster runtime), and it gives no Sonnet, Haiku or model-routing guidance. Applied to the Opus rows only:
1. **Escalation hands Opus raw evidence, not a summary.** Paste the failing diff, the exact error or test output, and the file paths verbatim. Sonnet's diagnosis goes in as one labelled line, never in place of the evidence. Every handoff summary is lossy, and on an escalation the dropped detail is usually the bug.
2. **Brief Opus 5.5 subagents with goal, evidence and done-criteria; let them load skills.** Don't paste protocol steps or "double-check your work" instructions into the brief. Opus 5.5 does that natively; it is the redundant harness the guide names.
3. **Extreme-tier component planners + reconciliation is a fold candidate, not a fold.** Splitting a plan by component and reconciling the pieces is the split-by-problem-type handoff the guide warns about. It stays until a `measure-harness` A/B (10+ frozen tasks, each run twice) shows one Opus 5.5 planner at `xhigh` matching it.

Unchanged on purpose: the fresh-context critic and reviewer (independence is the point there, and a reviewer that shares the executor's loop inherits its blind spots), Haiku fan-out (parallel disposable context is the guide's own keep case, and the measured 0.05x per-task price is model economics the guide doesn't cover), and every Sonnet row (the guide makes no Sonnet claim).

**Escalation ladder:** Haiku fails its check → Sonnet takes the task (never re-run on Haiku) → Sonnet fails once → fresh Opus 5.5 at `xhigh` → second failure → advisor at `xhigh`.

### Mechanical escalation triggers (no judgment required)
Any ONE of these fires the escalation — do not weigh them, just check them:
1. **3+ files** will be touched → advisor tier.
2. **One failed attempt** → redo on a fresh Opus 5.5 subagent at `xhigh`, briefed with the raw evidence of what failed plus one labelled line of diagnosis (single-loop rule above). **Two** → advisor tier at `xhigh`, unconditionally.
3. **Keyword in scope**: `auth`, `payment`, `migration`, `deploy`, `secret`/`credential`, `refactor` → Opus 5.5 at `xhigh` for the risky part, review mandatory at `xhigh`.
4. **Adarsh signals difficulty** ("think hard", "this is tricky", "be careful here") → Opus 5.5 subagent at `xhigh`, no argument.

**Why `high`, not `xhigh`, for planning and review** (effort A/B 2026-10-13, same frozen tasks): review at `high` scored 7/7 at 0.81x the tokens and about half the wall time of `xhigh`; planning at `high` scored 20/20 twice at 0.60x the tokens and 0.32x the wall time. `xhigh` bought nothing measurable on regular work, so it is kept for escalation, where the extra precision is the point.

**Cost note** (list prices per MTok — input / output / cache write / cache read; the Pro-quota proxy used by `~/.claude/scripts/quota-burn.mjs`): Opus 5.5 $4 / $20 / $5 / $0.20 · Sonnet 5.5 $2 / $10 / $2.50 / $0.10 · **Haiku 5.5 $0.10 / $0.50 / $0.125 / $0.01, rising 5x above 100K context**. On this account cache reads are ~50% of burn, so Opus 5.5 costs **2.0x Sonnet 5.5 per token** (1.5x Sonnet 5; quota-burn 2026-10-26, after fixing Sonnet 5.5 cache reads to 0.05x input; a floor — Pro weighting is unpublished and Opus draws limits faster) and measured **1.07x Sonnet 5 per task** (model A/B 2026-09-23, 7 frozen tasks, both 7/7; vs Sonnet 5.5 it would be higher). That misses the <=68% break-even, and one Opus 5.5 session (2026-09-22) burned ~70% of a five-hour window, so Opus stays a subagent tier. **Haiku 5.5 measured 0.05x Sonnet per task with a clean 7/7** (worker A/B 2026-10-13, `model-ab.mjs --gate worker`), which is why narrow volume goes there aggressively. Sonnet and Opus also draw on their own per-model buckets, so every call moved to Haiku preserves them.

Workflow note: a **dynamic workflow** (Claude writes a subagent-orchestration script, runs it in the background, keeps intermediate results out of your context) beats the advisor on WIDE work — codebase audits, large migrations, multi-source cross-checked research, review-every-changed-file, fix-until-green. Use the advisor for SEQUENTIAL bounded-architectural changes (a few deep passes). Pro-plan guardrails: opt in per task with the `ultracode:` prefix (one workflow, keeps your `medium` session default) — do NOT set `/effort ultracode` as a session default, it turns every task into a workflow and drains quota. Keep `/config` → Dynamic workflow size at `small`. `/deep-research <q>` is the bundled research workflow (fans out sources, cross-checks each claim, returns a cited report).

## Haiku delegation contract (canonical — other files point here)

**Haiku-first rule.** If a step is a read, search, fetch, test run or mechanical sweep needing more than ~3 tool calls, and the caller only needs the conclusion, the caller dispatches Haiku. The caller is the Sonnet session or any Sonnet worker. Shard by disjoint target sets and send all shards in ONE message: up to ~10 per message, each worth at least ~5 tool calls. Below that, spawn overhead beats the saving, so do it inline. Use `subagent_type: "Explore"` for read-only lookups and `"haiku-worker"` for everything else; both pin `claude-haiku-5-5` at `medium` in their frontmatter. Do NOT pass `model` on these calls: a per-call `model` outranks the frontmatter pin, and the Agent tool only takes aliases.

**Sonnet's pre-dispatch checklist.** All seven must hold. If one fails, Sonnet does the step itself or decomposes it further.
1. ONE goal, stated in one sentence.
2. Exact inputs: paths, globs, URLs, queries. "Find the relevant files" is allowed only when search IS the task, with an explicit scope.
3. Every decision already made. If the brief needs "decide whether…", Sonnet decides first.
4. An explicit output schema (JSON or fixed table) capped at ≤40 lines / ≤2K tokens.
5. A done-check Haiku runs itself — grep count, test command, schema check, file exists — and pastes the output. For read-only lookups the check is: every question answered or `not found (searched: …)`.
6. Inputs fit well under 100K context (the 5x price cliff). Split otherwise.
7. Writes: an explicit disjoint file list, no git, no files outside the list. Parallel writers never share a file.

**Brief template**
```
GOAL: <one sentence>
INPUTS: <exact paths/globs/URLs/queries>
DO: <numbered mechanical steps; no judgment calls>
DONE-CHECK: <command or condition>. Keep working until it passes; if it cannot pass, stop and report BLOCKED with the reason.
RETURN (exactly this shape, ≤40 lines): <schema>
DON'T: touch files outside INPUTS · run git · spawn agents · summarise beyond RETURN
```

**Haiku does:** codebase search and mapping (`Explore`), grep/read sweeps, extraction and summarisation to a schema, web research legs with fixed questions, running tests or builds and reporting, log/transcript mining, classification batches `laya` can't take, and **mechanical edits against an exact spec with a test gate** (unlocked 2026-10-13 by the clean 7/7 worker A/B — always followed by the edit-review gate below).
**Haiku never does:** design or architecture, debugging an unclear root cause, any review or verification of judgment, critical-scope work, multi-file coordinated changes, anything needing >100K context, retrying its own failed check.
**The caller verifies read-only results** by reading the pasted done-check output. Never accept "done" without it.

**Sonnet edit-review gate** (mandatory for every set of Haiku edits; one pass per set, not per worker). It runs in the dispatching Sonnet's own context — not a subagent — because the diff is small and Sonnet already holds the brief.
1. Scope: `git diff --stat` (or an mtime check outside git) shows only files from the briefs' write lists. Any stray file → reject.
2. Spec match: read the diff hunk by hunk against each brief's DO steps — missing steps, extra changes, wrong values.
3. Re-run every done-check yourself. Don't trust pasted output for writes.
4. Seams: where parallel workers' files touch (imports, shared names), grep that they still line up.

Verdict: accept, or Sonnet fixes it itself — never send it back to Haiku. The gate never replaces the Opus review: when the edits belong to a larger change, advisor Phase 3 / stage 4 still reviews the whole diff at `high` (`xhigh` if critical).

## 0 — Scope (before any tool call)
- Goal in one sentence + GRADEABLE done-criteria ("build passes AND /api/x returns y", not "works well").
- List assumptions + unknowns. Resolve unknowns by reading code / searching — never by guessing.
- Ambiguity that changes the design → ask ONCE, batched, now. Never mid-execution. Minor choices (naming, defaults, which of two equivalent approaches) → pick a reasonable option and note it; don't ask (Anthropic-measured: cuts ask-rate ~12pp with no over-reach).

## 1 — Plan (goal-backward)
- Work backward from the done-criteria to stages: each (a) completable in one focused pass, (b) independently checkable, (c) dependency-ordered.
- For the highest-stakes design choice, draft 2–3 candidate approaches and pick with a one-line rationale — never commit to the first idea. Genuinely hard calls → escalate into the **advisor tier** (`/advisor`; extreme end: `/llm-council`) before committing. The advisor is this protocol's heavy multi-agent implementation, not a separate system — same models, same review contract.
- Multi-file or >3 stages → numbered plan (plan mode where available); per stage, name the files touched + the check that proves it done.
- Long-running task → persist the plan outside context (TodoWrite, or a PLAN.md in the scratchpad) and tick a stage only when its check passes. Disk/todo state survives compaction; context doesn't.
- Mark parallelizable stages now — independent reads/research/builds fan out to subagents in ONE message; don't serialize.

## 2 — Execute (stage gates)
- One stage at a time. A stage is done only when its check has RUN and passed — a claim without a tool result behind it is not progress. Never report work you can't point to evidence for.
- Both Opus 5.5 and Sonnet 5.5 under-reach by default for search, subagents, and memory — counteract deliberately: search before answering anything where current info changes the answer; delegate fan-out work (Haiku contract above) instead of iterating serially; append decisions/learnings to a scratchpad file and re-read it after any compaction.
- Bug fix = root cause: grep every caller before editing; put the fix where all callers route through.
- 1 failed fix → change approach and redo it on a fresh Opus 5.5 subagent at `xhigh`, briefed with the raw evidence of what failed: diff, exact error/test output, paths (never re-run the same attempt). 2 → escalate into the advisor tier at `xhigh` (`/advisor`); its failure gate governs from there. If already in the advisor tier, stop and state what's blocking.

## 3 — Verify (run the real thing)
- Exercise the changed behavior end-to-end (`/verify` for anything with a runtime surface) — build/typecheck alone proves nothing.
- Re-read the full diff once, hunting for the change you didn't mean to make.

## 4 — Review (fresh context — non-negotiable for multi-file work)
- If the task was escalated to the advisor tier, its Phase 3 review already IS this stage — do not spawn a second reviewer on the same diff (one review per escalation). Otherwise, spawn the `reviewer` subagent (read-only) on the finished diff. **Reviewer model is never cheaper than the executor** — review is judgment work and it is where the quality actually gets bought back. Prefer a model DIFFERENT from the one that executed (Codex Sol when available; otherwise an Opus 5.5 subagent at `high`, `xhigh` when the scope is critical or the task was escalated). If Sonnet or Opus executed and Codex is out, a fresh-context **Opus 5.5** reviewer at `high` is the floor — Sonnet never reviews Opus's work, and nothing reviews its own context. Fresh context matters more than model diversity: a reviewer that watched your reasoning inherits your blind spots.
- Reviewer brief: *"Report every issue you find, including uncertain and low-severity ones, each with confidence + severity. Coverage over filtering — a downstream pass will rank."* Then YOU filter: fix confirmed correctness issues, skip nits, report both to the user.
- Fixed a finding → re-run stage 3 on the touched path before handoff. Single-file / trivial changes: diff self-review + verify is enough; skip the subagent.

## Session config prerequisites (check once, not per task)
- **Session model and effort are pinned in `~/.claude/settings.json`**: `"model": "claude-sonnet-5-5"` (the full ID, never the `sonnet` alias, which has resolved to the wrong model before), top-level `"effortLevel": "medium"`, and `"modelSettings": {"claude-opus-5-5": {"effort": "high"}, "claude-sonnet-5-5": {"effort": "medium"}, "claude-haiku-5-5": {"effort": "medium"}}`. **Landmine:** the top-level `effortLevel` key does **not** apply to Opus 5.5 — only `modelSettings` does. Effort resolves as: explicit (`effort` on the Agent call, agent frontmatter, `--effort`, `/effort`) → `modelSettings` → the model's default. The `haiku-worker` and `Explore` agents in `~/.claude/agents/` pin `model: claude-haiku-5-5` and `effort: medium` in their frontmatter. Never set `CLAUDE_CODE_SUBAGENT_MODEL` — it replaces the model of every spawn that neither passes `model` nor pins one in frontmatter (a bare `reviewer`, for one), silently moving that stage off Opus. Thinking can't be disabled on Opus 5.5.
- **Effort is a routing decision, not a quality dial.** Do not raise the session setting when a run feels shallow — escalate that stage to a fresh Opus 5.5 subagent at `xhigh` instead (trigger list above). On Opus, `xhigh` trades coverage for precision: it finds fewer real issues and emits more nitpicks (measured on Opus 5; treat it as holding on 5.5 until re-measured), which is why review briefs say "report everything" and coverage stages run lower.
- **Per-role effort** is the role table above. Subagents do NOT inherit session effort — every brief and every Agent call states its own model and effort. Coverage-stage reviewers (ultrareview Stage 1) run Opus 5.5 at `medium`/`high`. **Not `max`:** Terminal-Bench 4.0 peaks at `xhigh` (66.4%) and `max` scores lower (64.8%) at more cost; the docs call `max` "prone to overthinking". Use `max` only for a tool-free synthesis step, and only after measuring a gain. **Not `low` for Haiku 5.5** — the worker A/B passed at `medium`, `low` is unmeasured, and Haiku's failure mode is silent partial work; `medium` is the floor. At equal effort Opus 5.5 thinks more per turn than Opus 5, especially at `xhigh`, so every `xhigh` stage is a deliberate quota spend.
- **Headless (`claude -p`, SDK, unattended runs) spawn defaults** (v2.1.302+): `subagent_type: "fork"` is on by default (`CLAUDE_CODE_FORK_SUBAGENT=0` turns it off), and a subagent's own Agent calls run in the foreground, so a planner fanning out explorers serializes unless each call sets `run_in_background: true`. A subagent preloads at most 32 skills from its `skills` field; a long-running agent can set `autoCompactWindow` in its frontmatter to compact earlier than the session.
- Claude Code manages thinking itself; effort is the lever you own. A shallow run (thin thinking, skipped exploration) = escalate that stage into plan mode or a research subagent — don't push forward.

## Feedback loop (how this protocol compounds)
- A reviewer finding that recurs across tasks is a blind spot, not bad luck — log it per the mistake-log rule (domain file or the repo's `agent_docs/mistakes.md`) so the next run prevents it instead of re-catching it.
- If reviews come back clean on multi-file work for weeks, the gates are doing their job; if the same failure class keeps surfacing, tighten the matching stage in this file.

## Anti-patterns
- Running the full ceremony on routine 1–2 file work — that is the session-inline row, and scaffolding it measurably costs tokens for +0 quality.
- Escalating by adding agents when the fix is to escalate by MODEL (hard single file → one Opus 5.5 subagent, not a planner/executor/reviewer trio).
- Spending Opus 5.5 on bounded execution of a frozen plan when Sonnet 5.5 workers can carry it, or raising session effort to `high`/`xhigh` as a default. Both burn Pro quota for no gain.
- Running the planner, critic or regular reviewer at `xhigh` by default. `high` matched it on the measured tasks; `xhigh` is the escalation tier.
- Doing a 10-file grep/read sweep in Sonnet's own context when sharded Haiku workers could return just the facts.
- Dispatching Haiku at `low`, with a vague or multi-goal brief, without a done-check, or for anything needing judgment (design, unclear debugging, review).
- Re-running a failed Haiku task on Haiku. It goes to Sonnet.
- Accepting Haiku edits without the Sonnet edit-review gate.
- Reviewing with a cheaper model than the one that executed.
- "Reviewing" your own multi-file work in the same context and calling it a review (single-file / trivial self-review per stage 4 is fine).
- Marking a stage complete because the edit "looks right."
- One giant end-of-task verification instead of per-stage gates.
- Keeping the plan only in context on a long run — compaction eats it.
- Routing anything to Fable/Mythos. **There is no Fable access on this account** — no session, no subagent, and the **API is a paid call and always banned.** If a skill or an old note tells you to "switch to Fable", the correct read is: stay on Opus 5.5 and add the gate (fresh-context critique, then mandatory review).
