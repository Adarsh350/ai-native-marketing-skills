---
name: pr-review-loop
description: Iterative PR review loop. Runs the built-in code-review skill, triages findings into must-fix vs optional, fixes all must-fix issues, then re-reviews until zero must-fix findings (cap 3 cycles). Invoke when the user says "review this PR and fix it", "iterate on PR until clean", "review and apply fixes", or wants a thorough review with fixes applied. Never merges — that is always the teammate's action.
---

# PR Review Loop

Orchestrates the built-in `code-review` skill in a fix→re-review cycle until the diff is clean of must-fix findings, or surfaces the remainder after 3 cycles.

---

## Step 0 — Gate checks

Before reviewing:
1. **Iyara vs client gate** — if Iyara repo, confirm: never merge (teammate holds Vercel Pro and does the merge; this is non-negotiable per workflow rules). If client repo, confirm merge policy before proceeding.
2. **Branch check** — confirm you are on the correct branch, not main. Check if the last PR is open or merged; if merged, this loop should target a new branch (per the "commit: check PR merged first" workflow).
3. **Diff scope** — run `git diff main...HEAD` (or `git diff [base-branch]...HEAD`) to confirm a diff exists. If the diff is empty, stop and report.

---

## Step 1 — First review pass

Invoke the built-in `code-review` skill on the current diff:

```
/code-review
```

Collect all findings.

---

## Step 2 — Triage findings

Classify each finding:

**Must-fix (correctness and safety — fix these):**
- Logic bugs or incorrect behavior
- Security vulnerabilities (XSS, injection, exposed secrets, missing auth)
- Type errors or broken contracts
- Missing error handling at system boundaries (user input, external APIs)
- Broken or missing tests for changed behavior

**Optional (quality — leave for the user to decide):**
- Style, naming, or formatting preferences
- Simplification opportunities that don't affect correctness
- Comments, docs, or refactors beyond the task scope

If there are zero must-fix findings after the first review, skip to Step 5.

---

## Step 3 — Fix all must-fix findings

Fix each must-fix issue surgically. Do not refactor beyond the fix. Do not touch optional findings unless they are trivially co-located with a must-fix change.

Note every fix: file changed, what changed, why.

---

## Step 4 — Re-review

Re-invoke `code-review` on the updated diff:

```
/code-review
```

Re-triage. If zero must-fix findings remain → proceed to Step 5. If must-fix findings remain → return to Step 3.

**Loop cap: 3 total review cycles (initial + 2 re-reviews).** If must-fix findings persist after 3 cycles, stop and surface the remaining issues to the user with the specific blockers. Do not continue looping.

---

## Step 5 — Verify build and tests

Before reporting completion:
1. Detect the project's build and test commands from `package.json` scripts (try: `npm run build`, `npm test`, `npm run lint`, or `bun`/`pnpm` equivalents).
2. Run each detected command. If any fail → treat the failure as a must-fix issue, fix it, and re-run Step 4 (counts toward the 3-cycle cap).
3. If no test command exists in `package.json`, note this explicitly in the report — do not fabricate a passing result.

---

## Step 6 — Report

After the loop exits (clean or capped):

- Files changed and what was fixed
- Any must-fix findings that could not be resolved after 3 cycles (surfaces to user with specific blockers)
- Optional findings left intentionally — the user can decide whether to address them
- Build/test status: passing, failing, or untested (no test command detected)

**Never merge.** Commit per the auto-commit/PR workflow (commit on confirmed-working state, create PR on first completion). Merging is always the teammate's action.

---

## Step 7 — Watch CI and review threads (after the PR exists)

Runs only when a PR is open. Never merges; stops at "ready for the teammate to merge". (adapted from thedotmack/claude-mem/plugin/skills/babysit)

1. Coarse status: `gh pr view <n> --json number,state,isDraft,mergeable,mergeStateStatus,reviewDecision,headRefOid,statusCheckRollup,url`.
2. Pending checks: poll every 30-60s until they settle. A failing check is a must-fix; fix, push, return to 1.
3. Unresolved review threads, paged (omit `cursor` on page 1, pass the previous `endCursor` while `hasNextPage` is true):

```bash
gh api graphql -F number=<n> -f owner=<owner> -f repo=<repo> -f query='query($owner:String!,$repo:String!,$number:Int!,$cursor:String){repository(owner:$owner,name:$repo){pullRequest(number:$number){reviewThreads(first:100,after:$cursor){pageInfo{hasNextPage endCursor}nodes{id,isResolved,isOutdated,path,line,comments(last:1){nodes{author{login},body,url}}}}}}}'
```

4. Treat bot comments as leads: verify against the latest head. Resolve a thread (`resolveReviewThread` mutation with its `id`) only after confirming the code now addresses it, or it is `isOutdated` and the fix is in head.
5. Before reporting, one fresh sweep: head SHA, check names and results, unresolved thread count, tests run, untouched dirty local files.

---

## PR body template

Use when creating the PR in Step 6. Short prose, no preamble. (adapted from mattpocock/skills/skills/engineering/pr)

```markdown
## Problem
<what is wrong or missing>

## Approach
<smallest view that makes the point: pseudocode, call tree, component tree, or shallow file tree>

## Tradeoffs
<what was weighed or left out>

## How tested
- **Before:** <screenshot / output / failing test run>
  **After:** <screenshot / output / passing test run>

## Merge Danger (optional)
**Door:** <one-way or two-way>
**Blast Radius:** <one word>
<optional: ramifications of merging>
```

---

## Field updates (2026-10-31)

Additions only; they extend the steps above.

**Do not trust agent self-reports** (Step 3, Step 5, Step 7). What an agent says it changed or fixed can differ from what it did. Confirm each claimed fix against the actual diff, test output or repro before marking it done or resolving its thread. Source: https://martinfowler.com/fragments/2026-10-28.html (2026-10-28).

**Receiving review feedback** (Step 7, reviewer or bot comments). Source: sickn33/agentic-awesome-skills `receiving-code-review` (2026-10-31).
- Restate each item, check it against the codebase, then edit. One item at a time, test each.
- If any item is unclear, stop and ask before implementing any of the batch (items may be related).
- Push back with technical reasoning when a suggestion is wrong for this codebase. No performative agreement.

**Harvest both surfaces, then reply and resolve** (extends Step 7.3-7.4). Source: sickn33/agentic-awesome-skills `babysit-pr` (2026-10-31).
- Findings arrive as inline threads (resolvable) and top-level review bodies (no thread; answer with one PR comment per round). Read both; an empty-looking review body proves nothing.
- Every thread gets an answer in writing (fixed, rejected or deferred) before it is resolved.
- Publish before you answer: never post a "fixed" reply or resolve a thread while the fix exists only locally. Rejections need no push.

**CI failure triage** (extends Step 7.2). Source: sickn33/agentic-awesome-skills `github` (2026-10-31).
`gh pr checks <n>` to find failing checks, `gh run list --limit 10` for the run id, `gh run view <run-id>` for failed jobs and steps, `gh run view <run-id> --log-failed` for the failing step logs only.

**Fix verification evidence** (extends Step 7.5). Source: sickn33/agentic-awesome-skills `fix-review` (2026-10-31).
Bind the claim to the exact full head SHA. Record the pre-fix trigger, post-fix behavior, tests actually run, and unverified variants. A test that could not run is unverified, not passing. Search related reachable paths for the same root cause.

**Check procedure** (extends Step 5). Source: sickn33/agentic-awesome-skills `lint-and-validate` (2026-10-31).
Inspect `package.json` scripts before running them (a `lint` script can modify files). Run read-only configured lint and typecheck; do not `npx` a missing checker or add `--fix` without reviewing the changes. Report checks that did not run separately from passes, and never weaken rules or raise timeouts just to pass.
