# Chatbot field updates (2026-12-05 run, part b)
Additive notes. Companion to `FIELD-UPDATES-2026-12-05.md`; nothing in SKILL.md is replaced.

## Gemini
- **Pin `gemini-4-carbon` as the Gemini 4 text model.** `gemini-4-argon` is deprecated and routes to `gemini-4-carbon` from 2026-12-15, so treat Argon as retiring. Carbon and Argon introductory pricing ended 2026-11-30: quote standard pricing in cost math. Source: https://aistudio.google.com/docs/changelog (2026-12-01)
- **Gemini 4 durable implicit caching.** Evicted cache prefixes can be kept in encrypted storage for up to 12 hours, so add it to cost math for long, repeated system prompts or knowledge-base prefixes. ZDR projects stay on in-memory caching only. Source: https://aistudio.google.com/docs/changelog (2026-12-04)
- **Interactions API `defer_loading` + `tool_search`.** The on-demand tool loading is Preview on Gemini 3.6 and later (all Gemini 4 models); the Interactions endpoint is v1beta. Source: https://aistudio.google.com/docs/changelog (2026-11-19)

## Next.js
- **Canary 16.6.0-canary.1:** Route Handler methods that fetch forbids now return 405. Canary behavior only; expect it in chat API route examples once 16.6 is stable. Source: https://github.com/vercel/next.js/releases (2026-12-03)
- **`use cache: remote` caution for chat backends.** Keep per-tenant values and computed `process.env[key]` reads out of cached functions, or cross-deployment reuse breaks or leaks. Source: https://nextjs.org/blog/next-16-5 (2026-12-02)
