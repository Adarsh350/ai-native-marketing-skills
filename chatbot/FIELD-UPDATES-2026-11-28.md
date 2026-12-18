# Chatbot field updates (2026-11-28 run)

Additive notes. SKILL.md was not edited (it carries uncommitted changes); read this file alongside it.

- **OpenAI production default.** Name the GPT-6.2 family as the production OpenAI default. `chat-latest` is a moving alias that now points to the latest ChatGPT model, so do not treat it as pinned; pin a dated model ID for reproducible behavior. (source: https://developers.openai.com/api/docs/models/chat-latest, 2026-11-24)
- **Voice/realtime option.** GPT-Live-1.1 (Live API) adds better multilingual pronunciation, accent consistency and transcription: add it to the voice-bot options for multilingual agents. GPT-Live-1 and 1.1 WebRTC sessions support a standby configuration. (source: https://developers.openai.com/api/docs/models/gpt-live-1.1, 2026-11-19)
- **Zero Data Retention.** Anthropic Enterprise Frontier Safeguards (beta) gives eligible organizations Zero Data Retention, with encrypted Sealed Safety Data stored in the customer's own bucket. Confirm organization eligibility before promising no-retention terms to a client. (source: https://platform.claude.com/docs/en/manage-claude/enterprise-frontier-safeguards/overview, 2026-11-23)
- **Next.js 16.5 canary (not stable).** canary.67 enables `durableUseCacheEntries` by default, so `use cache` entries are durable by default (flag can be turned off), and drops `experimental_prepare()` from the client bundle when its flag is off. Re-check when 16.5 stable ships. (source: https://github.com/vercel/next.js/releases/tag/v16.5.0-canary.67, 2026-11-26)
