---
name: ultraplan
description: Local recreation of Claude Code's cloud /ultraplan — clarifying-question gate, three parallel explorer agents with independent contexts and adaptive briefs, plan synthesis to a persistent PLAN.md artifact, always-on fresh-context critic with a recorded critique log, and inline-comment revision. Mandatory planning stage for any complex, very complex, or extremely complex task, regardless of session model.
---

# Ultraplan (local) — v2

Recreates the cloud `/ultraplan` architecture with the local Agent tool: parallel exploration with **independent contexts** (explorers never see each other's findings, which prevents convergence), synthesis into one detailed plan saved as a **file artifact**, and a **critic that did not write the plan** (avoids self-anchoring). Plan-billed subagents only — never an API call.

## When to run

- Any task classified **complex or above** by the advisor skill's tier definitions (3+ files, unfamiliar API, unclear root cause, architectural, expensive to undo). Use the advisor's SIMPLE/COMPLEX/EXTREMELY-CHALLENGING criteria verbatim — don't redefine them here.
- User says "ultraplan", "/ultraplan", or asks for a deep/thorough plan.
- **Skip** for simple tasks — a 3-agent fan-out on a one-file fix is ceremony, not planning.

## Stage 0 — Requirements freeze + ambiguity gate (session model, no agents)

1. **REQUIREMENTS** — numbered list of everything the finished task must do, in your own words. This exact list goes to the critic; the plan is judged against it, so make it complete now.
2. **KNOWN CONTEXT** — constraints, prior attempts, errors, matching domain landmines (MEMORY.md domain section + the repo's `agent_docs/mistakes.md` — paste them in; don't make explorers rediscover them).
3. **Ambiguity gate** (the real ultraplan asks clarifying questions before planning — so do we): if a requirement has a genuine unknown only the user can resolve (product decision, missing vault context, two materially different readings), ask NOW via AskUserQuestion — before any agent spawns. Asking costs seconds; replanning costs the whole run. If the session is autonomous/non-interactive, don't block: add an **ASSUMPTIONS** block to the requirements and proceed — the critic checks assumptions too, and the user reviews them with the plan.
4. **Pick the fan-out mode** (Stage 1) and announce: "Running ultraplan (<mode>): 3 parallel explorers, ~3–6 min to a critiqued plan."
5. **Create the plan directory**: `agent_docs/plans/<yyyy-mm-dd>-<slug>/` in the repo (gitignored or committed per repo convention; create `agent_docs/` if absent). No repo → use the session scratchpad. Everything below persists here — the plan must survive compaction and be reusable by later sessions and Codex lanes.

## Stage 1 — Parallel explorers (3 agents, one message)

Spawn all three in a SINGLE message so they run in parallel. Every Agent call names its `subagent_type` and `effort` explicitly, plus `model` for the Sonnet engine — never on `Explore`, whose frontmatter pins the full Haiku ID that a per-call `model` would override. Subagents do not inherit session effort. Two engines, both read-only:
- **Haiku lookup explorer** — `subagent_type: "Explore"` (pinned to Haiku 5.5 at `medium`). Only for explorers marked *Haiku* below, and only when you can write **4–8 concrete lookup questions**, each with an explicit directory/glob scope and an answer shape (`file:line — fact`, or a fixed table). That brief must pass the fable-mode Haiku pre-dispatch checklist. If you can't write the questions that narrowly, the explorer needs judgment — use the Sonnet engine.
- **Sonnet judgment explorer** — `subagent_type: "Plan"`, `model: "sonnet"`, `effort: "medium"`. For explorers marked *Sonnet* below: anything that weighs risk, proposes an approach, or decides what matters.

Each gets ONLY its own brief — no shared findings, no cross-references. Every brief carries: the task description, KNOWN CONTEXT, **task-specific questions you write for that explorer** (2–4 for a Sonnet explorer, 4–8 lookups for a Haiku one) (the static dimension is the skeleton; the tailored questions are what make the report land), a report shape ("rank most-important-first with file:line anchors; aim for ≤300 lines, but this is a bloat guard, not a findings limit — if a real finding needs line 301, include it and trim prose instead"), and `End with: REPORT READY`. Haiku explorer briefs use the contract's ≤40-line / ≤2K-token RETURN cap instead of the 300-line guard.

**Pick ONE mode in Stage 0:**

**Mode D — Dimensional (default: approach roughly known, codebase understanding is the bottleneck):**
- **Explorer A — SYSTEM** (*Haiku*). Facts only, as lookups: the entry points, the call chain from X to Y, where the behavior the task touches lives, the naming and code conventions in the touched directories. No synthesis of how the system works — that is the planner's job.
- **Explorer B — CHANGE SURFACE** (*Haiku*). Every file that must change or be created (`file — what changes`), and the existing helpers, utils, types and similar past implementations to reuse or mirror (`file:line — what it does`).
- **Explorer C — RISK** (*Sonnet*). What could make this fail or bite later: edge cases, hidden dependencies and callers, test/build/deploy implications, security and trust boundaries, migration/data concerns, recorded gotchas.

**Mode C — Competitive (the APPROACH itself is genuinely uncertain — architectural forks, multiple plausible designs):** three scouts (*Sonnet*) each get the same brief — "propose and justify a complete approach: shape of the solution, key files/components, main risks, why this beats the obvious alternatives" — and independently attempt the problem. Independent contexts make them diverge; synthesis compares and picks or merges. Use sparingly: if you can already name the right approach, Mode D's evidence-gathering is worth more than three opinions.

**Mode G — Greenfield (little or no existing code to map):** Explorer A (*Haiku*) researches **prior art** (existing skills in `~/.claude/skills/`, templates, libraries, services that already solve parts of this — the don't-reinvent rule as a research brief; WebSearch allowed). Explorer B (*Sonnet*) maps the **target structure** (what files/components the build needs, informed by the stack defaults). Explorer C (*Sonnet*) stays RISK, aimed at integration/deploy/env landmines.

Wait for all three. As each returns, **save its report verbatim to the plan directory** (`explorer-A.md` etc.) — explorers can't write files, so the orchestrator does. If one fails to spawn — or a Haiku explorer returns BLOCKED or mostly `not found` — rerun that brief on the Sonnet engine (never re-run it on Haiku) or run it yourself inline with Grep/Read/WebSearch. Never skip a dimension.

## Stage 2 — Synthesis (the planner)

**Who plans:** this is advisor Phase 1 — spawn a `model: "opus"` (Opus 5.5) planner at `effort: "high"` (`xhigh` for the advisor extreme tier, critical scope, or an escalation entry — on 5.5 `max` scores below `xhigh` on agentic coding). (Fable is not available on this account; Opus 5.5 is the ceiling, which is why Stage 3's critic below always runs.) The session is Sonnet 5.5, so the planner adds the stronger model and more depth in a clean context that reads the reports itself. Never spawn a planner below the session model, so never a Sonnet planner. Its brief carries the task, REQUIREMENTS, KNOWN CONTEXT, and the plan-directory **paths** to the three reports — the agent Reads them itself. Don't paste three full reports into a brief.

Write the output to `PLAN.md` in the plan directory, containing in order:

1. **Approach** — 2–4 sentences: the shape of the solution and why, referencing explorer evidence (Mode C: which scout's approach won, or how they merged, and why the losers lost).
2. **Numbered steps** — each with: files touched, exact change, functions/APIs/types used (prefer the reuse inventory — reused code beats new code), expected outcome, and what to verify after the step.
3. **Risk handling** — every Explorer C risk mapped to the step that addresses it or explicitly marked accepted-with-reason. No silent drops.
4. **Verification plan** — how the whole change is proven working end to end (build, tests, real flow), per the verify-before-handoff rule.
5. **Assumptions** — carried from Stage 0, updated with anything explorers resolved.

For **extremely complex** tasks, the synthesis output is instead the advisor's Phase 1a architecture (component decomposition), with the report paths as its CONTEXT; the advisor's Phase 1b/1c parallel component planning + reconciliation then run as designed, and the reconciled unified plan is what lands in `PLAN.md`. Ultraplan replaces WHAT feeds the architecture, not the extreme tier's structure.

## Stage 3 — Critic (always runs, fresh context)

Spawn ONE read-only agent (`subagent_type: "Plan"`, `model: "opus"` (Opus 5.5) at the planner's effort — `high`, or `xhigh` when the planner ran at `xhigh`; the critic never runs below the planner's model or effort) that has never seen the planning reasoning and does NOT get the explorer reports — it verifies claims against the code itself, which is the point:

```
REQUIREMENTS + ASSUMPTIONS: [Stage 0 list, verbatim]
KNOWN CONTEXT: [Stage 0 context]
PROPOSED PLAN: [PLAN.md path — read it]

You are a critic seeing this plan for the first time. Do not rewrite it. Check:
1. COVERAGE — does every numbered requirement map to a plan step? List any requirement with no step.
2. FACTS — verify the plan's claims about the codebase (files, functions, APIs it names) by reading the code. Flag anything that doesn't exist or works differently than the plan assumes.
3. ASSUMPTIONS — flag any listed assumption that is actually checkable right now, and check it.
4. GAPS — missing steps, wrong ordering, under-specified steps that will cause confusion during execution.
5. SIMPLER PATH — is there an obviously smaller approach that meets the same requirements?

End with one of:
CRITIQUE: ACCEPTED — plan covers all requirements and its codebase claims check out
CRITIQUE: IMPROVE — [numbered, specific findings only]
```

The critic **always runs** — it is a coverage-and-facts audit in fresh context, not a judgment contest, and with Opus 5.5 as the planning ceiling it is the only check that sits above the plan. The **planner-side model adjudicates**: merge findings that are real coverage gaps or factual errors; reject style opinions with one line of reasoning. Then append a **Critique log** section to `PLAN.md`: each finding → `merged` / `rejected: <one-line reason>`. One critic pass only — no critique loops.

## Stage 4 — Deliver + revise

- In plan mode → present the final plan via ExitPlanMode. Otherwise → present it (with the PLAN.md path) and wait for approval per the plan-first rule.
- **Revision protocol** (mirrors the cloud version's inline-comment iteration): user feedback on specific sections → revise those sections in place and re-present. Re-run explorers ONLY if the feedback reveals missing facts; re-run the critic ONLY if requirements changed. Never a full rerun for a section edit.
- On approval, hand off to normal execution routing — advisor Phase 2 (each Codex `do --solo` spec cites the PLAN.md steps and path it implements; Codex out → one Sonnet 5.5 subagent at `medium` per bounded stage). The plan is the contract: execution deviations get noted in `PLAN.md` as they happen, per advisor Phase 2.

## Boundaries

- Explorers are read-only; nothing outside the plan directory is modified until the plan is approved.
- Don't exceed 3 explorers; a missing dimension means widening a brief, not adding a fourth agent. <!-- ponytail: 3 is the cloud design; widen briefs first if plans keep missing a dimension -->
- Total agent budget per run: 3 explorers + ≤1 planner + 1 critic. Revisions reuse the budget only where the protocol above allows.
