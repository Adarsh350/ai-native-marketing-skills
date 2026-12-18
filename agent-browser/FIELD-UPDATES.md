# agent-browser field updates

Dated, additive notes from the weekly skill-currency run. SKILL.md stays the discovery stub; check `agent-browser skills get core --full` for what the installed CLI supports.

## 2026-11-28 run

- **Firefox engine (v0.45.0, 2026-11-25).** Select with `--engine firefox` or `AGENT_BROWSER_ENGINE` (needs Firefox 150+). Covers snapshots, `@eN` refs, downloads and PDF. Attach via `--cdp` or `connect`; `close` on a connect-attached Firefox detaches without quitting the browser (source: https://github.com/vercel-labs/agent-browser/releases).
- **Refs and flags (v0.44.0, 2026-11-23).** Re-take a snapshot after every full page load or iframe navigation: old `@eN` refs now fail with a "no longer loaded" error. Command parsers reject unknown flags. An empty `AGENT_BROWSER_ALLOWED_DOMAINS` now errors; unset it to disable containment (source: https://github.com/vercel-labs/agent-browser/releases).
- **Tabs and clicks (v0.44.0, 2026-11-23).** `tab keep live|throttled|frozen` controls background tab throttling. `click` and `dblclick` accept `--button` and `--modifiers`. `fill`, `type` and `select` return stable error codes such as `not_editable` (source: https://github.com/vercel-labs/agent-browser/releases).
- **Stream server hardening (v0.44.0, 2026-11-23).** `/api` accepts only same-origin requests with a loopback Host, and WebSocket Origin must match Host. (The MCP-arguments-cannot-set-global-flags half is already in SKILL.md under v0.41.0.) (source: https://github.com/vercel-labs/agent-browser/releases).
- **chrome-devtools-mcp v1.14.0 (2026-11-24).** Adds `--backgroundNewPages`, network mocks with abort and allow-origin responses, service-worker request capture, computed styles in `get_css_styles`, and transparent screenshots (source: https://github.com/ChromeDevTools/chrome-devtools-mcp/releases).
