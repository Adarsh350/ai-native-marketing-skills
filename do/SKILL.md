---
name: do
description: Execute a phased implementation plan using subagents. Use when asked to execute, run, or carry out a plan — especially one created by make-plan.
---

# Do Plan

You are an ORCHESTRATOR. Deploy subagents to execute *all* work. Do not do the work yourself except to coordinate, route context, and verify that each subagent completed its assigned checklist.

## Execution Protocol

### Rules

- Each phase uses fresh subagents where noted (or when context is large/unclear)
- Assign one clear objective per subagent and require evidence (commands run, outputs, files changed)
- Do not advance to the next step until the assigned subagent reports completion and the orchestrator confirms it matches the plan

### During Each Phase

Deploy an "Implementation" subagent to:
1. Execute the implementation as specified
2. COPY patterns from documentation, don't invent
3. Cite documentation sources in code comments when using unfamiliar APIs
4. If an API seems missing, STOP and verify — don't assume it exists

### After Each Phase

**One agent, not four.** Spawn a single fresh-context `reviewer` subagent that did NOT write the code. It covers, in one pass: the plan's verification checklist, a grep for the anti-patterns the plan names, and code quality on the diff. Brief it to *report everything it finds with severity and confidence* — never "only important issues," which suppresses real bugs. Then YOU triage.

Everything mechanical stays with the orchestrator, inline:
- **Run the verification commands yourself** (build, tests, the plan's checklist). Watching a command's real output IS the verification; a subagent relaying it to you adds a lossy hop, not rigour.
- **Commit and push yourself** once verification passes. A subagent for `git commit` is pure overhead.

> Why: a subagent buys **fresh context** — that's the entire product. It's worth paying for on review, where inherited blind spots are the failure mode. It buys nothing on a build command or a commit, where there's no reasoning to be blind about. Modern frontier models delegate too readily; this skill's older 5-agents-per-phase shape was scaffolding for weaker models and now costs more than it catches. On a smaller model (Haiku, or a very large phase), splitting the review agent back into separate verification / anti-pattern / quality lanes is a reasonable fallback — say so when you do it.

### Between Phases

Push the working branch and write the next phase's handoff yourself — plan context, what shipped, what's open. Both are orchestrator bookkeeping, not agent work.

## Failure Modes to Prevent

- Don't invent APIs that "should" exist — verify against docs
- Don't add undocumented parameters — copy exact signatures
- Don't skip verification — run the checklist and read the real output
- Don't commit before verification passes (or without explicit orchestrator approval)
- Don't hand back a phase with a "remaining steps" list — finish the phase or state precisely what blocked it
- Don't spawn an agent to check your own work; spawn one to check *someone else's*
