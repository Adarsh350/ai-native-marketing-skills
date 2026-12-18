# implement — field updates (2026-11-28 run)

Additive notes; nothing here replaces SKILL.md.

- **OpenAI model pinning** (2026-11-24, confidence med). Treat the GPT-6.2 family as the production OpenAI default. `chat-latest` is a moving alias that tracks the latest ChatGPT model, so never use it in an integration that needs reproducible behavior; pin a dated model ID instead. Source: https://developers.openai.com/api/docs/models/chat-latest
- **Vercel AI SDK optional packages** (2026-11-27, confidence med). ai@7.0.184 shipped 2026-11-27 with new packages `@ai-sdk/workflow`, `@ai-sdk/harness`, `@ai-sdk/tool-bash` and `@ai-sdk/tool-web-fetch`. Release notes show only dependency bumps, so their APIs are unverified: check the AI SDK docs before adopting any of them. Source: https://github.com/vercel/ai/releases
