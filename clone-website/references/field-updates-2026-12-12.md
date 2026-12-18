# Browser automation field updates (2026-12-12 run)

Additive to `../FIELD-UPDATES.md` (which could not be edited this run); the instructions in SKILL.md still apply.

- **Playwright MCP 0.0.87 (2026-12-10).** `browser_route` now mocks network requests (resource filters, abort codes, upstream fetch, allowOrigin) and needs `--caps=network`; use it to stub analytics, consent or auth calls that block a gated state. Actions return change summaries, Chromium records MP4 video by default (`browser_start_video`), and `--bind` and `--resume-session` support extension and shared-browser sessions (source: https://github.com/microsoft/playwright-mcp/releases/tag/v0.0.87, 2026-12-10).
- **Playwright 1.66.0 (2026-12-10).** Adds error-based retry rules, project-scoped web servers, a visible-only locator option, and connecting through an extension or remote-debugging URL; prefer these for targeting a live browser. Breaking changes: re-check any `waitForFunction`, aria snapshot and cookie-path usage under 1.66 (source: https://github.com/microsoft/playwright/releases, 2026-12-10).
