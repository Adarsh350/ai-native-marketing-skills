# Field Updates (2026-10-18)

Current-practice deltas for the scaffold. Where these conflict with older snippets in SKILL.md (Next.js 14+, NextAuth, implicit caching), these win; the older text stays valid for existing projects.

## Next.js / React
- **Security floor:** pin `next` to `>=16.4.1` (or `>=15.5.28` on 15.x). The 2026-10-14 releases fix critical unauthenticated RCE (`use cache` returning typed arrays; Image Optimization with SVG) and a high-severity Server Actions DoS. Flag any unpatched version in an existing repo. (source: https://github.com/vercel/next.js/releases/tag/v16.4.1, 2026-10-14)
- **Cache Components is the default model (16.4):** scaffold `next.config.ts` with `cacheComponents: true` and `partialPrefetching: true`; cache data components with `'use cache'` + `cacheLife`. Implicit App Router caching is no longer the model (previously the scaffold assumed it). (source: https://nextjs.org/blog/next-16-4, 2026-10-06)
- **Deferred prefetch:** from `next/cache`, `navigation()` defers heavy cached UI (long lists, threads) to a real navigation; `prefetch()` excludes shell content from the initial prefetch. (source: https://nextjs.org/blog/next-16-4)
- **Instant Navigations (16.3):** use Suspense or `'use cache'` loading shells; regression-test with the `instant()` Playwright helper. (source: https://nextjs.org/blog/next-16-3, 2026-08-03)
- **Error boundaries:** `catchError` from `next/error` gives a client boundary with `retry()` that leaves `notFound`/`redirect` alone. (source: https://nextjs.org/blog/next-16-3)
- **Root params:** `import { lang } from 'next/root-params'` for `[lang]`-style root segments in Server Components (not yet in route handlers or Server Actions). (source: https://nextjs.org/blog/next-16-3)
- **Turbopack:** disk build cache is default for `next build` in 16.3+; `reactCompiler: true` is the standard opt-in, `turbopackRustReactCompiler` is the experimental Rust path. (source: https://nextjs.org/blog/next-16-3-turbopack, 2026-06-29)
- **React 19.3:** a Server Component can render a Context from a `'use client'` module directly (`<UserContext value={user}>`); drop wrapper Providers that only forward server-fetched values. (source: https://react.dev/blog/2026/09/09/react-19-3, 2026-09-09)

## Auth
- **Better Auth is a first-class option** alongside Clerk, NextAuth and Supabase Auth. It joined Vercel (2026-07-07) with a stated open-source, framework-agnostic commitment. (source: https://better-auth.com/blog/better-auth-joins-vercel)
- **Better Auth 1.7 migration:** `signIn.social` replaces `signIn.oauth2`; `oidcProvider` removed; accounts keyed on `(issuer, accountId)`; MCP plugin now `@better-auth/mcp`. (source: https://better-auth.com/changelog, 2026-08-18)
- **Better Auth >= 1.7.7** for any magic-link flow (critical account-takeover fix, 2026-09-30); upgrade all OAuth Proxy participants together. (source: https://better-auth.com/changelog)
- **Better Auth 1.7.3+:** schema validation is on by default, including production, and rejects mismatched requests, so run migrations before deploying. `isPasswordCompromised` does server-side Have I Been Pwned checks. (source: https://better-auth.com/changelog, 2026-09-06)
- **Clerk:** managed subdomains drop CBC-mode TLS ciphers on 2027-01-18; check older clients. SAML connections accept up to five signing certificates for zero-downtime rotation; stop writing the deprecated single `idp_certificate`. Clerk CLI (`clerk deploy`) handles config and dev-to-production promotion. Client ID Metadata Documents (HTTPS URL as OAuth `client_id`) are GA, off by default, enabled per application. (source: https://clerk.com/changelog, 2026-07-16 to 2026-10-06)

## Supabase / Postgres
- **Data API exposure is opt-in:** new `public` tables are not auto-exposed to the Data/GraphQL APIs; enforced on all projects 2026-10-30. Expose each table explicitly and write RLS policies. (source: https://supabase.com/changelog, 2026-04-28)
- Do not pin extension versions in `CREATE/ALTER EXTENSION` (ignored since 2026-08-05; default installs with a warning).
- The `realtime` schema is locked (no create/alter/drop); control access with RLS on `realtime.messages`.
- GraphQL introspection is off by default on projects created from 2026-06-29; re-enable via a schema comment.
- PostgreSQL 14 support ended 2026-07-01; target PG 17 for new work. Projects using removed extensions get paused. (source: https://supabase.com/changelog)

## Stripe
- For reporting/analytics copies of Stripe data in Postgres, consider Stripe Data Pipeline before building webhook-to-table sync; confirm pricing and availability first. Keep webhooks for entitlement state. (source: https://stripe.com/blog/real-time-stripe-data-postgres, 2026-10-15)

## API route test suite (adapted from alirezarezvani/claude-skills/engineering/skills/api-test-suite-builder)
Detect routes: `find ./app/api -name "route.ts"`, then list exported `GET|POST|PUT|PATCH|DELETE` per file. Generate a Vitest suite per route covering:
- **Auth:** no header 401; malformed token 401; expired 401; wrong role 403; correct role 2xx; deleted user's token 401.
- **Validation (POST/PUT/PATCH):** missing fields, wrong types, boundary lengths, injection strings -> 400/422.
- **Errors/pagination/uploads:** 404 on unknown id; first/last/empty/oversized pages; upload valid, oversized, wrong MIME, empty.
- **Stripe webhook route:** bad signature 400, replayed event is idempotent.

## Env and secrets hygiene (adapted from alirezarezvani/claude-skills/engineering/skills/env-secrets-manager)
- `.env.example` holds placeholders only, lists every variable the code reads, and is checked for drift when env usage changes; real `.env*` stays gitignored.
- Add a secret-scan gate (pre-commit and CI); treat a suspected leak as real until proven otherwise: rotate first, then clean history.
- Rotation readiness: keep a list of every consumer per credential (Vercel envs, CI, webhooks, Stripe endpoints) so rotating one system doesn't miss downstream users; re-test the auth and billing paths right after rotation.
- Production reads secrets from the host's secret store (Vercel env vars), never from files baked into images.

# Field Updates (2026-10-31)

Additive to the 2026-10-18 section above; nothing there is removed.

## Next.js / React (canary items are not stable yet; do not rely on them in production)
- **Security releases are routine:** a scheduled Next.js security release is due 2026-11-03, after the 2026-10-14 out-of-band patch. Pin `next` to the latest patch of its line and recheck after every scheduled release. (source: https://nextjs.org/blog/upcoming-nextjs-security-release-november-2026, 2026-10-27)
- **App Router only:** canary 16.5.0-canary.32 makes `create-next-app` always use the App Router and drops the router prompt. Keep passing `--app` explicitly so older versions still work. (source: https://github.com/vercel/next.js/releases, 2026-10-29)
- **Proxy and caching (canary docs):** `'use cache'` is unsupported in Proxy; in BFF proxy examples forward only allow-listed headers and handle fetch errors explicitly. A `'use cache'` file may export only functions to Client Components; other exports are unavailable there. (source: https://github.com/vercel/next.js/releases, canary.28 to canary.32, 2026-10-26 to 2026-10-29)

## Auth
- **Better Auth >= 1.7.12:** ID tokens missing `exp` or `iat` are rejected; OAuth proxy callbacks get issuer and nonce checks; a provider without `clientId` rejects ID-token sign-in; `requireMcpAuth` accepts only OAuth access tokens. Set `clientId` explicitly per provider and use OAuth access tokens for MCP auth. (source: https://better-auth.com/changelog, 2026-10-20)
- **Better Auth 1.7.10 error shapes:** the token endpoint returns `invalid_client` (not `invalid_grant`) for unknown OAuth clients, and unreachable JWKS endpoints return server errors (not invalid-token errors). Client code must handle both. (source: https://better-auth.com/changelog, 2026-10-15)
- **Neon-managed Better Auth:** the SDK is now `@neon/auth` (previously `@neondatabase/auth`); `@neondatabase/auth-ui` is deprecated in favor of Better Auth UI. Do not scaffold the old packages. (source: https://neon.com/docs/changelog, 2026-10-30) On Neon's Better Auth 1.7.6, `accountInfo`, `unlinkAccount`, `getAccessToken` and `refreshToken` take the local account id and no longer accept `providerId`. (source: https://neon.com/docs/changelog, 2026-10-16)
- **Clerk secret keys:** the Dashboard shows the full Secret key only at creation, partial values afterward. Save it to env vars or a secret manager immediately. (source: https://clerk.com/changelog, 2026-10-19)
- **Clerk Protect** (launched 2026-10-23) adds sign-up fraud and abuse protection; per-email-domain and shared-infrastructure sign-up limits (2026-10-30) need the Business plan. Verify limits in the Dashboard before recommending. (source: https://clerk.com/changelog)
- **Clerk MFA:** a passkey can be the second factor after signing in another way; offer it in MFA scaffolds. (source: https://clerk.com/changelog, 2026-10-29)
- **Clerk testing:** with Test mode on, no email is sent to `+clerk_test` addresses; use real test inboxes to verify email flows. (source: https://clerk.com/changelog, 2026-10-26)
- **Clerk merge users:** a Backend API endpoint merges a duplicate user into another; merges cannot be undone, so confirm before calling. (source: https://clerk.com/changelog, 2026-10-23)
- **Clerk MCP server** can now manage applications, users, configuration and production setup; check scopes before granting an agent access. (source: https://clerk.com/changelog, 2026-10-15)

## Secrets after provider incidents
- Prisma's post says Railway's 2026-10-21 security incident affects Prisma Postgres users on Railway; rotate database credentials and connection strings first, then other secrets. Treat exposed Railway-hosted Postgres credentials as compromised. (source: https://www.prisma.io/blog, 2026-10-23, medium confidence)

## Security build checks (adapted from sickn33/agentic-awesome-skills, fetched 2026-10-31)
- **Server Actions and middleware are not authorization** (hunt-nextjs): re-check the session and ownership inside every Server Action and route handler; verify middleware `matcher` exclusions do not leave protected paths (`/_next/data/`, API routes) uncovered.
- **OAuth login** (hunt-oauth): match `redirect_uri` exactly against a registered allow-list (no prefix or wildcard match), generate and validate `state` per request, and check token audience and issuer on the resource side.
- **Supabase traps** (supabase): never authorize on `user_metadata` (user-editable; use `app_metadata`); views bypass RLS unless `WITH (security_invoker = true)` (PG 15+); an UPDATE needs a matching SELECT policy or silently changes 0 rows; `auth.role()` is deprecated, use `TO authenticated` plus an ownership predicate (`(select auth.uid()) = user_id`) and write explicit `USING` and `WITH CHECK`; never add `SECURITY DEFINER` to silence a permission error, and revoke default `EXECUTE` from PUBLIC on new functions; `service_role` never goes in a `NEXT_PUBLIC_` var; deleting a user does not invalidate issued access tokens. (source: https://github.com/supabase/agent-skills/tree/main/skills/supabase)
- **Clerk webhooks** (clerk-auth): verify the Svix signature on the raw body first, store events in a durable inbox keyed by Svix ID, and apply an ordering/tombstone rule so stale events cannot resurrect deleted users; pick the primary email explicitly and allow phone-only users.
- **JWT verification** (api-security-best-practices): pin the allowed algorithm, verify `iss`, `aud` and `exp`, rotate refresh tokens atomically with reuse detection, and return a generic 401.
