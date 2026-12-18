# Codex field updates (2026-11-28 run)

Additive notes for the `codex` skill; SKILL.md stays the master. Headless lanes still pin `-m gpt-6.2-sol` and `-c model_reasoning_effort` explicitly.

## Codex CLI 0.172.0 (2026-11-24)
- MCP: stdio MCP servers now start lazily using cached tool lists, and connected apps get per-tool approval reviewers. Expect a first tool call to be the moment a server spawns; in headless runs an approval reviewer on a tool can block a lane, so check approvals before blaming the server (source: https://github.com/openai/codex/releases, 2026-11-24).
- `codex exec resume` restores the saved sandbox permissions, so a resumed headless run should not rely on re-passing `-s` or `-c` sandbox flags; reports of provider stream errors now surface immediately (source: https://github.com/openai/codex/releases, 2026-11-24).
- Deprecation: `code_mode_host_grpc` is deprecated; Code Mode uses gRPC for all host connections. Do not keep it in config.toml pins (source: https://github.com/openai/codex/releases, 2026-11-24).
- TUI: thread links from search results and transcripts open saved conversations and nested agents in the terminal, so prior Codex work can be resumed from the TUI (source: https://learn.chatgpt.com/docs/changelog, 2026-11-24).

## Codex CLI 0.171.0 (2026-11-20)
- Model catalog: Astra is added alongside Sol; Sol is the default catalog selection. The `gpt-6.2-sol` pin in SKILL.md is unchanged (source: https://learn.chatgpt.com/docs/changelog, 2026-11-20).
- `codex exec --remote` is a new headless remote-execution flag (also an HTTP/2 tunnel flush fix). Its sandbox and model-pin behavior is NOT yet verified against `codex exec --help`; check the help output before using it in any lane (source: https://learn.chatgpt.com/docs/changelog, 2026-11-20).
- The TUI workspace is on by default, so interactive sessions show workspace UI without opt-in config. No effect on headless exec (source: https://learn.chatgpt.com/docs/changelog, 2026-11-20).

## Codex CLI 0.170.0 (2026-11-18)
- TUI realtime voice calls now use WebRTC negotiation. Interactive only; headless exec is unaffected (source: https://learn.chatgpt.com/docs/changelog, 2026-11-18).
