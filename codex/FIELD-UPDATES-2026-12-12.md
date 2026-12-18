# Codex field updates (2026-12-12 run)
Additive notes; they do not replace anything in SKILL.md. Complements the 2026-12-05 files.

## Codex CLI 0.175.0 (2026-12-09)
- **Cloud runs.** `codex exec --cloud` now handles scripted Cloud runs; the `codex cloud` and `codex apply` commands are removed. Previously: cloud flags are not for headless lanes. That still holds for local lanes, but a scripted Cloud run is now `codex exec --cloud`. Source: https://github.com/openai/codex/releases/tag/rust-v0.175.0 (2026-12-09)
- **-c / --config deprecated** for non-legacy keys. Headless pins written as `-c model_reasoning_effort=...` or `-c sandbox_mode=...` should move to dedicated flags or config.toml; re-test each lane after the move. Source: https://github.com/openai/codex/releases/tag/rust-v0.175.0 (2026-12-09)
- **Approval review default.** Eligible OpenAI sessions now default to automatic approval review. Check each lane's approval mode before trusting its gate. Source: https://github.com/openai/codex/releases/tag/rust-v0.175.0 (2026-12-09)

## Codex CLI 0.177.3 (2026-12-11)
- GPT-6.3 Astra is now the bundled catalog default (also on Amazon Bedrock and Google Vertex AI). Keep the explicit `-m gpt-6.2-sol` pin. Bedrock and Vertex hide reasoning options and Fast mode. Source: https://github.com/openai/codex/releases/tag/rust-v0.177.3 (2026-12-11)

## Model retirement (2026-12-02)
- GPT-5.6 Sol and Terra retire in Codex on 2026-12-23; affected threads switch to GPT-6.2 Sol and GPT-6.1 Terra. The `gpt-6.2-sol` pin stays correct. Source: https://learn.chatgpt.com/docs/changelog (2026-12-02)

## Codex CLI 0.173.0 (2026-12-02)
- MCP connections are shared by default. Do not assume per-lane MCP isolation when running parallel worktree lanes. Source: https://github.com/openai/codex/releases/tag/rust-v0.173.0 (2026-12-02)
