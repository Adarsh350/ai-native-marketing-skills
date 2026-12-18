# Field updates 2026-12 (2026-12-05 run)

Additive to `field-updates-2026.md` and `field-updates-2026-11.md`. Dated, sourced.

## Auth (Clerk, Better Auth)
- 2026-12-04: Verify Clerk tokens via JWKS, not a pinned key. New apps sign with 3072-bit RSA (~170 chars more per token); pin `jwtKey` / `CLERK_JWT_KEY` only with a current `@clerk/backend`. https://clerk.com/changelog/2026-12-04-rsa-3072-signing-keys
- 2026-12-04: Clerk OAuth refresh-token grace period, 1-60s, default 30 on new instances, opt-in on existing ones. Clients should retry a dropped refresh inside the window. https://clerk.com/changelog/2026-12-04-oauth-refresh-token-grace-period
- 2026-12-03: Multi-org OAuth consent grants up to 5 orgs; read the `granted_orgs` claim. `org_id` is the default organization only, not the full grant. https://clerk.com/changelog/2026-12-03-oauth-consent-multiple-organizations
- 2026-12-03: User migration into Clerk: `clerk migrate` export/import (Clerk CLI 4.2.0+) and the `clerk-migrate` agent skill for bulk moves. https://clerk.com/changelog/2026-12-03-clerk-migrate
- 2026-11-28: Better Auth 1.7.29 (breaking types): `updateVerificationByIdentifier` and `createVerificationValue` return `Promise<Verification | null>`; handle null. https://github.com/better-auth/better-auth/releases/tag/v1.7.29
- Access model (from sickn33/agentic-awesome-skills `saas-authorization` / `clerk-production`, 2026-12-05): put session verification behind one seam; resolve the resource from the URL, find its workspace, then check membership (the active-org claim says where the caller acts, not who owns the resource); check permissions not roles, and gate a screen control on the same permission its action checks; not-found and not-owned return the same 404; never attach billing features to Clerk permissions (a lapsed plan would remove a capability mid-session); sign-in lands on the member home, not `/`; test cross-tenant refusal on every data route. Tokens: `prefix_<kid>.<secret>`, store `kid` + HMAC(pepper, owner || secret), show once, compare in constant time. Customer-supplied URLs: https only, resolve once and refuse non-public addresses, recheck every redirect, cap time and size. Scheduled jobs: no public cron endpoint, one idempotency key or receipt per run.
- Docs from code (upstream `document-app`, 2026-12-05): generate architecture, flows, a role x operation permission matrix and a config/secret risk map from the code; a check mode reports doc-vs-code drift without writing files.

## Next.js 16.5 (https://nextjs.org/blog/next-16-5, 2026-12-02)
- `'use cache: remote'` entries survive redeploys when the function, its transitive imports and the env values it reads are unchanged. A dynamic `process.env[key]` read forces a deployment-specific key; keep computed env reads and per-tenant values out of cached functions.
- Turbopack GC is on by default (previously: `turbopackGc` opt-in); `next build --analyze` produces the bundle report in the production build, so skip a second compile in CI.
- `<Link prefetch="navigation">` for the one most likely next link (e.g. "Next unread"); keep blanket prefetch off long lists.
- Experimental `experimental.requestInsights` (dev): timeline of compile, module load, data fetch, render for the last 500 requests, in Next.js DevTools. Use it on slow routes.
- Experimental `route.go` Route Handlers need `experimental.goRoutes`, Turbopack and Go 1.24+. TypeScript route handlers stay the default.
- `npx next@canary upgrade --ci` sets up a scheduled GitHub Actions workflow where a coding agent (Codex or Claude Code) upgrades and opens a PR on a matching release; choose policy: security advisories only, or every stable release. Fallback: manual pin to the patch.
- Security: a scheduled release is announced for 2026-12-15 on the 16.5.x line (8 high, 1 medium, 1 low, plus 1 medium in Vercel's Next.js integration). Pin `next` to 16.5.x, upgrade once advisories publish, recheck after every scheduled security release. https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026
- Canary only (2026-12-01/03, https://github.com/vercel/next.js/releases): `next build` fails early if `NODE_ENV=development` is set, so build and deploy steps must use production; 16.6.0-canary.1 returns 405 for fetch-forbidden Route Handler methods (not stable yet).
