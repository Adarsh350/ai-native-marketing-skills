# Dashboard field updates (2026-11-28 run)

Additive notes; SKILL.md is unchanged.

## Next.js 'use cache' durability (canary only)
- 2026-11-26: Next.js 16.5.0-canary.67 enables `durableUseCacheEntries` by default (#101922), so `'use cache'` entries persist durably without opt-in. The flag can be turned off. Cached dashboard data must therefore be safe to persist and share: never cache per-user or per-tenant values without including the user/tenant in the cache key. Canary only; re-check when 16.5 stable ships. Source: https://github.com/vercel/next.js/releases/tag/v16.5.0-canary.67
- 2026-11-26: The same canary drops `experimental_prepare()` from the client bundle when its flag is off (#102423). Source: https://github.com/vercel/next.js/releases/tag/v16.5.0-canary.67
