# Chatbot field updates (2026-12-05 run)
Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Model IDs and retirements
- **Claude Sonnet 4.5 is retired (2026-11-30).** Requests to `claude-sonnet-4-5` and `claude-sonnet-4-5-20250929` now return an error. Pin `claude-sonnet-5-5` and never recommend 4.5 IDs in new builds. Source: https://platform.claude.com/docs/en/release-notes/api (2026-11-30)
- **Claude Opus 4.5 retires 2027-01-22.** `claude-opus-4-5` and `claude-opus-4-5-20251101` stop working then. Use `claude-opus-5-5` for anything new and migrate existing builds before the date. Source: https://platform.claude.com/docs/en/release-notes/api (2026-11-23)
- **Gemini 2.5 auto-routing (2026-12-01).** `gemini-2.5-pro` now routes to `gemini-3.8-flash` and `gemini-2.5-flash` routes to `gemini-3.5-flash-lite`. Name the 3.x IDs explicitly in examples so behavior is not silently swapped. `gemini-2.5-flash-lite` is not deprecated. Source: https://aistudio.google.com/docs/changelog (2026-12-01)
- **gemini-4-neon is GA.** Four thinking levels, a unified 1M-token context, and native Office and OpenDocument file inputs. Documents, spreadsheets, video and audio can be sliced inside the prompt, so slice long inputs instead of sending them whole. Source: https://aistudio.google.com/docs/changelog (2026-11-18)

## Voice and Gemini agents
- **Gemini 4 Live models.** For voice bots use `gemini-4-live` on the Live API; for real-time speech-to-speech translation across 70+ languages use `gemini-4-live-translate`. The existing WebSocket-only and barge-in test notes still apply. Source: https://aistudio.google.com/docs/changelog (2026-12-02)
- **Interactions API tool retrieval (Preview).** For large tool catalogues the model can search a tool library and load function schemas on demand. Keep a fixed tool set for critical flows while it is Preview. Source: https://aistudio.google.com/docs/changelog (2026-11-19)
- **Interactions API `system_input` steps (Public Preview).** Update system instructions or tools mid-conversation without rebuilding the prompt, which keeps the prompt cache valid. Prefer it over resending a changed system prompt in multi-turn Gemini agents. Source: https://aistudio.google.com/docs/changelog (2026-12-03)

## Next.js 16.5 (stable)
- **`use cache: remote` reuse across deployments.** Entries are reused when the cached function, its transitive imports and the env values it reads are unchanged; Turbopack builds the key from those inputs. A dynamic `process.env[key]` read forces a deployment-specific key, so avoid it inside cached functions. This supersedes the canary-flag framing in `FIELD-UPDATES-2026-11-28.md`. Source: https://nextjs.org/blog/next-16-5 (2026-12-02)
- **Experimental `route.go` Route Handlers.** Opt-in via `experimental.goRoutes`, needs Go 1.24+, Turbopack only. TypeScript stays the default for chat API routes. Source: https://nextjs.org/blog/next-16-5 (2026-12-02)

## Testing streaming chat
- **SSE reconnect and replay tests.** Before shipping a streaming chat endpoint, test it against a loopback `EventSource` client: assert the reconnect request carries `Last-Event-ID` and delivers no duplicates, gaps or reordering; an expired cursor must emit an explicit resync event rather than hide lost events; HTTP 204 must stop reconnection; empty `id:` resets the cursor; a truncated trailing frame must not dispatch. Dedupe on an application event ID, not the raw SSE `id`. Source: sickn33/agentic-awesome-skills plugins/agentic-awesome-skills/skills/sse-reconnect-replay-testing (2026-12-01)
