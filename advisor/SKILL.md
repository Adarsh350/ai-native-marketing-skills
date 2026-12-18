---
name: advisor
description: Plan-Execute-Review loop for complex (3+ file / architectural) work — an Opus 5.5 subagent plans at `high` (`xhigh` on the extreme tier, critical scope, or escalation entry), Codex (Sol/Luna) executes, a fresh-context non-executor reviews at `high`. Fallback executor when Codex is out - Sonnet 5.5 subagents at `medium` against the frozen plan, sharding narrow legwork to Haiku 5.5. Fable is NOT available; Opus 5.5 is the ceiling; the session is Sonnet 5.5 at `medium`. Extremely challenging tasks get architecture planning at `xhigh` (manager + `high` component planners + reconciliation) plus a mandatory fresh-context Opus 5.5 architecture critique at `xhigh`.
---

# Advisor

## One system with fable-mode

This advisor team flow is the PRIMARY path for complex work: an Opus 5.5 subagent plans, Codex executes, a fresh-context non-executor reviews. **fable-mode holds the tier→engine routing table for ALL work** (read it there, don't restate it) and is additionally the BACKUP execution protocol — its stage-gate ceremony takes over ONLY when Codex is unavailable and the work must be executed by Sonnet workers or inline. The two share one review contract and the same Plan → Execute → Verify → Review shape; keep them in sync:

- **Models:** see the Model Configuration block below — planner = `opus` subagent (resolves to Opus 5.5), executor = Codex Sol/Luna (fallback: Sonnet 5.5 subagents at `medium` against the frozen plan), reviewer = a fresh-context non-executor, never cheaper than the executor. Spawned agents do NOT inherit the session's effort, so every brief carries its own depth instruction. An Opus 5.5 subagent with no `effort` falls back to `modelSettings` (`high`), but state it on every call anyway — the escalation stages need `xhigh` and nothing else will set it.
- **One review, not two:** when a fable-mode session escalates here, this skill's **Phase 3 review IS fable-mode's stage 4** — do not also spawn fable-mode's `reviewer` subagent on the same diff. One review per escalation, by the non-executor model.
- **Shared review brief:** Phase 3 below uses fable-mode's coverage-first review contract. If you change one, change the other.

## Invocation rules

**Invoke when:**
- User explicitly says "use the advisor", "use advisor", "call the advisor", "use the advisor system", or similar direct requests
- The task is complex **before you start** — call it first, don't attempt and fail first
- After a failure, apply the **failure gate** below to decide whether to retry or escalate

**A task is SIMPLE if ALL of these are true:**
- Single file or clearly scoped output, no branching dependencies
- Approach is immediately obvious — no ambiguity about what to do
- A wrong attempt is cheap to undo (no side effects, no external calls, no data changes)

**A task is COMPLEX if ANY of these are true:**
- Touches 3+ files, or touches fewer but the change is genuinely non-trivial
- Involves an unfamiliar API, library, or system
- The root cause or correct approach is not immediately clear
- It's architectural (design decisions, refactoring structure, new system integration)
- A wrong first attempt would be expensive to undo or would leave broken state

**Delegation floor — check this BEFORE spawning anything.** If the session model could finish the task itself in a handful of tool calls, it is NOT complex, whatever the list above says. Spinning up planner + executor + reviewer for that costs more time and tokens than the work. When a task sits on the line between simple and complex, do it inline and say you did — escalating later after an honest inline attempt is cheap; a three-agent fan-out on a 10-minute task is not.

**Corollary — escalate by MODEL before escalating by TEAM.** A hard task that is still only 1–2 files does not need this skill; it needs one fresh Opus 5.5 subagent at `high` (`xhigh` once an attempt has failed). The session is Sonnet 5.5, so that subagent adds the stronger model, more depth, and a clean context. Reach for the full team flow when the work is genuinely multi-file and needs coordination, not merely when it is hard. Same for Codex: a solo lane costs a complete headless spec plus a diff review you did not write (~3–8k tokens of overhead round trip), so **dispatch to Codex only when the implementation is longer than its spec**, and **have Codex review only when a mistake is expensive** (auth, payments, data loss, migrations, behavior-moving refactors) — not merely when the diff is large.

**A task is EXTREMELY CHALLENGING if any of these are true:**
- Architectural overhaul that changes core abstractions or data models
- Integrates 3+ external systems or APIs simultaneously
- Security-critical code (auth, encryption, permissions, payment flows)
- Performance-sensitive data path where a wrong approach is hard to reverse
- Irreversible or high-blast-radius operations (schema migrations, deploys, data transforms)
- User explicitly says "super advisor", "extremely challenging", or "use the full advisor"

**Failure gate — run this after every failed attempt (the fable-mode escalation ladder, mechanical):**

1. First failed attempt → change approach and redo it on a fresh Opus 5.5 subagent at `xhigh`, briefed with the raw evidence of what failed (failing diff, exact error/test output, paths, verbatim; fable-mode single-loop rule) plus one labelled line of diagnosis. Never re-run the same attempt on the same model. This applies regardless of simple/complex classification.
2. That fails too → escalate to advisor at `xhigh`, unconditionally.
3. Already in advisor at `xhigh` and still failing → stop and state what's blocking.

**Never invoke for:**
- General questions or explanations
- Simple, well-understood tasks where the fix is obvious (call it only if you fail twice)
- Cost concerns — if invoked, run it fully

---

## Model Configuration

```
PLANNER_MODEL       = claude-opus-5-5 (Agent tool `model: "opus"`, which resolves to Opus 5.5 on Claude Code v2.1.280+. Brief at `high` on the complex tier; `xhigh` on the extreme tier's architecture, when the scope is critical (auth/payment/migration/deploy/secret/refactor), or when advisor was entered as the second-failure escalation (`max` scores below `xhigh` on agentic coding on 5.5, at more cost). Fable is NOT available — this is the ceiling, so the Phase 1b critique ALWAYS runs.)
EXECUTOR            = Codex gpt-6.2-sol solo lane (`do --solo`, codex skill); gpt-6-luna for mechanical modules
FALLBACK_EXECUTOR   = Sonnet 5.5 subagents (`model: "sonnet"`) at `medium`, ONE bounded plan stage per agent, against the frozen plan; each may shard narrow legwork to `haiku-worker` under the fable-mode Haiku contract. Only when Codex usage is out / unavailable. If the stages are not cleanly separable into bounded specs, execute inline instead.
REVIEWER            = a fresh-context agent that did NOT execute, and NEVER a cheaper model than the executor. Codex executed → `model: "opus"` (Opus 5.5) at `high`. Sonnet/inline executed and Codex is available → Codex Sol reviews. Sonnet/inline executed and Codex is out → fresh-context `model: "opus"` (Opus 5.5) at `high`. Raise to `xhigh` for critical scope, the extreme tier's final review, or an escalated task. Fresh context is the hard floor; a different vendor is the bonus when available. The executor never reviews its own context.
```

The planner is the strongest available model doing the highest-leverage judgment work — this is deliberate and evidence-backed: planner quality dominates executor quality (PEAR, arXiv 2510.07505) while planning is only ~20% of total tokens, so quality is cheap at the top of the stack and expensive at the bottom. Execution is bounded specs where Codex is at worst a peer and spends OpenAI-plan quota instead of Claude quota; where Codex is unavailable, Sonnet 5.5 against a frozen, critiqued plan is the cheap-worker lane (a strong orchestrator + cheap workers held ~96% of an all-strong team's score at ~46% of cost on BrowseComp). Review is judgment again, so it goes back up to Opus 5.5 at `high` (`xhigh` only when critical or escalated — `high` matched `xhigh` on the 2026-10-13 effort A/B at 0.6–0.8x the tokens). **Cheapen the workers, never the planner or the reviewer.**

---

## Flow by tier

**Complex tasks:**
Plan (Phase 1: Opus 5.5 subagent at `high`) → Phase 1b Plan Critique at the planner's effort (ALWAYS — the planner is the ceiling, so the critique is the only thing above it) → Execute (Phase 2: Codex solo lanes; fallback Sonnet 5.5 subagents at `medium`) → Review (Phase 3: fresh-context non-executor at `high`)
Max 3 execute-review iterations.

**Extremely challenging tasks:**
Architecture (Phase 1a, Opus 5.5 at `xhigh`) → fresh-context Opus 5.5 architecture critique at `xhigh` (MANDATORY) → Parallel Component Planning (Phase 1b, `high`) → Reconciliation (Phase 1c, `xhigh`) → Execute (Phase 2) → Review (Phase 3, `xhigh`)
Max 3 execute-review iterations. There is no Fable tier to escalate into — on this account Opus 5.5 IS the ceiling, so this tier buys its depth from the extra critique gate and parallel component planning, not from a bigger model.

> If the task is WIDE (the same deep step across many files/sources, or iterate-until-a-check-passes) rather than a bounded architectural change, prefer a **dynamic workflow** (`ultracode:` prefix, or "use a workflow") — it orchestrates the fan-out natively and keeps intermediate results out of context. Reserve this hand-rolled parallel tier for bounded architectural work, or when workflows are disabled.

---

## COMPLEX TASK PHASES

### Phase 1 — Plan (PLANNER_MODEL)

**Exploration first (ultraplan).** Before spawning the planner, run the `ultraplan` skill's Stage 0 (requirements freeze + ambiguity gate + mode pick) + Stage 1 (three parallel explorers — Haiku `Explore` or Sonnet `Plan` per that skill's Stage 1 — independent contexts, single message; mode D/C/G per the skill). Put the plan-directory PATHS to the saved explorer reports into the CONTEXT block below — the planner Reads them itself; don't paste full reports. Mandatory for every complex-tier plan; the plan lands in the plan directory's PLAN.md.

Spawn an Agent with `model: "opus"` (Opus 5.5) using this brief, with `effort: "high"` (`xhigh` for critical scope or an escalation entry; subagents do not inherit session effort). Phase 1b is mandatory on every plan — the planner is the strongest model available, so a fresh-context critique is the only remaining check above it.

```
TASK: [exact task description]
CONTEXT: [what has been tried, current errors, relevant files, constraints]

Produce a numbered, step-by-step implementation plan. Be specific:
- Which files to touch and what to change
- What functions/APIs to use
- Expected outcome of each step
- What to verify after each step

End your response with: PLAN READY
```

Wait for the agent to return. Extract the numbered plan.

### Phase 1b — Plan Critique

**When Phase 1 ran through ultraplan (the default): ultraplan's Stage 3 critic replaces this phase.** That critic is a coverage-and-facts audit (requirements→steps mapping + codebase claim verification in fresh context) and the planner-side model adjudicates its findings. Use the ultraplan critic brief, not the one below.

**Legacy path (ultraplan skipped, which should be rare):** run the critique below. It is never skipped — with no Fable tier available, a fresh-context peer-model critique is the only check that sits above the planner.

Spawn a **second, separate** Agent with `model: "opus"` (Opus 5.5) at the planner's effort (`high`, or `xhigh` when the planner ran at `xhigh`). This agent has no knowledge of the first advisor's reasoning — it sees only the task and the proposed plan.

```
TASK: [exact task description]
CONTEXT: [same context as Phase 1]
PROPOSED PLAN:
[numbered plan from Phase 1]

You are a critical reviewer seeing this plan for the first time. Find weaknesses before any code is written:
- Logical gaps or missing steps
- Wrong assumptions about the codebase, APIs, or system behavior
- Better or simpler approaches that were missed
- Security risks, edge cases, or failure modes
- Steps that are under-specified and will cause confusion during execution

End your response with one of:
CRITIQUE: ACCEPTED — the plan is solid, proceed as-is
CRITIQUE: IMPROVE — [numbered list of specific improvements; rewrite the affected steps]
```

If **CRITIQUE: ACCEPTED** → proceed to Phase 2 with the original plan.

If **CRITIQUE: IMPROVE** → merge the improvements yourself (session model) before proceeding. No need to re-run Phase 1.

---

## EXTREMELY CHALLENGING TASK PHASES

> **There is no higher tier to escalate into** — Fable is not available on this account, so Opus 5.5 at `xhigh` IS the ceiling for this work (`max` is not a step up on 5.5 agentic work: Terminal-Bench 4.0 peaks at `xhigh` (66.4%) and `max` scores lower (64.8%) at more cost; the docs call `max` "prone to overthinking"). The depth comes from the gates below, not from a bigger model. Do not attempt a Fable API call as a substitute: that is a paid call and is always banned.
>
> **Architecture critique (MANDATORY, never skipped):** after Phase 1a, spawn a fresh, separate `model: "opus"` (Opus 5.5) agent at `xhigh` depth to critique the architecture BEFORE Phase 1b component planning. This is the extreme tier's equivalent of the complex tier's Phase 1b, and on this account it is the single most valuable gate in the flow — it is the only thing standing above the strongest model you have.

### Phase 1a — Architecture (PLANNER_MODEL)

**Exploration first (ultraplan).** Same as the complex tier: run ultraplan Stage 0 + Stage 1 (three parallel explorers) before spawning the architect, and put the saved report PATHS into CONTEXT below. Ultraplan feeds this tier's architecture input; the tier's own structure (component planning + reconciliation) is unchanged, and the reconciled unified plan is written to the plan directory's PLAN.md.

Spawn an Agent with `model: "opus"` (Opus 5.5), instructed to reason at `xhigh` depth, using this brief:

```
TASK: [exact task description]
CONTEXT: [relevant files, constraints, prior attempts, errors]

This is a large, complex task. Your job is NOT to produce a detailed implementation plan — it is to decompose the task into clearly bounded components that can be planned independently.

Output:
1. A high-level architecture: what the solution looks like end-to-end
2. A list of COMPONENTS — each component must:
   - Have a clear name
   - Have a one-sentence description of its responsibility
   - List its inputs and outputs (what it receives from / hands off to other components)
   - List the files it will touch (no overlap with other components)
3. Any shared constraints or cross-cutting concerns all component planners must respect

Components must be file-isolated — no two components touch the same file.

End your response with: ARCHITECTURE READY
```

Extract the component list and their boundaries.

### Phase 1b — Parallel Component Planning (PLANNER_MODEL)

Spawn one Agent per component **in parallel** (single message, multiple Agent tool calls). Each agent receives only its component brief — no knowledge of other components' internals. Use `model: "opus"` (Opus 5.5) per planner at `high`: this is still planning, and planner quality is where the leverage is — the architecture above them already ran at `xhigh`. Do NOT cheapen these to Sonnet to save quota — the saving lands on the wrong side of the stack. Sonnet's place in this flow is Phase 2 execution against the frozen plan (with Haiku under it), not planning.

Brief per agent:

```
OVERALL TASK: [task description]
ARCHITECTURE CONTEXT: [the high-level architecture from Phase 1a]
SHARED CONSTRAINTS: [cross-cutting concerns from Phase 1a]

YOUR COMPONENT: [component name]
RESPONSIBILITY: [one-sentence description]
INPUTS: [what this component receives]
OUTPUTS: [what this component hands off]
FILES TO TOUCH: [file list for this component]

Produce a detailed, numbered step-by-step implementation plan for this component only. Be specific:
- Exact changes per file
- Functions/APIs/types to use
- Expected outcome of each step
- What to verify after each step
- Any assumptions you're making about the interface with other components

End your response with: COMPONENT PLAN READY
```

Collect all component plans.

### Phase 1c — Reconciliation (PLANNER_MODEL)

Spawn an Agent with `model: "opus"` (Opus 5.5) at `xhigh` to act as the manager that checks all plans fit together — this is a judgment role and does not get downgraded.

```
OVERALL TASK: [task description]
ARCHITECTURE: [from Phase 1a]
COMPONENT PLANS:
[paste each component plan in full, labeled by component name]

Your job is to verify the plans integrate correctly:
- Do the outputs of each component match the inputs expected by downstream components?
- Are there any conflicts, gaps, or duplicate work between components?
- Are shared constraints respected across all plans?
- Is the combined execution order correct — which components must finish before others start?

Output:
1. INTEGRATION ISSUES (if any) — numbered list with which components are affected and what needs to change
2. EXECUTION ORDER — the correct sequence or parallelization grouping for Phase 2
3. Final verdict:

RECONCILIATION: PASS — all plans integrate correctly, proceed to execution
RECONCILIATION: REVISE — [issues listed above must be addressed before execution]
```

If **RECONCILIATION: REVISE** → fix the flagged component plans yourself (session model), applying the manager's corrections. Then proceed to Phase 2 with the corrected unified plan.

If **RECONCILIATION: PASS** → proceed to Phase 2 with the execution order from the manager.

---

## SHARED PHASES (both tiers)

### Phase 2 — Execute (EXECUTOR: Codex solo lanes by default)

**Default: dispatch to Codex.** Turn the plan's bounded, code-heavy stages into complete headless specs and dispatch them as `do --solo` lanes (codex skill): Sol for anything with logic, Luna for mechanical modules. Each plan stage's files-to-touch and verify-criteria become the spec's scope and acceptance criteria. File-isolated components run as parallel lanes (one slug each).

**The session model keeps, and executes inline:** stages needing Adarsh's business/brand/voice context, multi-service wiring (Vercel/Slack/Linear/MCP), integration across lanes, and all git actions.

**Fallback (Codex usage exhausted or bridge unavailable):** dispatch each bounded plan stage to its own **`model: "sonnet"` subagent** at `medium` depth, one stage per agent, carrying that stage's files-to-touch and verify-criteria verbatim from the frozen plan. This is the cheap-worker lane and it is safe precisely because the plan is already frozen and critiqued — the worker makes no design decisions. Each Sonnet worker scopes its own narrow legwork (sweeps, test runs, mechanical edits) and shards it to `haiku-worker` only after it passes the fable-mode pre-dispatch checklist, then runs the Sonnet edit-review gate on any Haiku edits before reporting its stage done. Run it under the fable-mode protocol's stage gates. Only execute inline yourself when the stages are not cleanly separable into bounded specs, or when a stage falls into the session-model-keeps list above.

**Parallel execution (situational):** provably file-isolated stages with no ordering dependency run as parallel Codex lanes (or parallel tool calls for inline work). When in doubt, sequential.

After completing, note:
- Files changed
- Commands run / outputs seen
- Any deviations from the plan and why
- Any remaining concerns

### Phase 3 — Review (REVIEWER = whoever did NOT execute)

- **Codex executed (default)** → spawn an Agent with `model: "opus"` (Opus 5.5) at `high` (`xhigh` for critical scope, the extreme tier, or an escalated task) on the full changeset (Codex lane diffs plus any integration/wiring the session model added inline per Phase 2) using the brief below. This is a FULL-depth review (not a light gate — see the codex skill's note reconciling the two), and it IS the solo lane's gate.
- **Sonnet subagents or the session model executed** → reviewer must differ from the executor AND run in fresh context, and must never be a cheaper model than the executor. Pick by WHY Codex didn't execute:
  - **Codex available, you chose not to use it** → Codex Sol reviews (`review`/`uncommitted` mode, codex skill).
  - **Codex unavailable (the reason you executed without it)** → Codex cannot review either; spawn a fresh-context `model: "opus"` (Opus 5.5) reviewer at `high` (`xhigh` when critical or escalated) with no knowledge of your execution reasoning. Fresh context is the floor; a different vendor is the bonus when one is available.
  Never review your own execution in the same context and call it the review. Never let a Sonnet worker review its own or another worker's diff — review is the phase that buys the quality back, and it always goes up the stack, never sideways.

Review brief (shared fable-mode review contract — keep in sync with fable-mode stage 4):

```
ORIGINAL TASK: [task description]
PLAN THAT WAS EXECUTED: [the final unified plan]
CHANGES MADE: [files modified, key changes, commands run]
CURRENT STATE: [build status, test results, any errors or concerns]

You are reviewing this diff with fresh eyes.
Report EVERY issue you find, including ones you are uncertain about or consider
low-severity. Do not filter for importance or confidence here — the caller filters
downstream. Coverage over filtering: better to surface a finding that gets filtered
out than to silently drop a real bug.
- Is the task fully done against the plan's done-criteria?
- Bugs, edge cases, or failure modes missed?
- Does the implementation integrate correctly end-to-end?
For each finding, give confidence (high/medium/low) and severity (high/medium/low).

End your response with one of:
VERDICT: PASS — work is complete and correct
VERDICT: REVISE — [numbered findings, each with confidence + severity]
```

### Loop logic

- **PASS** → exit the loop, summarize what was done, hand control back to user
- **REVISE** → filter the findings (fix confirmed correctness issues, skip nits — same as fable-mode stage 4), apply fixes (Phase 2 again), then re-review the touched paths (Phase 3)
- After 3 total iterations with no PASS → stop, report the reviewer's remaining issues to the user, and ask how to proceed
- Never go back to Phase 1 (replanning) unless the reviewer explicitly says the plan itself was wrong

---

## Model switch instructions

If the user requests different role models, edit the **Model Configuration** block above (`PLANNER_MODEL` / `EXECUTOR` / `FALLBACK_EXECUTOR` / `REVIEWER`) AND the `model:` parameter in the matching Agent calls, keeping each phase's ROLE straight:
- **Planner** spawns (always Opus 5.5): Phase 1 (complex), Phase 1a + Phase 1b + Phase 1c (extreme tier is all planning/reconciliation).
- **Critic** spawns (always Opus 5.5 at the planner's effort — `high`, or `xhigh` on the extreme tier — always run): the COMPLEX-tier Phase 1b Plan Critique, and the extreme-tier architecture critique. These are NOT planner calls — do not retarget them to the planner model.
- **Downgrades only ever apply to the EXECUTOR row.** Planner, critic, and reviewer do not get cheapened to save quota; that is the whole economic argument this flow rests on.
- **Reviewer** spawn: Phase 3.
Keep the prose and the spawns in sync.
