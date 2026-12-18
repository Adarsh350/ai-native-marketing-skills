# Build steps (P8-P11)

Code starts here and only here. Inputs: the P0-P7 files. Floor sections (MN §0a): P8 MN §1; P9 MN §7 and MD §3-§10; P10 MN §3-§8 and §11, MD §6-§7; P11 MN §8-§9. TF stays loaded throughout.

---

## P8 Scaffold

1. **Create the app** on the current Next 16 line: `npx create-next-app@latest <name> --typescript --tailwind --eslint --app --no-src-dir --use-npm --reset-preferences --yes` (`--reset-preferences` stops a src-dir or React Compiler choice saved on this machine leaking in through `--yes`; `<name>` must be lowercase, because npm package names are), with no `--src-dir` (the docs use `app/`). Keep `--app` on the command even though recent canaries drop the router prompt. The route-type helpers `PageProps<'/…'>`, `LayoutProps` and `RouteContext` are generated globals, not imports: they exist only after `next dev`, `next build` or `npx next typegen`, so run `npx next typegen` before any standalone `tsc` (a fresh clone fails `tsc` with "Cannot find name 'PageProps'" otherwise).
2. **Two trees** exactly as MN §1: `ui/mobile` and `ui/desktop`, the phone routes behind `proxy.ts`, shared `content/` and tokens, and no imports between the trees. Every archetype gets both, docs and app shells included.
3. **Indexability scaffold** (IX §1-§7): `SITE_URL` env, `metadataBase`, `app/sitemap.ts`, `app/robots.ts` (it allows OAI-SearchBot, Claude-SearchBot and PerplexityBot; IX19 checks; training bots are a separate choice), the IndexNow key file, shared metadata builders, and `ensureStatic` on static routes (below). Wire `node --experimental-strip-types scripts/website/check-indexability.ts --base <url>` into the CI workflow after build and start (Node 22.18+ needs no flag).
4. **Skill scripts into the site.** Copy the skill's `scripts/` files into the site's `scripts/website/` folder, excluding `__fixtures__/` and `selftest.mjs`, and add `scripts/website` to the tsconfig `exclude` and the ESLint ignores. Add `"prebuild": "node scripts/website/slop-scan.mjs"`, and write the test script with a quoted glob (`"test": "node --test \"tests/*.test.ts\""`): a bare directory argument fails on Node 24; `.ts` tests need Node 22.18+, or `--experimental-strip-types` on 22.6-22.17. slop-scan loads `.website/slop-baseline.json` itself when it exists. In edit mode on a client's existing site, ask the operator before touching the `prebuild` script, `tsconfig` or ESLint config; otherwise run the scripts from `$env:TEMP\website-tools` (`edit.md`). Prebuild runs slop-scan only; the freeze check never runs in prebuild. Add the ESLint fence that stops `ui/mobile` and `ui/desktop` importing each other.
5. **Tools.** Run `node scripts/website/setup.mjs` once; it installs the pinned Playwright and axe into `$env:TEMP\website-tools`, copies the skill scripts there and refreshes them on every run. It is the only install path for gate tools.
6. **Replace the defaults** before the first slop-scan: Geist and the starter palette go; fonts come from `@fontsource-variable/<family>` files loaded through `next/font/local` (self-hosted, with fallback metrics; MN §7) and colours from the P6 tokens.
7. **Next config:** `cacheComponents: true` and `partialPrefetching: true`. Cache data with `'use cache'` plus `cacheLife`; nothing is cached implicitly any more.

**Next notes** (verify against `node_modules/next/dist/docs/` before relying on them):
- On the 16.5 canaries, `'use cache'` entries persist durably by default, so a cached value must be safe to store and share between visitors. Reading `process.env` with a computed key inside a cached function silently turns its caching off; read env vars statically or pass the value in as an argument.
- `'use cache'` does not work inside Proxy (`proxy.ts`). Non-function exports from a `'use cache'` file are not visible to Client Components.
- Static marketing, blog and legal routes export `ensureStatic = 'navigation'` (or `'prefetch'` / `'shell'`) so the build fails the moment something dynamic sneaks in.
- Instant navigations: each route gets a `Suspense` or `'use cache'` loading shell, so a shared header that reads `cookies()` cannot quietly slow every navigation; `ensureStatic` (above) is the build-time guard.
- Modal-over-list patterns use parallel routes (`@slot` folders) with intercepting routes (`(.)` segments). A hard refresh on the modal URL must still render the full page.
- A proxy that forwards to a backend passes only allow-listed headers and handles fetch failures.

---

## P9 Media → `public/media/`, `ASSETS.md`

Run only when the Media brief asks for new media. `creator-studio` is the single door to every engine (`image-studio`, `hyperframes`, video engines); MD §3 lists them with cost and licence. Harvest real assets before generating anything (MD §4), encode per MD §5, and record provenance for every file in ASSETS.md (MD §9).

- Spend: nothing paid runs unless BRIEF records a spend yes. When `HEYGEN_API_KEY` is set the paid engines stay off without that yes. Before any paid generation, confirm a poster or still with the user.
- Pre-rendered 3D (scroll-scrubbed product turns, hero renders, assembly sequences): Blender 5.3 portable at `%LOCALAPPDATA%\Programs\Blender\blender-5.3.0-windows-arm64\blender.exe`, or the path in `BLENDER_EXE`. Recipe: `references/techniques/blender-turntable.md`, then `references/techniques/image-sequence-scrub.md`. If the render fails, build the moment in three.js instead and say so in the build report.
- Product walkthrough video: `references/techniques/walkthrough-video.md` (`scripts/record-walkthrough.mjs`).
- Over budget: degrade per MD §10 and record the degradation for the handoff.
- When media is skipped or degraded, every slot gets a placeholder: a `PlaceholderImage` component wrapping `next/image` with `width`/`height` (or `fill`) set, files in `public/placeholders/`, a row in ASSETS.md (kind `placeholder`, dimensions and drop-in path in notes). Each SVG matches the slot's aspect ratio (`hero-16x9.svg`), fills with the brand colour from DESIGN.md `## Tokens` and carries a visible `[REPLACE: hero image]` label. A `src` is never missing. A `[REPLACE:` label never reaches production: the gate does not check for it, so P13 greps the source and built output for it (`ship.md`).

---

## P10 Build

**Order is fixed.**
1. **Signature first.** Copy the chosen `templates/visuals/<entry>` per its README (Desktop file into `ui/desktop`, Mobile into `ui/mobile`, shared types into `design/visuals/`), or build the bespoke one under the MANIFEST entry contract. A scroll-studio signature is ported, not copied, per the P10 row of `modes/scroll-studio/GUIDE.md`. Media primitives: `templates/media/LoopVideo.tsx`, `templates/media/ScrollScrub.tsx`, `templates/media/ModelStage.tsx`. Build the phone moment first.
2. **Still.** Capture the signature at 390 and 1440 and judge it with a fresh Opus 5.5 subagent at `high` on `references/critique.md` §Render, still mode; the result goes to `.website/critic-still.json`. A signature score below 4, or `brief_ok` false, means rework before the user sees it; the gate fails `P10-still` until the file shows score ≥4 and `brief_ok: true`. Any later rework of the signature (P11/P12 ladder, edit mode) re-runs this still critic and overwrites the file, because the gate cannot tell a stale verdict from a fresh one.
3. **User confirms** the still and the hero comp for each tree. This blocks.
4. **Animate** it, then run `motion-qa --signature <selector>` once, report-only.
5. **Sections,** phone tree first, then desktop, each from DESIGN.md and COPY.md. No copy is invented in code.

**Motion** has one owner: `ui emil` executes DESIGN.md `## Motion` with its reduced-motion map. Route and state transitions use React `<ViewTransition>` first, through the starter `templates/motion/page-transition.tsx` and `templates/motion/page-transition.css` (`references/techniques/view-transitions.md`). Recipes: `references/techniques/INDEX.md`. On the phone follow MN §6.

**Dependencies.** Before adding any UI library (dialog, toast, drawer, command menu, drag and drop, charts), run `ui emil pick-ui-library`. Never hand-roll a toast or dialog.

**Heavy client code.** `next/dynamic` with `ssr: false` is allowed only inside a `'use client'` wrapper (`references/techniques/three-r3f.md`). Lazy loading defers nothing if any other module imports the same target statically; check the import graph. Keep `'use client'` boundaries low. No three.js in `ui/mobile`.

**Bundle check before P11.** Run `next analyze` (`@next/bundle-analyzer` on a Next version without it) and read JS per route: chase any route far above its siblings, duplicate copies of a library, and whole-library imports where a subpath exists. motion-qa R08 enforces the budget at the gate. The official `next-bundle-optimizer` skill (Next 16.4+) is not installed; propose it to the operator before installing it (`npx skills add vercel/next.js --skill next-bundle-optimizer`).

**Prefetch.** Do not put `prefetch={true}` on every card in a list; trigger prefetch on hover, focus or touch instead (blanket prefetch multiplied one product's requests 2.9x).

**Analytics and consent.** New builds: Vercel Web Analytics by default; PostHog free tier only if BRIEF opts in; never Plausible. Edits and rebuilds keep the client's existing analytics. A consent banner is built only when the site sets non-essential cookies or storage or the client's jurisdiction requires one; otherwise there is no banner and the privacy page says what is stored. `analytics-tracking` owns the event names (page view, CTA click, scroll depth, form submit); nothing fires in development. When a consent UI is built, it loads essential cookies only until the visitor accepts, makes refusing as easy as accepting, lets the choice be changed from the footer, and discloses each cookie (who sets it, why, how long) in the same change that adds it, with the text coming through COPY.md. Add the provider-list test from P4: it fails when code calls a provider the legal pages leave out.

**System pages and metadata.** `app/global-not-found.tsx` with `experimental: { globalNotFound: true }` (the two trees are two root layouts, so no shared `not-found.tsx` exists; it skips every layout, so it renders its own `<html>`/`<body>` and imports `globals.css` and the fonts itself; true 404 status, with navigation) and `app/error.tsx`; legal pages from COPY.md, linked from every footer; JSON-LD per IA.md schema types; the OG image and `app/icon.svg` from P6 `tokens.ts`.

**Headers.** CSP and security headers written now from MD §11, in `next.config.ts` or `vercel.ts`.

**Forms** follow `references/techniques/forms.md` (Server Action, honeypot, works without JS).

---

## P11 Harden

**Step 0.** Run `node scripts/website/gate.mjs --no-critic --no-freeze`. Its findings are fixed first. A full run takes about 15 minutes and prints progress lines to stderr (`gate [12s] next-build ok`), so run it in the background, read them, and never wrap it in `timeout`.

**Lenses, all report-only,** each a fresh pass over the built site:
- `break-ui`: `ui emil break-ui` with worst-case data.
- polish: `ui impeccable` polish, the one polish tool.
- a11y: the `a11y-audit` skill on keyboard order and focus.
- copy-drift: diff the rendered text against COPY.md.
- CRO-survive: the `cro` page checks on every page with a CTA, form or pricing. CRO and GEO findings become the button label, a claim heading or the first sentence per TF §1, §3 and §6, never badges, banners or styling.
- security: the built-in `/security-review` command (no secrets in client code, CSP present, external links `rel="noopener noreferrer"`, no `dangerouslySetInnerHTML` on user data, form inputs validated and sanitised server-side) with `ui impeccable` `reference/harden.md`, plus a call to each API route without auth to confirm the protected ones answer 401 or 403. Move `next` to the latest patch of its line and run `npm audit`; fix every high or critical finding.

**One applier** then fixes the merged list in this precedence: security > a11y > indexability > signature > copy > break-ui > polish. Any change to text goes into COPY.md through `human-writing` first, then into code. Re-run only the lenses whose files changed; at most 3 rounds. Security, a11y and indexability findings left after round 3 carry into P12 as blocking; anything else goes into the handoff.

Then P12 (`gate.md`).

---

## ui guide section map

Read these headings, not whole guides. Paths are under `~/.claude/skills/ui/modes/<mode>/`. Where a guide disagrees with TF, MN or IX, the floor wins.

| Mode / file | Read these headings | When |
|---|---|---|
| impeccable `GUIDE.md` | `## Setup`, `## How to design`, `## Commands` | P2 init, P10 |
| impeccable `reference/craft-floor.md` | `# Craft floor`, `## Verify`, `## Refuse` | P10, P11 |
| impeccable `reference/polish.md` | `## 1. Establish the system` through `## 5. Verify and finish` | P11 polish |
| impeccable `reference/harden.md` | `## Hardening Dimensions`, `## Verify Hardening` | P11 security lens |
| impeccable `reference/typeset.md` | `## Set the system`, `## Line breaks` | P6, P10 |
| impeccable `reference/layout.md` | `## Set the spatial thesis` | P10 |
| impeccable `reference/colorize.md` | `## Choose a strategy`, `## Contrast and perception` | P6 |
| impeccable `reference/adapt.md` | overridden by MN; do not follow its single-codebase advice | never |
| taste-skill `GUIDE.md` (build) | `## House rules` and its run section; where they say "dealt", read the DESIGN.md Tokens section and IA.md; its scripts and gates are not run here; TF wins every conflict (section spacing and padding, numbers, shadows, gradients, mono for code and table or chart figures, glass on fixed elements, borders, caps (slop-tells S13), display size; image credits go in the site's footer or credits page with the provenance recorded per MD §9, never under the image, TF §4) | P10 sections |
| soft-skill | not loaded: TF and taste-skill supersede it (eyebrows, padding, bento, glass, glow, motion) | never |
| gpt-tasteskill | not loaded: TF and taste-skill cover its hero and meta-label rules; its §3 and §7 conflict with them | never |
| redesign-skill | `## Design Audit`, `## Upgrade Techniques`, `## Fix Priority`, `## Rules`; skip its label, badge, feature-row, pricing-highlight, number, background and testimonial advice (TF §1, §3, §6); TF §3/§4 win over it (picsum, Heroicons, grain, glass, ambient gradients); caps tracking per S13 | edit mode |
| output-skill | `## Banned Output Patterns`, `## Execution Process`, `## Handling Long Outputs`, `## Quick Check` | all code output, no truncation |
| emil `animate/GUIDE.md` | `## Hard Rules`, `## The Build Sequence`, `## Recipes`, `## Never Ship` | one element |
| emil `choreograph/GUIDE.md` | `## Hard Rules`, `## Step 1 — Cast the Elements` through `## Step 5 — Direction and Exits`, `## Reduced Motion`, `## Implementation` | several elements |
| emil `gestures/GUIDE.md` | `## Interruptibility is non-negotiable`, `## Touch checklist`, `## Reduced motion` | touch, `ui/mobile` |
| emil `review-animations/GUIDE.md` | `## The Ten Non-Negotiable Standards`, `## Required Output Format` | after motion changes |
| emil `animation-performance/GUIDE.md` | `## Hard Rules`, `## The Frame Budget`, `## What You Animate`, `## React: Don't Animate Through State`, `## Two Traps That Look Correct`, `` ## `will-change` `` | stutter, R05 fails |
| emil `break-ui/GUIDE.md` | `## Hard Rules`, `## Workflow`, `## Required Output Format` | P11 |
| emil `mobile-native/GUIDE.md` | `## Hard Rules`, `## The Symptom Table`, `## The Fixes`, `## Baseline`, `## Never Ship` | every phone pass |
| emil `pick-ui-library/GUIDE.md` | `## The list`, `## Common mismatches to catch` | before adding any UI dependency |
| emil `learn-taste/GUIDE.md` | `## Hard Rules`, `## Workflow`, `## Required Output Format` | P5 references (before the concepts), after corrections; writes DESIGN.md only through that section's owner |
| emil `remove-animations/GUIDE.md` | `## The Gate`, `## Removal Hazards` | "too much moving" |
| emil `find-animation-opportunities/GUIDE.md` | `## The Gate`, `## Where to Hunt` | P5 |
| emil `apple-design/GUIDE.md` | `## 3. Interruptibility — the single most important principle`, `## 14. Reduced motion & accessibility` | gesture-heavy phone UI |
| ui-ux-pro-max | `## Running the search tool`, `## Query Contract` | palettes, pairings lookups |
| minimalist, brutalist | only when the concept names that aesthetic; applied before P11 and re-gated | rare |

`shadcn-ui` is used locally when a primitive is needed; components are restyled to the tokens, never shipped stock.
