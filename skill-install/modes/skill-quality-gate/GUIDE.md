---
name: skill-quality-gate
description: Meta-loop for verifying skill file edits. Re-reads the whole modified file, runs a concrete coherence checklist, fixes failures, and loops until clean (cap 3 passes). Invoke manually after editing any skill file — cannot auto-detect file saves. Useful after any advisor-driven skill modification to catch contradictions, dead gates, or missing loop termination caps before the change ships.
---

# Skill Quality Gate

A verification loop for skill file edits. Re-reads the whole file (not just the diff), runs a concrete coherence checklist, fixes any failures, and repeats until clean. Run this after the advisor makes changes to a skill.

**Invoke-only.** This skill cannot detect file saves automatically. Only a hook can do that. Run it explicitly after editing a skill.

---

## Step 1 — Re-read the full file

Read the entire modified skill file end-to-end — not just the edited section. Self-contradictions from surgical edits often only appear when reading the full flow in sequence.

---

## Step 2 — Run the coherence checklist

For each item, mark pass or fail:

- [ ] **Frontmatter intact** — `name:`, `description:`, and `metadata:` (if present) are valid YAML. `name` matches the skill's directory name. `description` accurately describes the skill's behavior after the edit — not the old behavior.
- [ ] **No contradictions** — no instruction in one section conflicts with an instruction in another. Specifically check: loop instructions vs. single-pass instructions in the same flow; output format rules vs. new loop narration rules; gate conditions that a new step makes unreachable.
- [ ] **Loop termination caps** — every loop in the file has a stated cap (number of cycles) or an explicit guaranteed exit condition. An unbounded loop instruction is a bug.
- [ ] **Silent loops on output-facing skills** — any loop that runs before returning output to the user says "run silently" or "never narrate iterations." A loop that narrates its own passes breaks clean output formats.
- [ ] **Gates reference real artifacts** — every `**Gate:**` line names a file, status code, or verifiable condition that a step earlier in the skill actually produces. Example of a dead gate: "Gate: CAMPAIGN_BRIEF.md exists" when no step in the file creates or requires that file to be written.
- [ ] **File isolation** — the skill's instructions do not silently assume ownership of files or artifacts that another skill owns. Cross-skill communication happens via explicit invocation (e.g., "invoke `human-writing`") or named artifact handoffs (e.g., "reads COPY.md written by Phase 3.5").
- [ ] **Version field** — if `metadata.version` exists and the edit changed behavior (not just wording), the version is bumped (minor bump for new behavior, patch for bug fixes). If the field does not exist in the file, do not add it — bump only where the field was already present.

---

## Step 3 — Fix and re-run (loop)

For each failed check, fix the specific issue in the skill file.

After fixing, re-run the full checklist from Step 2.

**Cap: 3 passes.** If any check still fails after 3 full passes, surface the remaining failures to the user and stop — do not ship a skill with a known coherence failure.

Run this loop silently — never narrate individual pass results to the user.

---

## Step 4 — Report

After the loop exits:

- Confirm all checks passed (or list which passed)
- List any fixes applied and why
- List any failures that persisted after 3 passes — these require user judgment before the skill is used
- Confirm the skill file is ready to use
