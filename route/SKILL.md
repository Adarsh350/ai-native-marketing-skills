---
name: route
description: |
  Route a task to the right installed skills, subagents and MCP tools, and rebuild a
  rough prompt into a polished one with the routing baked in per task. Use when Adarsh
  runs /route, asks "which skill should handle this", "what should I use for X",
  "rebuild/polish this prompt", "add the right skills to this", or hands over a
  multi-part job whose pieces clearly want different capabilities. Returns the routing
  and the prompt; it does not execute the work.
---

# Route

Pick the right capability for a task, and hand back a prompt with that routing written
into it. Adarsh has 120+ personal skills plus plugin and MCP capability; the session
listing shows **names without descriptions**, so anything whose name doesn't announce
its job never fires on its own. This skill closes that gap on demand. `DIGEST.md`
beside this file closes it passively every session — read it first.

Deliver the routing, then stop. Adarsh runs the prompt himself.

## 1. Find the real task

Read the request and name the goal behind it, not just the stated ask. Look things up —
memory, project files, the repo — rather than asking. Split multiple tasks and order
them by dependency.

Ask only when two readings lead to materially different routing, and ask once, batched.
Everything else gets a sensible default marked `[?]` inline in the delivered prompt.
A held-back prompt costs more than a wrong default that is visibly flagged.

## 2. Route each task

Read `DIGEST.md` first — it carries the tie-break rules for the collision clusters
(design, SEO, voice, planning, review), which is where routing actually goes wrong.
Then check the live session listing for exact registered names. Never emit a name that
isn't in the current listing.

Source candidates in this order: **installed Skill → subagent → MCP tool**.
Verification-shaped work ("check this", "confirm it works", "profile this") goes to a
subagent, not a skill — an independent context is the whole point of that shape.

Narrow before ranking: by stack/platform first (this cuts hardest), then by task shape
(build / refine / review / plan / verify), then rank what survives.

**Report the funnel and the runners-up. Do not stop to ask.** Show what was considered
and why each lost — that is what makes the routing overrulable. A blocking question per
task turns the safeguard into a toll booth, and Adarsh's standing rule is to state the
plan and execute. Ask only when a pick is genuinely contested *and* the choice changes
the shape of the work.

"None needed" is a real answer. Forcing a skill onto straightforward work in a
well-patterned codebase makes the output worse.

## 3. Tier, model and effort

Two independent decisions, in this order. **Tier first** — trivial / simple / complex /
extremely complex decides how much machinery the task earns, and that classification comes
from `advisor` and `fable-mode`, not from here. Skill choice is the second axis and never
overrides the first: naming five skills does not make a task complex, and a complex task
routed to `advisor` runs `ultraplan`/`do` inside it rather than as separate picks.

Take the routing table from `fable-mode` — do not restate model names, tiers, or
pricing here. A copied capability table is stale the week a model ships, and this skill
should point at the live one, not fork it.

Tag each task `[model: <id> | effort: <level>]`. The tag **binds** on a subagent task,
which takes its own model and effort. On directly-run work it is **advisory** — one
message runs on one model — so a tag that differs from the task before it is a lie
unless the prompt physically stops there. Tag and segment boundary are one decision.

## 4. Deliver

One fenced block per segment. Three things open a boundary; task count alone opens
nothing:

- **A model change, or an effort change of two rungs or more.** Close with
  `Stop here. Switch this session to <full-model-id> at <effort>, then paste the next block.`
  and hand over the next block. Subagent tasks never force a stop.
- **A finding that would rewrite what follows** — the end of a diagnosis, audit, or
  spike. Close with `Report back with: <the results that decide the next segment>. Then re-run /route with those results.`
  and do **not** pre-write the next block. Past five tasks, assume one of these exists.
- **An irreversible or outward-facing step** needing approval before it runs.

Separate blocks, never stop-markers inside one — a session handed the whole instruction
set runs straight past a line telling it to wait.

Lead with a model plan above the first block (segment → model → effort, session count in
the heading). One model throughout? Say it in a line instead of drawing a one-row table.

### Prompt body rules

- **Open with the self-invocation line**, verbatim: `As you reach each task below, invoke the skill named in it via the Skill tool before doing that task's work. The /names are instructions to you, not decorative text.` Pasting doesn't fire slash-command autocomplete and only one slash command can lead a message, so a multi-task prompt cannot be UI-tagged. Repeat the line in every segment. Omit it entirely when no task names a skill.
- **Say why, once.** One sentence on what the work is for. This is the only line exempt from the pruning test below.
- **Point, don't paste.** Reference files by path; never copy their contents into the prompt. A copied fact forks from its original and ages. Anything drawn from memory gets `as of <date>, verify`.
- **No context preamble by default** — the prompt is usually pasted back into the same conversation. Carry a context block only for a fresh-session paste, or for a fact that is costly to get wrong and not inferable. A segment after a model switch is a fresh paste by definition.
- **One paragraph, one unbroken line.** A paste box reflows text with no newlines; hard-wrapped text keeps its breaks and wastes half the box.
- **Structure beats emphasis.** Hard constraints go in a `<constraints>` block, not bold prose. Where format or tone is the deliverable, one `<example>` steers harder than a paragraph describing it.
- **Every agent task names its artifact.** State what evidence must come back — screenshots at every breakpoint, before/after numbers with method, actual command output, `file:line` plus a repro. Write in that "verified" with nothing attached is a failed task, and that findings come back verbatim including failures. Mark independent tasks parallelizable, except where they touch the same files.
- **Write no self-verification language.** "Double-check your answer", "re-verify before responding", "include a verification step" all trigger redundant verification and buy nothing. The fresh-context review below is the check.
- **Success criteria are mandatory.** A prompt with no definition of done isn't polished.
- **Keep Adarsh's voice.** Polish what he wrote; don't add requirements he never implied.
- Prune every other line against **"would the task go wrong without this?"**

### Standing rules

- Tasks that write or modify code get **one** fresh-context review appended as a sub-step
  of that task — `/ultrareview`, `/pr-review-loop`, or the `reviewer` subagent. Never two,
  never a self-check. Pure content, design, research or planning tasks don't get one.
  **Exception: a task routed to `advisor` already carries its review as Phase 3 — append
  nothing.** Stacking one here is the one way this skill can actively damage the tier
  system it sits on top of.
- Tasks producing a plan or spec render it as a commentable HTML artifact via the Artifact
  tool, not a bare `.md` — submitted comments become revisions to the same URL.
- Bound the work in three sentences: deliver at the scope asked and flag a better approach
  rather than quietly widening; delegate only for genuinely independent sizeable tracks and
  never to double-check the session's own work; local reversible edits proceed, anything
  destructive or outward-facing asks first.

## Close with

A **Routing** table (task → capability → why, with the runner-up and why it lost), then
**Flags** for anything needing auth, disconnected, or carrying a setup precondition.
Then stop.

## Degrading

What the prompt routes *to* thins out when capability is missing — fewer skill lines,
structure and tags and criteria intact. What this skill *does* never stops. Name every
substitution in Flags; an unflagged fallback is indistinguishable from the feature
working.

If `DIGEST.md` is stale — a skill you want isn't in it, or a name in it no longer
resolves — run `node ~/.claude/scripts/route-audit.mjs` and fix the map.

## Keeping this current — the loop that stops it rotting

The map is hand-authored judgment, so it decays by default. Three mechanisms stop that,
and the second is the one that compounds.

**1. Drift (structural).** `route-audit.mjs` catches skills installed but unindexed, and
names indexed but uninstalled. Runs weekly via the `ClaudeRoutingHealth` scheduled task.

**2. Misses become fixtures (behavioural) — do this every time.** When routing goes wrong
in real work — the wrong skill fired, or none did when one should have — that is not a
one-off to correct and forget. Add a fixture to `~/.claude/eval/route-fixtures.jsonl`
capturing it, with `"source": "miss-YYYY-MM-DD"`, then fix `DIGEST.md`, then re-test just
that case with `node ~/.claude/scripts/route-eval.mjs --only <id>`. The fixture file is
simultaneously the incident log and the regression suite: every routing mistake you make
once becomes a test that fails forever after if the map ever loses that ground. This is
the mistake-log rule from CLAUDE.md, applied to routing.

**3. Score (empirical).** `route-eval.mjs` runs every fixture twice through headless Haiku
— digest on, and with `ROUTE_DIGEST_OFF=1` for the names-only baseline — and appends to
`route-history.jsonl`. Haiku deliberately: weak priors mean a hit is attributable to the
map rather than to the model already knowing. A regression against the previous run is
reported by name. Baseline 2026-08-02, majority-of-3 over 90 calls: **15/15 with the digest, 8/15 without (+47pp)**.

When a fixture fails in *both* arms, suspect the fixture before the map — an ambiguous
prompt or an `expect` pattern that is too narrow. When it fails only with the digest on,
the map is actively steering wrong, which is worse than a gap and gets fixed first.
