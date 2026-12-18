# Field updates 2026-12 (2026-12-12 run)

Additive to `field-updates-2026.md`, `-2026-11.md` and `-2026-12.md`. Dated, sourced.

## Auth
- 2026-12-07: Better Auth 1.7.30 is the floor for OAuth provider and CIMD setups. Fixes secondary-storage verification errors and JWT key handling for EdDSA/ECDSA/RSA; passkey plugin can now choose which signing algorithms it offers. https://www.better-auth.com/changelog
- 2026-12-11: Clerk deprecates `withClerkMcpAuth()` and `mcpAuth()` in `@clerk/mcp-tools` 1.1.0; check the 1.1.0 release notes for the successor before copying older MCP auth examples. New MCP Analytics reports show how agents use an MCP server. https://clerk.com/changelog
- 2026-12-10: Clerk social connections can stop syncing the provider's email, or restrict sign-in to specific email domains. Use the domain restriction for B2B or invite-only scaffolds. https://clerk.com/changelog
- 2026-12-02: Clerk Expo native components are stable at 1.0. Upgrade both packages and rebuild the native app. https://clerk.com/changelog
- 2026-12-02: Sign-up blocks from Clerk Protect: Application Logs now show the decision, outcome and rule per event; start troubleshooting there. https://clerk.com/changelog

## Data
- 2026-11-30: Serverless race conditions (double booking, oversold stock, lost updates). Prefer an atomic `UPDATE ... WHERE`, `SELECT ... FOR UPDATE`, a version column, or a unique/check constraint over read-then-write. https://prisma.io/blog/race-conditions-in-serverless-apps

## Next.js 16.5 / 16.6 canary
- 2026-12-02: `route.go` limits: `experimental.goRoutes`, Turbopack only, Go 1.24+, always dynamic (no ISR), cannot be combined with `proxy.ts`; `proxy.go` exists under the same flag. Not a production default. https://nextjs.org/blog/native-languages-in-nextjs
- 2026-12-02: Experimental Go-based `next start --experimental-new-server` (self-hosting) serves `route.go` directly; `route.ts` and React rendering stay on Node. Vercel measured 4.3x throughput on a `route.go` endpoint. Not stable.
- 2026-12-07: `experimental.cachedNavigations` is retired in the 16.6 canary series; remove it from `next.config` when upgrading. https://github.com/vercel/next.js/releases
- 2026-12-12: 16.6.0-canary.16: Server Actions calling `permanentRedirect` now default to push navigation; recheck redirect behaviour after upgrading. https://github.com/vercel/next.js/releases

## Tooling and process (from sickn33/agentic-awesome-skills, 2026-12-12)
- Biome v2 as an ESLint+Prettier alternative (`biome-toolchain`, 2026-11-30): pin `$schema` to the installed version; enable `vcs` (`useIgnoreFile`) so `.gitignore` is respected; scope rule relaxations with `overrides` (e.g. `noExplicitAny` off only for `tests/**`); `biome check --write` applies safe fixes only, never pass `--unsafe` across a codebase; CI runs read-only `biome ci .`. Biome does not replace `tsc --noEmit` or type-aware rules such as `no-floating-promises`; inventory those before dropping ESLint.
- Stage-gated path (`app-lifecycle`, 2026-11-21): start at the first stage whose done-when is open; the owner decides product, design and release; only the owner skips or defers a stage, recorded in the plan; design artboards come before app screens; the sign-in front door never moves behind later feature phases.
- Handoff docs (`shipping-artifacts`, 2026-11-21): keep a small intended-state set (architecture, flows, permissions, env variables, a behaviour-to-test coverage map) so a reviewer or audit agent can compare code against intent. The repo's existing docs location and file names win over defaults; update an existing equivalent rather than adding a parallel file; no "updated" date line, file history is the record.
