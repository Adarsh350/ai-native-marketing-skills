# Dashboard field updates (2026-12-05 run, part 2)
Additive notes; SKILL.md is unchanged. Complements FIELD-UPDATES-2026-12-05.md (16.5 cache, prefetch, requestInsights, route.go).

## Security release cadence
- Next.js has a scheduled security release on 2026-12-15 on the 16.5.x line: eight high, one medium and one low severity vulnerabilities, plus one medium in Vercel's Next.js integration. Pin `next` to the latest 16.5.x patch, upgrade once the advisories publish, and recheck after every scheduled security release (same rule as the 2026-11-03 release). Source: https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026 (2026-12-01).

## Turbopack in 16.5
- Cold compiles about 4.2x faster, 38% less peak memory, on-disk cache 14% smaller. The Turbopack garbage collector is on by default in 16.5, so older advice to opt in via `turbopackGc` is outdated (previously opt-in). Source: https://nextjs.org/blog/next-16-5 (2026-12-02).
- `next build --analyze` builds the bundle report during the production build; use it in CI for the bundle audit instead of a second compile with `next analyze`. Source: https://nextjs.org/blog/next-16-5 (2026-12-02).
