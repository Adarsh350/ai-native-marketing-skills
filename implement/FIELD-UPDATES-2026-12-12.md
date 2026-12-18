# Implement field updates (2026-12-12 run)

Additive notes from the weekly currency run. They do not replace anything in SKILL.md. Sonnet 4.5 retirement and Opus 4.5 deprecation are already in FIELD-UPDATES-2026-12-05.md.

## Claude API and Managed Agents
- **Async tools** (2026-12-09). A `tool_result` with `status: running` lets Claude keep working while a slow tool runs. Gate on `capabilities.async_tools.supported` in the Models API and keep a synchronous tool path as the fallback. Source: https://platform.claude.com/docs/en/release-notes/api
- **Managed Agents custom-tool permission policies** (2026-12-09). Set an explicit `auto` or `always_ask` policy on every custom tool; responses now show `always_allow` for tools without one, so do not rely on that default before the next `ant apply`. Source: https://platform.claude.com/docs/en/release-notes/api
- **Workload authorization grants, beta** (2026-12-08, confidence med). Lets a Managed Agent call OAuth-protected MCP servers as itself, for agents that must act under their own identity rather than a user's token. Beta, not a default pattern for client builds. Source: https://platform.claude.com/docs/en/release-notes/api

## OpenAI (confidence med, verify before quoting)
- **GPT-6.3 Astra** (2026-12-11) is available in Responses and Chat Completions; list it beside GPT-6.1 Terra and pin a dated model ID. Source: https://developers.openai.com/api/docs/changelog
- **Persistent reasoning beta** for Astra (2026-12-11) carries reasoning state across turns; treat as beta until GA. Source: https://developers.openai.com/api/docs/changelog
- **`video_read` tool** (2026-12-11) for video understanding; check input limits and pricing in the docs before advising. Source: https://developers.openai.com/api/docs/changelog

## Gemini
- **AI Studio Managed Agents Dashboard** (2026-12-08). Where to observe and configure agents deployed through the Gemini API, alongside Claude Managed Agents. Source: https://aistudio.google.com/docs/changelog

## Vercel AI SDK
- **`ai@7.1.5`** (2026-12-12, confidence med). `streamText` retries retryable provider errors reported in the stream before any output, under `maxRetries`: at most `maxRetries + 1` attempts per model call, and an explicit `streamRetries` or `onError` retry opens a fresh budget. Count this in cost and latency math. Source: https://github.com/vercel/ai/releases

## MCP TypeScript SDK 2.5.0 (2026-12-08, confidence med)
- Opt-in OpenTelemetry (`openTelemetry: true` on Client, Server or McpServer; spans, duration metrics, trace context in `_meta`; off by default, span names experimental) and a custom `logger` option. Do not present stderr as the only logging path.
- Tool results with `structuredContent` but no `content` now get a text block of serialized JSON; return `content: []` for the old behavior. Check clients that parse `content`.
- `x-mcp-header` arguments must be scalars within the safe integer range; objects, arrays and unsafe integers return HTTP 400 with error -32020.
- Experimental `extensions` option (`{id, setup(ctx)}`) for custom capabilities, methods and middleware; may change in a minor release, keep it optional.
- Source: https://github.com/modelcontextprotocol/typescript-sdk/releases/tag/v2.5.0
