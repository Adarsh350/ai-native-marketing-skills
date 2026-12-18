# Implement field updates (2026-12-05 run)

Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Claude models
- **Sonnet 4.5 retired** (2026-11-30). Requests to `claude-sonnet-4-5` and `claude-sonnet-4-5-20250929` now return an error. Pin `claude-sonnet-5-5` and never put 4.5 IDs in new builds or templates. Source: https://platform.claude.com/docs/en/release-notes/api
- **Opus 4.5 retires 2027-01-22** (announced 2026-11-23). `claude-opus-4-5` and `claude-opus-4-5-20251101` stop working then. Move integrations to `claude-opus-5-5` before that date. Source: https://platform.claude.com/docs/en/release-notes/api
- **Claude Managed Agents on Amazon Bedrock, beta** (2026-12-01, confidence med). AWS runs the service, bills usage and controls access through IAM. A hosting option for clients already on AWS; treat it as beta. Source: https://platform.claude.com/docs/en/release-notes/api

## Gemini
- **Auto-routing from 2026-12-01.** `gemini-2.5-pro` requests route to `gemini-3.8-flash` and `gemini-2.5-flash` to `gemini-3.5-flash-lite`. Update examples to the new IDs so behavior is explicit. `gemini-2.5-flash-lite` is not deprecated. Source: https://aistudio.google.com/docs/changelog
- **Tool retrieval, Preview** (2026-11-19). On the Interactions API the model can search a tool library and load function schemas on demand, useful for large tool catalogues. Keep a fixed tool set for critical flows. Source: https://aistudio.google.com/docs/changelog
- **`system_input` steps, Public Preview** (2026-12-03). Update system instructions or tools mid-conversation without invalidating the prompt cache, instead of rebuilding the prompt. Source: https://aistudio.google.com/docs/changelog
- **Gemini 4 implicit caching** (2026-12-04). Evicted prefixes stay in encrypted SSD storage for up to 12 hours at no extra fee, which changes cache-hit cost math. ZDR projects stay on in-memory caching, so do not promise the longer window to privacy-sensitive clients. Source: https://aistudio.google.com/docs/changelog

## Vercel AI SDK
- **`@ai-sdk/workflow` 2.0.123** (2026-12-04). `toUIMessageChunk` now delegates to AI SDK Core, so custom parts, tool-result metadata and citations survive streaming. Standard stream parts also follow Core defaults: `sendSources` is `false` and tool errors are redacted, so recheck UI expectations. APIs are still new; verify against the docs before relying on them. Source: https://github.com/vercel/ai/releases
- **`ai@7.1.1`** (2026-12-04, confidence med). `ToolLoopAgent` exposes a read-only settings getter. Source: https://github.com/vercel/ai/releases
