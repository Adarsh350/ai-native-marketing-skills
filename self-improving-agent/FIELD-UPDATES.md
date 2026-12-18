# Field updates (local, not vendored)

Dated additions from the weekly skill-currency run. Safe from vendor refresh.

## 2026-10-31

### Hooks (plugin hook design)
- Prompt and agent hooks run at most 12 at a time per event and 24 per session, sub-agents included, plus at most 12 that have waited past their timeout. Keep fan-out designs under 12 per event and 24 per session or hooks queue or are dropped. Source: https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md (2026-10-27).

### Project-state file (memory curation)
Technique from sickn33/agentic-awesome-skills `project-state-governor` (fetched 2026-10-31):
- Keep one canonical project-state record (a `PROJECT_STATE.md` or a few split files) for what is authoritative now: why the project exists, what is active, blocked, deferred or done, what failed, governing decisions, next step. Git holds history; CLAUDE.md/AGENTS.md hold how to operate; chat history is working context, not memory.
- Verify a completion claim against evidence (merge, tests, definition of done) before recording it as DONE. Missing evidence is recorded as a gap and the status stays unchanged; unsupported claims are marked `UNKNOWN`, not guessed.
- Record failed approaches (especially expensive negative results) so later sessions do not repeat them.
- Conflicts: higher-authority evidence wins (explicit owner decision > approved requirements > contracts/schemas > traceable tests > verified behavior > state records > old docs > old AI summaries). Treat reviewer findings and prior AI output as hypotheses until verified.
- Use it when promoting from MEMORY.md: state-like entries (status, blockers, decisions) belong in the project-state record, not in CLAUDE.md rules.
