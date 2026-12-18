# Codex field updates (2026-12-05 run)
Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Codex CLI 0.174.0 (2026-12-04)
- **Cloud chats from the CLI.** `codex --cloud` starts a Cloud chat, `codex resume --cloud` reopens one, and `--env <ENV_ID>` picks the environment. These run remotely; they are separate from local `codex exec` lanes and from `@codex review` on PRs. Do not use them for headless wrapper lanes. Source: https://learn.chatgpt.com/docs/changelog (2026-12-04)
- **Headless approvals.** `codex exec` honors configured approvals for new chats and declines any request that would need interactive approval. Resumed or forked runs inherit the saved policy. Keep the explicit `approval_policy=never` pin instead of relying on config defaults. Source: https://github.com/openai/codex/releases (2026-12-04)
- **Reasoning summary setting.** `/config` now has a reasoning summary option (Auto, Concise, Detailed, None) for new chats; OpenAI models default to Auto in the terminal. This is interactive only and does not replace the explicit `model_reasoning_effort` pin for headless exec. Source: https://learn.chatgpt.com/docs/changelog (2026-12-04)
- **Sign-in and gateways.** Terminal sign-in offers guided setup for Google Cloud Vertex AI and custom gateways, and compatible HTTPS gateways fill the model picker from their `/models` endpoint. This supersedes the manual gcp provider note for new setups. Source: https://learn.chatgpt.com/docs/changelog (2026-12-04)
- **Signed plugin archives.** Remote plugin installs and updates verify the archive digest and signature before extracting. If an install is rejected, check the signature before retrying. Source: https://learn.chatgpt.com/docs/changelog (2026-12-04)

## Codex CLI 0.173.0 (2026-12-02)
- **Blocking hooks.** A hook can set `onFailure` to `block`, so a failed PreToolUse check stops the tool from running. Check hook config before treating a failed check as a warning. Source: https://learn.chatgpt.com/docs/changelog (2026-12-02)
- **Daemon update control.** `features.daemon_updates=false` in managed `requirements.toml` or local MDM policy blocks scheduled and manual daemon updates. SKILL.md covers `/daemon restart` only. Source: https://learn.chatgpt.com/docs/changelog (2026-12-02)
