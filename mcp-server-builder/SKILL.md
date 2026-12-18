---
name: "mcp-server-builder"
description: "Design and ship production-ready MCP (Model Context Protocol) servers from OpenAPI contracts instead of hand-written tool wrappers. Python and TypeScript support, schema validation, safe evolution. Use when exposing an existing API as an MCP server, building tool integrations for Claude or Codex or Cursor, or scaffolding an MCP project from scratch."
---

# MCP Server Builder

**Tier:** POWERFUL · **Category:** Engineering · **Domain:** AI / API Integration

## Overview

Use this skill to design and ship production-ready MCP servers from API contracts instead of hand-written one-off tool wrappers. It focuses on fast scaffolding, schema quality, validation, and safe evolution.

The workflow supports both Python and TypeScript MCP implementations and treats OpenAPI as the source of truth.

## Core Capabilities

- Convert OpenAPI paths/operations into MCP tool definitions
- Generate starter server scaffolds (Python or TypeScript)
- Enforce naming, descriptions, and schema consistency
- Validate MCP tool manifests for common production failures
- Apply versioning and backward-compatibility checks
- Separate transport/runtime decisions from tool contract design

## When to Use

- You need to expose an internal/external REST API to an LLM agent
- You are replacing brittle browser automation with typed tools
- You want one MCP server shared across teams and assistants
- You need repeatable quality checks before publishing MCP tools
- You want to bootstrap an MCP server from existing OpenAPI specs

## Key Workflows

### 1. OpenAPI to MCP Scaffold

1. Start from a valid OpenAPI spec.
2. Generate tool manifest + starter server code.
3. Review naming and auth strategy.
4. Add endpoint-specific runtime logic.

```bash
python3 scripts/openapi_to_mcp.py \
  --input openapi.json \
  --server-name billing-mcp \
  --language python \
  --output-dir ./out \
  --format text
```

Supports stdin as well:

```bash
cat openapi.json | python3 scripts/openapi_to_mcp.py --server-name billing-mcp --language typescript
```

### 2. Validate MCP Tool Definitions

Run validator before integration tests:

```bash
python3 scripts/mcp_validator.py --input out/tool_manifest.json --strict --format text
```

Checks include duplicate names, invalid schema shape, missing descriptions, empty required fields, and naming hygiene.

### 3. Runtime Selection

- Choose **Python** for fast iteration and data-heavy backends.
- Choose **TypeScript** for unified JS stacks and tighter frontend/backend contract reuse.
- Keep tool contracts stable even if transport/runtime changes.

### 4. Harden for Production

Key items before publishing:

- Keep secrets in env vars, not tool schemas
- Prefer outbound host allowlists over open proxies
- Use additive-only changes; never rename tool names in-place

Full hardening guidance: [references/production-hardening-guide.md](references/production-hardening-guide.md).

### 0. Pre-conversion spec gate (adapted from alirezarezvani/claude-skills/engineering/skills/api-design-reviewer)

Before step 1 below, check the OpenAPI spec by hand; a bad spec becomes bad tool names and schemas.

- Naming: consistent kebab-case resources, camelCase fields, correct HTTP verbs, consistent error-response shape, a description on every operation.
- When updating an existing server from a new spec version, diff old vs new and treat these as breaking (version-bump the tool or add a new one, never mutate in place): removed endpoint, removed or renamed field, changed field type, new required field, changed status code or response shape.
- Fix findings, then re-run until the spec is clean and the only breaking changes left are deliberate.

### 6. Current MCP spec (2026-07-28) and TypeScript SDK 2.x

Build new servers to this; older behaviour above is previous practice.

- **Stateless.** No `initialize` handshake and no `Mcp-Session-Id`. Each request carries protocol version and client capabilities in `_meta` (`io.modelcontextprotocol/protocolVersion`, `.../clientCapabilities`). Implement `server/discover` (required). Cross-call state goes in server-minted handles passed as ordinary tool arguments. (source: https://modelcontextprotocol.io/specification/2026-07-28/changelog, 2026-07-28)
- **Results.** Every result sets `resultType` (`"complete"` or `"input_required"`; clients treat a missing one as complete). Server-initiated `roots/list`, `sampling/createMessage` and `elicitation/create` are replaced by returning an `input_required` result with `inputRequests`; the client retries with `inputResponses`. (same source)
- **Deprecated, do not adopt in new builds:** Roots (use tool params or resource URIs), Sampling (call the LLM API directly), Logging (stderr or OpenTelemetry), HTTP+SSE (use Streamable HTTP), OAuth DCR RFC 7591 (use Client ID Metadata Documents). `ping`, `logging/setLevel` and `tasks/list` are removed. (same source)
- **Transport.** SSE resumability (`Last-Event-ID`) is gone: a broken stream loses the in-flight request, so re-send it as a new request with a new ID. POSTs need `Mcp-Method` and `Mcp-Name` headers. Use `subscriptions/listen` instead of the GET stream and `resources/subscribe`. List results need `ttlMs` and `cacheScope`; return tools in deterministic order. (same source)
- **Tasks** are an opt-in extension (`io.modelcontextprotocol/tasks`): poll with `tasks/get`, send client input with `tasks/update`; no `tasks/result`, no `tasks/list`. (same source)
- **Errors and schemas.** Resource-not-found is `-32602` (previously `-32002`); do not use `-32020` to `-32099` for app errors (reserved for spec errors). `inputSchema`/`outputSchema` accept any JSON Schema 2020-12 keyword, and `structuredContent` any JSON value. (same source)
- **TypeScript SDK 2.x:** `Server.connect()` rejects reuse, so build the `McpServer` and its stateless transport inside each HTTP request handler (cheap). HTTP client redirects stay same-origin unless you set `redirectPolicy: 'follow'`. Use `expectedResource` on `requireBearerAuth` to accept only tokens issued for this server, and `maxToolInputElements` to bound tool arguments. (source: https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/v2.3.0, 2026-10-02)

- **TypeScript SDK 2.4.0 (2026-10-23):** adds Skills over MCP (extension `io.modelcontextprotocol/skills`, SEP-2640): `SkillsClient` on the client, a skills extension on the server, opt-in refresh scope. Check the extension client matrix before assuming a given client supports it. Validation also changed: `x-mcp-header` is rejected on number-typed parameters, some `outputSchema` shapes are read differently, and the updated Ajv can reject some `$id`/`$ref` values. Test your schemas against 2.4.0 before upgrading. (source: https://github.com/modelcontextprotocol/typescript-sdk/releases, 2026-10-23)

### 7. Field patterns from sibling skills (2026-10-31)

Retry-by-effect, graceful shutdown, OAuth triage, policy rollout and tool consolidation: [references/field-patterns.md](references/field-patterns.md).

## Script Interfaces

- `python3 scripts/openapi_to_mcp.py --help`
  - Reads OpenAPI from stdin or `--input`
  - Produces manifest + server scaffold
  - Emits JSON summary or text report
- `python3 scripts/mcp_validator.py --help`
  - Validates manifests and optional runtime config
  - Returns non-zero exit in strict mode when errors exist

## Reference Material

- [references/production-hardening-guide.md](references/production-hardening-guide.md) — auth & safety design, versioning strategy, common pitfalls, best practices, architecture decisions, contract quality gates, testing strategy, deployment practices, security controls
- [references/openapi-extraction-guide.md](references/openapi-extraction-guide.md)
- [references/python-server-template.md](references/python-server-template.md)
- [references/typescript-server-template.md](references/typescript-server-template.md)
- [references/validation-checklist.md](references/validation-checklist.md)
- [README.md](README.md)

## Local overrides

- **Windows: use `python`, not `python3`.** Every command in this skill and in `README.md` that says `python3 scripts/...` must be run as `python scripts/...` here; `python3` is not on PATH. Run the scripts from this skill's directory (`$HOME/.claude/skills/mcp-server-builder`).
