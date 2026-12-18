---
name: dashboard
description: Master orchestrator for building a data or analytics dashboard product. Use when the user says "build a dashboard", "build an analytics dashboard", "build a reporting tool", "build an admin panel", "build a data dashboard", "build a metrics dashboard", "visualize this data as an app", or invokes /dashboard. Runs brand -> data model -> app scaffold -> dashboard UI -> performance -> design standards -> audit -> analytics -> deploy. NOT for a chatbot (use /chatbot) or a headless integration (use /implement).
---

# Dashboard Build Skill (Data / Analytics)

Full pipeline for shipping a data or analytics dashboard as a web product. Orchestrates brand anchor -> data model -> scaffold -> dashboard UI -> React performance -> design standards -> a11y -> anti-slop -> product analytics -> security -> deploy. The single most important rule: the data schema is authored ONCE, in `DATA_MODEL.md`, and the scaffolder consumes it. Never let two skills write the base schema.

> **Taste floor:** TF (website `references/taste-floor.md`) applies everywhere; on app UI the utility-surface scope (TF Definitions) relaxes the §1 label/heading/feature/lead/padding rules and the §3 callout ban. Gradient and glow bans still apply; app-UI figures and status tags are not stats or labels (TF Definitions).

---

## Before Starting

Ask these in a single message. Wait for answers:

1. **Iyara or client?** (sets brand-voice gate in Phase 1)
2. **Data** — what does it show, and where does it live (existing DB / CSV / API / none yet)?
3. **User + decisions** — who uses it (role), and what 3-5 decisions should it drive?
4. **Read-only or write-back** — views only, or CRUD too?
5. **Auth / refresh** — auth + multi-tenant? Real-time or periodic refresh?
6. **Stack** — Next.js + TypeScript default; Supabase only if a backend is genuinely required; Vercel deploy. Confirm or override.

---

## Phase 1: Brand & Product Anchor

**Goal:** `PRODUCT.md` (register=product).

- **Iyara build:** invoke `iyara-labs`, then write `PRODUCT.md`.
- **Client build:** invoke `ui` (impeccable mode) -> `$impeccable init`.

**Gate:** `PRODUCT.md` exists, non-empty, no `[TODO]`, and contains `register: product`. (Set it explicitly for Iyara hand-written PRODUCT.md; `$impeccable init` writes it for client builds.)

---

## Phase 2: Data Model

**Goal:** Author the authoritative schema before any app code.

- **Invoke `database-designer`** — model the schema, ERD, indexes, and the query patterns needed to drive the decisions from intake.
- Output: `DATA_MODEL.md`.

**Gate:** schema + key queries defined.

---

## Phase 3: App Scaffold

**Goal:** Generate the app shell, fed by the authoritative schema.

- **Invoke `saas-scaffolder`** — generates Next.js + TypeScript with auth and DB wiring.
- **Critical:** feed `DATA_MODEL.md` in as the schema source. After the scaffold runs, **replace its default users/accounts `db/schema.ts` so every table in `DATA_MODEL.md` is present** (the scaffolder has no external-schema import, so this is a deliberate post-scaffold edit). The schema from Phase 2 wins.

**Gate:** `db/schema.ts` reflects every table in `DATA_MODEL.md` (not just users/accounts); `npm run build` passes; a `select` against a `DATA_MODEL.md` table returns.

---

## Phase 4: Dashboard UI Build

**Goal:** Build the dashboard surface.

- **Invoke `ui` (impeccable mode)** — first run `$impeccable shape` and get **explicit user confirmation of the shape brief** (PRODUCT.md / `init` never satisfies the shape gate), then build it as new-work (`reference/new-work.md`, register=product); read PRODUCT.md and DESIGN.md directly (the `ui` router bans the context launcher), then `reference/craft-floor.md`, before editing files. Pair with **`shadcn-ui`** (table, card, chart blocks).
- Build: layout, charts, filters, and empty / loading / error states. Use real or seeded data.
- **Copy rule:** all microcopy via `human-writing`; em-dash ban on Iyara surfaces.

**Gate:** renders with real or seeded data.

---

## Phase 5: React Performance Pass

**Goal:** Make data-heavy views fast.

- **Invoke `vercel:react-best-practices`** — fix request waterfalls, bundle size, and unnecessary re-renders (critical for grids and charts).

**Gate:** no blocking waterfalls on initial load.

---

## Phase 6: Design Standards

- **Invoke `ui` (soft-skill mode)** -> **`ui` (taste-skill mode)** — tokens + craft. Runs AFTER the perf pass so token work does not fight perf refactors. (when invoked from the `website` skill: skip soft-skill; on a marketing or public page, `website/references/taste-floor.md` wins (its utility-surface scope covers app UI))
- Output: `DESIGN.md`.

**Gate:** `DESIGN.md` exists.

---

## Phase 7: Accessibility Audit

- **Invoke `a11y-audit`** — WCAG 2.2 AA for data tables; ensure color is never the sole signal in charts (add labels/patterns).

**Gate:** 0 critical.

---

## Phase 8: Anti-Slop Visual Pass

- **Invoke `ui` (redesign-skill mode)** — remove generic AI patterns. **LAST UI MUTATION** in the chain.

**Gate:** redesign complete; no further mutating pass after this.

---

## Phase 8b: Post-Redesign A11y Re-Verify (verify-only)

**Goal:** Catch contrast/chart-color regressions from `ui` (redesign-skill mode) — its "one accent, desaturate the rest" rule can collapse categorical chart series into indistinguishable hues, undoing the Phase 7 "color never the sole signal" fix.

- **Invoke `a11y-audit` in verify-only mode** — confirm AA contrast AND that **categorical chart series remain distinguishable without relying on the single accent** (labels / patterns / direct labeling survive). If it fails, fix the specific token/legend and re-run the check; never re-run `ui` (redesign-skill mode).

**Gate:** contrast AA passes; every chart series is distinguishable by more than color. Nothing mutates the UI after this verify.

---

## Phase 9: Product Analytics

- **Invoke `analytics-tracking`** — define the event taxonomy and instrumentation patterns (it is provider-agnostic). **For the provider, default to PostHog** wired directly via its MCP (already connected to Iyara's org); the chain owns the PostHog wiring. Use GA4 if the user prefers. No events fire in dev (`NODE_ENV` check).

**Gate:** events fire in the prod build, none in dev.

---

## Phase 10: Security Review

- **Invoke `security-review`** — no secrets client-side; query-injection safe; `npm audit` clean.

**Gate:** 0 high/critical.

---

## Phase 11: Deploy

- **Invoke `deploy-to-vercel`** — env vars, deploy, verify live URL with real/seeded data.

**Gate:** live URL returned.

---

## Overlap / Ordering Guarantees

- **`database-designer` (P2) vs `saas-scaffolder` (P3)** — the biggest collision risk. Resolution: P2 is the authoritative schema (`DATA_MODEL.md`); P3 derives from it and its default schema is replaced. No double schema authorship.
- **`stripe-integration-expert` is deliberately NOT here** — a dashboard is not inherently a billing product; pulling it in would duplicate the scaffolder's Stripe stub. Add billing only as an explicit follow-up.
- `ui` (impeccable mode) (P4) builds; `soft`/`taste` (P6) enforce tokens. `vercel:react-best-practices` (P5) = JS/runtime perf; `ui` (taste-skill mode) (P6) = CSS craft. Different layers, P5 before P6.
- `analytics-tracking` (P9) is unique and runs after the UI is final so events map to real elements.
- **Visual-mutation -> verify rule (load-bearing):** any visual-mutating pass (impeccable new-work, `soft`/`taste`, `ui` (redesign-skill mode)) is followed by a verify-only contrast/a11y check. `a11y-audit` (P7) fixes; `ui` (redesign-skill mode) (P8) is the LAST mutation; `a11y-audit` re-verify (P8b) confirms charts stay distinguishable and contrast holds. Order must not be reversed.

## Phase 12: Client Onboarding *(Iyara client delivery only)*

**Goal:** Set the client up for success and establish the expansion arc.

- **Skip** for internal Iyara builds.
- **Run** for all Iyara client deliveries: **invoke `customer-success-manager`** — produce a structured onboarding plan: kickoff agenda, 30/60/90-day milestones tied to the decisions the dashboard should drive (from intake), health-check cadence, and the natural next-rung conversation (dashboard → implementation is the default next step).
- Confirm with Adarsh before sending anything to the client. Kickoff scheduling via Cal.com MCP.

**Gate:** onboarding plan exists; kickoff meeting scheduled.

---

## Iyara Compliance

`iyara-labs` first for Iyara builds. Microcopy via `human-writing` with em-dash ban on Iyara surfaces. Supabase only if a backend is genuinely required. PostHog is the default analytics provider. Next.js -> GitHub (Adarsh350) -> Vercel.

## Phase Order Summary

| Phase | Skill | Artifact | Gate |
|---|---|---|---|
| 1. Brand anchor | `iyara-labs` / `impeccable init` | PRODUCT.md | exists, `register: product` |
| 2. Data model | `database-designer` | DATA_MODEL.md | schema + queries |
| 3. Scaffold | `saas-scaffolder` (fed DATA_MODEL.md) | app shell | `db/schema.ts` = DATA_MODEL.md; build passes; select works |
| 4. Dashboard UI | `impeccable shape`->new-work + `shadcn-ui` | UI | shape brief confirmed; renders with data |
| 5. Perf | `vercel:react-best-practices` | optimized UI | no waterfalls |
| 6. Design standards | `ui` (soft-skill mode) -> `ui` (taste-skill mode) (when invoked from the `website` skill: skip soft-skill; on a marketing or public page, `website/references/taste-floor.md` wins (its utility-surface scope covers app UI)) | DESIGN.md | exists |
| 7. A11y | `a11y-audit` | WCAG fixes | 0 critical |
| 8. Anti-slop | `ui` (redesign-skill mode) | final UI | last UI MUTATION |
| 8b. A11y re-verify | `a11y-audit` (verify-only) | contrast + chart-color confirmed | AA + charts distinguishable |
| 9. Analytics | `analytics-tracking` | event tracking | fires in prod only (post-redesign DOM) |
| 10. Security | `security-review` | audit | 0 high/critical |
| 11. Deploy | `deploy-to-vercel` | live URL | verified |
| 12. Client onboarding *(Iyara client delivery only)* | `customer-success-manager` | onboarding plan + kickoff | kickoff scheduled / skipped (internal build) |

---

## Dashboard Data Layer and UI Checklist (Phase 4 detail)

Use during Phase 4 and re-check at the Phase 7 gate (adapted from google-labs-code/stitch-skills/plugins/stitch-build/skills/react-vite-dashboard).

- **Async data:** client-side interactive data only goes through TanStack Query (`useQuery` wrappers in `hooks/`, `queryFn` per resource); server data comes from Server Components / `'use cache'`; keep presentational components pure and data-free.
- **Loading:** skeleton components that match the final layout, with `aria-busy="true"` on the container while fetching.
- **Tables:** semantic `<table>` (or TanStack Table); never a div-only grid for tabular data.
- **Forms and filters:** `<label htmlFor>` + `<input id>`; tie validation errors to the field with `aria-describedby`.
- **Errors:** plain-language messages that say what failed and what to try; never raw stack or status text.
- **Tokens:** bridge `DESIGN.md` tokens (`colors.*`, `typography.*`, `spacing.*`) to CSS variables in the global stylesheet; run `npx @google/design.md lint DESIGN.md` before shipping (Stitch-format DESIGN.md only).
- **Checks:** keyboard focus order matches visual order; responsive at 375px and 1280px; TypeScript strict, no `any` on API response types.

## Field Updates (2026-10-18)

**Security (do first)**
- Pin `next` to `>=16.4.1` (or `>=15.5.28` on 15.x). The 16.4.1 release fixes two critical unauthenticated RCEs (`use cache` functions returning typed arrays; Image Optimization API with SVG files) and a high-severity Server Actions DoS in the App Router. Flag unpatched versions in the Phase 10 review. (source: https://github.com/vercel/next.js/releases/tag/v16.4.1, 2026-10-14)

**Next.js 16.3 / 16.4 (App Router)**
- Cache Components is the recommended default model: scaffold with `cacheComponents: true` and `partialPrefetching: true` in `next.config`; cache data components with `'use cache'` + `cacheLife` rather than relying on implicit caching. (source: https://nextjs.org/blog/next-16-4, 2026-10-06)
- For heavy lists or threads, `navigation()` / `prefetch()` from `next/cache` `navigation()` defers cached UI to a real navigation; `prefetch()` excludes shell content from the initial prefetch. (source: https://nextjs.org/blog/next-16-4, 2026-10-06)
- Instant Navigations / Partial Prefetching (16.3): `<Link prefetch>` plus Suspense or `'use cache'` loading shells give SPA-like navigation between dashboard views; use the `instant()` Playwright helper for navigation regression tests. (source: https://nextjs.org/blog/next-16-3, 2026-08-03)
- `catchError` from `next/error` gives client error boundaries a `retry()` that re-fetches failed Server Components and does not swallow `notFound` / `redirect`; use it for widget-level error states. (source: https://nextjs.org/blog/next-16-3, 2026-08-03)
- Turbopack 16.3: disk cache on by default for `next build`; `import.meta.glob` is supported. (source: https://nextjs.org/blog/next-16-3, 2026-08-03)

**ECharts 6.1 (if charts use ECharts)** (source for all: https://echarts.apache.org/en/changelog.html, 2026-05-18)
- Bar, pictorialBar, candlestick and boxplot shapes are now clipped to the grid; `axis.containShape: false` restores the previous overflow.
- `tooltip.valueFormatter` 2nd argument is now `rawDataIndex` (index in the original data), not the dataZoom-filtered `dataIndex`; use it when looking up source rows.
- `axis.startValue` no longer doubles as `axis.min`; set both explicitly to keep the old behavior.
- New `dataMin` / `dataMax` axis options compute cleaner value-axis extents.
- Log axes now silently drop non-positive values; check zeros in the data pipeline.
- Type name `Continous` is deprecated; use `Continuous`.

**Tailwind v4.3**
- Prefer `scrollbar-width`, `scrollbar-color`, `scrollbar-gutter` utilities over hand-written `::-webkit-scrollbar` CSS for data tables and panels; `zoom-*` and `tab-*` utilities are also new. (source: https://tailwindcss.com/blog/tailwindcss-v4-3, 2026-05-08)

## Field Updates (2026-10-31)

**Security**
- Next.js has a scheduled security release on 2026-11-03, after the 2026-10-14 out-of-band patch. Security releases are now routine: pin `next` to the latest patch of the line and recheck after each one (Phase 10). (source: https://nextjs.org/blog/upcoming-nextjs-security-release-november-2026, 2026-10-27)

**Performance (Phase 5)**
- Audit client bundles with the `next-bundle-optimizer` agent skill (`npx skills add vercel/next.js --skill next-bundle-optimizer`) and `next analyze` (route summary, saved snapshots and diff, critical-path filter, `next analyze export`). Needs Turbopack, the default since Next 16. `lazy()` only defers code if no other module statically imports the same target. (source: https://nextjs.org/blog/ship-less-javascript-with-ai, 2026-10-28)
- Navigation tuning: the `next-partial-prefetching-optimizer` skill (Next 16.4) tunes prefetch. `prefetch={true}` on every visible card or row multiplied v0's prefetch requests 2.9x; trigger it on hover, focus or touch for long lists. (source: https://nextjs.org/blog/improving-navigation-experience-in-v0-with-nextjs-16-4, 2026-10-16)

**Admin dashboards for LLM spend**
- Show token usage and cost from the Anthropic Usage and Cost Analytics API (beta header `analytics-usage-cost-2026-08-24`; `/v1/organizations/analytics/usage` and `/cost`). The older Usage and Cost API is legacy. (source: https://platform.claude.com/docs/en/manage-claude/usage-cost-analytics-api, 2026-10-29)

**Analytics (Phase 9)**
- PostHog iOS session replay masks more rendering paths by default (2026-10-29). Still verify masks on custom views in a test recording before relying on them. (source: https://posthog.com/changelog)

**Techniques added from sickn33/agentic-awesome-skills (2026-10-31)**
- *Write-back mutations* (`frontend-optimistic-mutations`): optimistic lifecycle is cancel in-flight queries, snapshot every affected cache, patch, roll back verbatim from the snapshot on error, invalidate on settle. Generate the idempotency key once per form (not per attempt) so retries replay the server response; patch the detail cache and every list page together; keep optimistic state in the query cache, never a client store. Use pending state, not optimism, for creates returning server ids and for destructive writes (confirm first).
- *TanStack Query* (`tanstack-query-expert`): use query-key factories (`all` / `lists()` / `list(filters)` / `detail(id)`); set `staleTime` per resource instead of refetching on every mount; scope keys to tenant/user for multi-tenant dashboards and never dehydrate another user's data on the App Router; concurrent optimistic mutations need reconciliation so one rollback does not erase another result.
- *KPI selection* (`kpi-dashboard-design`): tier KPIs as strategic (monthly/quarterly, execs), tactical (weekly/monthly, managers), operational (daily/real-time, teams); check each against SMART; executive page = 4-6 headline KPIs with trend and alerts, then department views, then drilldowns. Tie each KPI to a decision from intake and name its owner and definition (metric governance).
- *Custom charts* (`claude-d3js-skill`): reach for d3 only when standard chart libraries cannot do it (force-directed graphs, custom geo projections, pan/zoom/brush, choreographed transitions); otherwise stay with the chart blocks from `shadcn-ui`.
