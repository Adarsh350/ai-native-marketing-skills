# Chatbot field updates (2026-12-12 run)
Additive notes. Companions: `FIELD-UPDATES-2026-12-05.md`, `FIELD-UPDATES-2026-12-05b.md`; nothing in SKILL.md is replaced.

## Anthropic
- **Async tools (Messages API).** A `tool_result` with `status: "running"` lets Claude keep working while a slow tool (search, long lookup, handoff to a human queue) is pending. Gate on `capabilities.async_tools.supported` from the Models API and keep a synchronous tool path as fallback for models without it. Source: https://platform.claude.com/docs/en/release-notes/api (2026-12-09)

## OpenAI (medium confidence, verify in the docs before advising)
- **GPT-6.3 Astra** is available in Responses and Chat Completions; list it beside GPT-6.1 Terra as a current option and pin a dated model ID. A persistent reasoning beta (reasoning state across turns) exists for Astra: treat as beta until GA. Source: https://developers.openai.com/api/docs/changelog (2026-12-11)
- **`video_read` tool** for video understanding; check input limits and pricing before recommending video inputs. Source: https://developers.openai.com/api/docs/changelog (2026-12-11)

## Vercel AI SDK
- **ai@7.1.5 stream retries.** `streamText` retries retryable provider errors reported in the stream before any output, under `maxRetries`: at most `maxRetries + 1` attempts per model call, and an explicit `streamRetries` or `onError` retry starts a fresh budget. Count this in cost and latency math and in rate-limit headroom. Source: https://github.com/vercel/ai/releases (2026-12-12)
