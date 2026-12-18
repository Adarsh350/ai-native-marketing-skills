# Release Checks and Extension Notes

Dated additions (2026-12-05). Companion to `validation-checklist.md`.

## Events extension (beta)

- Events reached beta in November 2026 (post date used; exact beta date not given). It is an MCP extension for servers that push events to clients. Beta: its API may change before final, so keep it optional and behind a feature flag; do not make a server depend on it. (source: https://blog.modelcontextprotocol.io/posts/mcp-turns-two/, 2026-11-24)
- Skills over MCP (beta, same post) is already covered in `SKILL.md` (TypeScript SDK 2.4.0 note, SEP-2640). Treat it as optional until stable.

## Pre-publication lint: MCP Registry `server.json` and `glama.json`

Check before `mcp-publisher publish` (a plain HTTP POST; lint first, do not publish from the check). Technique from sickn33/agentic-awesome-skills `mcp-registry-lint` (2026-12-04).

1. `server.json` needs `name`, `description` of at most 100 characters, `version`, and either a package transport or a remote transport URL. Schema: https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json
2. Search the registry for your exact name (`GET https://registry.modelcontextprotocol.io/v0/servers?search=<name>`); rows whose official metadata has `isLatest: false` are stale duplicates to clean up.
3. Repo `glama.json` needs `$schema` `https://glama.ai/mcp/schemas/server.json` and `maintainers`. A `/.well-known/glama.json` connector file needs `$schema` `https://glama.ai/mcp/schemas/connector.json` and `claim` (or legacy `maintainers`).

## Wire check before integrating an endpoint

Live conformance smoke test; use a disposable or explicitly authorized endpoint, send no credentials, never call tools. Technique from sickn33/agentic-awesome-skills `mcp-wire-check` (2026-12-04).

1. `initialize` returns JSON-RPC 2.0 with `protocolVersion`, `capabilities`, `serverInfo.name`; then send `notifications/initialized` when the negotiated revision uses that handshake.
2. Responses are `application/json` or `text/event-stream`.
3. If the server sends `Mcp-Session-Id`, echo it on later requests (visible ASCII 0x21 to 0x7E), for revisions other than `2026-07-28`.
4. `tools/list` follows `nextCursor` until absent. A repeated cursor or a page cap is a failure; keep the tools already read.
5. Every tool has an object `inputSchema`; JSON-RPC error codes are integers.
