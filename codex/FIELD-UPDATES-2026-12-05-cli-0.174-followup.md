# Codex field updates (2026-12-05 run, follow-up)
Additive notes; they do not replace anything in SKILL.md. Complements FIELD-UPDATES-2026-12-05.md.

## Codex CLI 0.174.0 (2026-12-04)
- **Sandbox through links.** Read-only chats keep their restrictions across resumes, and Linux and Windows sandboxes now enforce filesystem limits through symlinks and junctions. Do not expect a junction to bypass a read-only lane, and re-verify sandbox flags on resumed runs. Source: https://github.com/openai/codex/releases/tag/rust-v0.174.0 (2026-12-04)
- **/status.** In the interactive CLI, `/status` opens a tabbed report with live usage, rate limits and the active chat's confirmed permissions. Check it before dispatching a lane. Source: https://github.com/openai/codex/releases/tag/rust-v0.174.0 (2026-12-04)
- **features.tui_workspace** (interactive only) docks the Agent Command Center task list beside the chat, and `/diff` can be reviewed beside it. No effect on `codex exec` lanes. Source: https://github.com/openai/codex/releases/tag/rust-v0.174.0 (2026-12-04)
- The CLI bundles ripgrep 16.0.0 for file search. No change to lane invocation or config. Source: https://github.com/openai/codex/releases/tag/rust-v0.174.0 (2026-12-04)

## handoff mode: stronger handover technique
Technique from sickn33/agentic-awesome-skills `handover` (2026-12-05), to apply when writing `agent_docs/handoff.md`:
- Reconcile with reality first: run `git status` and `git log -3` and check disk before writing, so the file records what is true, not what was intended.
- Record evidence with exit codes for each verification claim (command, exit code, one-line result).
- List open decisions with an owner for each.
- End with one concrete next action, never "continue".
