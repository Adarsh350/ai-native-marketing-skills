# Landing Page Generator field updates, 2026-12-05 run (addendum)

Additive. Read alongside FIELD-UPDATES-2026-12-05.md.

## Next.js 16.5 Turbopack and build tooling
Source: https://nextjs.org/blog/next-16-5 (2026-12-02, confidence high)
- Turbopack cold compiles are about 4.2x faster with 38% less peak memory, and the on-disk cache is 14% smaller. The Turbopack garbage collector is now on by default, so any earlier advice to opt in via `turbopackGc` is outdated (previously opt-in).
- Use `next build --analyze` to produce the bundle report during the production build (CI bundle-size checks for hero and animation weight) instead of a second compile.
