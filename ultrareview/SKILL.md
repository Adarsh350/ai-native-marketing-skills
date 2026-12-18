---
name: ultrareview
description: Local recreation of Claude Code's cloud ultra review (/code-review ultra) — parallel reviewer agents with independent contexts and different lenses, risk-scaled fleet size, repo REVIEW.md/CLAUDE.md-aware briefs, merged and deduped findings, an adversarial fresh-context verification pass with runnable reproduction and 0-100 confidence scoring, and a ranked ReportFindings delivery plus a persistent review artifact. Runs when Adarsh asks (ultrareview / ultra review / deep review); auto-runs ONLY for very-high-impact or extremely challenging changes, and announces before spawning.
---

# Ultrareview (local) — v2

Recreates the cloud ultra-review architecture with the local Agent tool: parallel reviewers with **independent contexts** (they never see each other's findings, which prevents convergence on the same obvious bugs), merge + dedupe, then a **verifier that did not write the findings** and must prove each one against the code — by reproduction where possible — before it reaches the user. The cloud version's measured edge is signal, not volume (<1% false positives via verification); every rule below serves that. Plan-billed subagents only — never an API call, and NEVER the billed cloud `/code-review ultra` (that stays user-triggered in the CLI).

## When to run

- Adarsh says "ultrareview", "/ultrareview", "ultra review", or asks for a deep/thorough review.
- **Auto-run only if BOTH hold**: (a) the change is very high impact (auth, payments, data migration/loss risk, security boundary, prod infra, outbound-send logic) or extremely challenging (advisor's EXTREMELY-CHALLENGING tier), AND (b) you announce it first with a time estimate (~4–8 min) before spawning anything. Everything else gets a normal review (built-in `/code-review` or one `reviewer` subagent) — a multi-agent fan-out on a routine diff is ceremony.
- **Eligibility pre-check**: if the diff is only lockfiles, generated code, vendored deps, or formatting, say so and stop — nothing to review.
- Works on any session model. When invoked, this replaces the "non-executor reviews" step of the advisor team flow; don't run both. Lenses and the verifier run on Opus — review never runs below the model that executed. This is the **escalation review tier**: regular reviews (advisor Phase 3, fable-mode stage 4) run one Opus 5.5 reviewer at `high`; ultrareview is what you reach for when that isn't enough ("deep review", a review that has already missed something, or a very-high-impact change per the auto-run rule above). Critical scope's mandatory `xhigh` review is satisfied by ONE Opus 5.5 reviewer at `xhigh`; ultrareview is the step above that, not a requirement.

## Stage 0 — Scope + context pack (orchestrator, no agents)

1. **Resolve the review target**, first match wins:
   - explicit PR number → `gh pr diff <n>` + `gh pr view <n>` (gh at `C:\Program Files\GitHub CLI\gh.exe`; see domain_powershell_gh.md before composing args)
   - current branch ahead of main → diff vs merge-base (`git diff $(git merge-base main HEAD)`), plus uncommitted/staged changes (cloud ultra scope)
   - dirty working tree → `git diff` + `git diff --staged` + untracked files
   - user-named files/paths → those files in full
   - none of the above → say there's nothing to review and stop.
2. **Gather review guidance**: Read the repo's `REVIEW.md` (repo root, if present) and `CLAUDE.md` files covering the changed paths. `REVIEW.md` is injected VERBATIM into every agent brief as the highest-priority instruction block — it can redefine severity, cap nits, and add skip rules, and it wins over this skill's defaults. `CLAUDE.md` rules make newly introduced violations reportable at Nit severity — including the reverse direction: a change that makes a CLAUDE.md statement stale is a finding too.
3. **Size the fleet**: <~40 changed lines → 1 reviewer (all lenses merged) + verifier. Normal → 3 lens reviewers + verifier. >~1,500 changed lines → partition files into 2–3 territories and give each lens reviewer its territory list explicitly plus a shared "cross-territory seams" note (interfaces between the partitions are where partition-blind reviews miss bugs); may add up to 2 extra territory reviewers (5 max). Budget follows the problem's risk and size, mirroring the cloud's 5–20 scaling within local quota sanity.
4. **Re-review check**: if `agent_docs/reviews/` already has a report for this branch, this is a convergence round — reviewers get the prior findings list as "already reported; check ONLY whether these are now fixed, and hunt NEW Important-severity issues; suppress new nits" (stops review round seven on style).
5. **Create the review directory** `agent_docs/reviews/<yyyy-mm-dd>-<slug>/` (no repo → session scratchpad) and write `review-brief.md`: what the change is supposed to do (PR body, commit messages, or conversation), the changed-file list, the diff itself if under ~500 lines (else how to regenerate it), the REVIEW.md/CLAUDE.md guidance, and matching domain landmines or `agent_docs/mistakes.md` entries — reviewers shouldn't rediscover known gotchas.
6. Announce: "Running ultrareview: N parallel reviewers + verification pass, ~4–8 min."

## Stage 1 — Parallel reviewers (`reviewer` agents, one message)

Spawn all reviewers in a SINGLE message so they run in parallel. `subagent_type: "reviewer"` (read-only). Each gets ONLY its own brief — no shared findings. Every brief carries: the review-brief path (agent Reads it), the repo root, an instruction to **read the surrounding code, not just the diff** (callers of changed functions, sibling branches, the tests that cover the area, `git log`/`git blame` on suspicious hunks for intent), a **report-everything instruction** ("report every issue you find, ranked most-severe first — do NOT self-censor to high-severity only, do NOT be conservative, do NOT cap your own list; Stage 3's verifier is the filter, not you"), the finding format and exclusion list below, and `End with: REVIEW READY`.

> Why no findings cap: on Opus (measured on Opus 5; holds for the Opus 5.5 reviewers this skill now spawns) a "≤N findings" or "only report important issues" instruction is obeyed literally and measurably suppresses real bugs — its extra findings are mostly real, not false positives. Volume is filtered downstream by the exclusion list (Stage 2) and the adversarial verifier (Stage 3), never by asking a reviewer to hold back.

> **Effort split — reviewers do NOT run at xhigh.** Spawn Stage 1 reviewers at `model: "opus"` (Opus 5.5) at `medium`/`high` (state `effort` explicitly — with none, the spawn takes `modelSettings`' `high`), never xhigh. Measured on Opus 5 code review (not yet re-measured on 5.5, so treat it as holding), xhigh caught *fewer* known issues than lower effort (55.2% vs 61.1%) while producing ~4x the nitpicks: it trades coverage for precision. Stage 1 is the coverage stage, so it runs lower; Stage 3's verifier is the precision stage and is where xhigh belongs. Raising reviewer effort to "be more thorough" makes this skill worse, not better.

- **Reviewer A — CORRECTNESS.** Logic errors, broken edge cases (empty/null/zero/unicode/concurrency), regressions in callers of changed code, API misuse, off-by-ones, error paths that swallow or corrupt state. The question: "what input or state makes this produce the wrong answer or crash?"
- **Reviewer B — SECURITY & DATA.** Trust boundaries and input validation, injection, authz/authn gaps, secrets in code or logs, data loss or irreversible writes, race conditions on shared state, unsafe defaults. Also: anything that violates the repo's hard rules (no secrets in git, no surprise-cost API calls).
- **Reviewer C — DESIGN & COVERAGE.** Needless complexity or duplication (an existing helper a few files over already does this), dead code, wrong-place fixes (symptom patched in one caller when the shared function is the root cause), performance traps on the hot path, and test coverage: which findings-worthy behaviors have no test that would catch them.

**Finding format (all reviewers):** `file:line — one-sentence defect — concrete failure scenario (inputs/state → wrong output) — severity — confidence 0–100 — category slug`.

**Severity taxonomy (cloud-aligned):** 🔴 **Important** = a bug that should be fixed before merging. 🟡 **Nit** = worth fixing, not blocking (CLAUDE.md violations live here by default). 🟣 **Pre-existing** = a real bug in touched code that this change did NOT introduce — report it tagged, never silently drop it, never inflate it to Important.

**Exclusion list (do not report):** pedantic nitpicks; anything a linter, formatter, or type-checker in CI already catches; code with an explicit lint-ignore comment; "looks like a bug but isn't" without a concrete failure scenario; general quality opinions not backed by REVIEW.md/CLAUDE.md; pre-existing issues in files the diff doesn't touch.

Wait for all. If one fails to spawn, run its lens yourself inline — never skip a lens.

## Stage 2 — Merge + dedupe (orchestrator)

Combine the reports. Same defect found by multiple lanes → keep one entry, highest severity, note the corroboration. Drop anything on the exclusion list that slipped through and anything with no failure scenario. Write the candidate list to the review directory (`candidates.md`) — findings only, none of the reviewers' reasoning or confidence chatter beyond the scores.

## Stage 3 — Verification pass (1 fresh-context agent, always runs)

Spawn ONE `reviewer` subagent that gets ONLY `candidates.md`, the repo root, and the scratchpad path — not the reviewer reports. This is the precision stage, so this is the one agent that runs at `xhigh` (`model: "opus"`, `effort: "xhigh"`). Its stance is adversarial: **assume each finding is wrong until the code proves otherwise.**

```
CANDIDATE FINDINGS: [candidates.md path — read it]

For EACH finding, read the actual code and trace the claimed failure path. When reading
alone can't settle it, REPRODUCE it: write a minimal throwaway script or test in the
scratchpad (never inside the repo), run it against the repo read-only, and observe.
No package installs, no network, no env secrets — if reproduction needs those, say so
and fall back to trace-based judgment. Then assign a FINAL confidence score 0–100
(0 = false positive, 50 = real but unproven, 80 = highly confident and important,
100 = reproduced) and a verdict:
- CONFIRMED — traced or reproduced end to end; happens with the stated inputs. (score ≥80)
- PLAUSIBLE — could not fully trace, could not disprove. Say exactly what's missing. (50–79)
- REJECTED — the code already handles it, the scenario can't occur, or the claim
  misreads the code. One-line reason. (<50)
Corroboration by multiple reviewers is NOT evidence. Only the code is evidence.
End with: VERIFICATION READY
```

The orchestrator adjudicates rejections: a REJECTED finding stays dead unless you can yourself point at the code line that proves the verifier wrong. One verification pass only — no loops.

## Stage 4 — Report

- **Persist first**: write `REVIEW.md` into the review directory — scope, every candidate with its verdict, confidence, and verification reasoning. This is what makes re-review convergence (Stage 0.4) and Codex handoffs work; it survives compaction.
- Deliver via the **ReportFindings tool**, one call: CONFIRMED findings first (Important before Nit before Pre-existing), then PLAUSIBLE with their verdict set, `level: "xhigh"`. Prefix each summary with its severity marker (🔴/🟡/🟣). **Cap nits at 5** — mention the rest as "plus N similar" in prose. Empty array if nothing survived — say so plainly; a clean ultrareview is a real result, not a failure.
- Prose summary opens with a one-line tally — `2 important, 1 nit, 1 pre-existing` or `no factual issues` — then what was reviewed, what the top finding means, and one line per verification rejection (Adarsh sees only the survivors otherwise).
- **`--comment`** (PR target only): also post surviving findings as inline PR review comments via gh, file+line anchored, severity marker leading each. **`--fix`**: apply CONFIRMED findings only, after reporting, then re-report with `outcome` set. Default: **fix nothing.**

## Boundaries

- Reviewers and verifier never modify the repo; verifier repro scripts live in the scratchpad only.
- Fleet budget per run: 1+1 (small) / 3+1 (normal) / 5+1 (large-diff territories) — never more; a missed area means widening a lens brief next time, not adding agents. <!-- ponytail: mirrors ultraplan's cap philosophy, scaled like the cloud fleet -->
- REVIEW.md in the repo outranks this skill's defaults wherever they conflict; this skill outranks reviewer instinct.
- Never invoke the cloud `/code-review ultra` yourself — it's billed and user-triggered only. This skill IS the local answer to it.
