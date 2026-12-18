# Archetype: web-app-shell

Recipe for a product with a public marketing site plus a signed-in application. This archetype builds the shell and the marketing; the app's domain logic is a separate brief. Pages, data and features only.

## Pick when / not when
- Pick when: the deliverable is a marketing site that fronts a signed-in app, or a thin app shell (navigation, auth, empty states).
- Not when: marketing only (`marketing`) or content gating only (`membership`).
- Combines with `saas-pricing`, `docs`, `multilang`.

## Stack ladder (free first, paid opt-in last)
1. Next.js App Router, one repo, route groups separating `(marketing)` and `(app)`.
2. Hosted auth with a free tier (verify at use); database only if the app needs one.
3. Paid, opt-in only: monitoring, queues, or a managed backend beyond free allowances.

## Data model
- `user`, `workspace` (optional), `session`; app entities defined by the product brief.
- Route-to-permission map: which route groups require which role.
- Marketing content stays as files; app data stays in the database. Never mix them.

## Pages & routes (route, schema type, indexable)
| Route | Schema type | Indexable |
|---|---|---|
| `/`, `/features`, `/pricing`, `/about` | SoftwareApplication + Organization | yes |
| `/login`, `/signup` | none | no |
| `/app/*` | none | no, noindex, auth required |
| `/docs/*` | TechArticle | yes |

App routes are noindex and excluded from the sitemap and robots allow-list.

## Features (each with done-when)
- Auth: done when sign-up, sign-in, sign-out and password or magic-link recovery work end to end.
- App shell: done when navigation, an empty state, a loading state and an error state exist for every top-level app route.
- Marketing handoff: done when marketing CTAs deep-link into sign-up and a signed-in visitor sees an Open app action.
- Permissions: done when a route probe signed out and as the wrong role gets redirected or 403, never a rendered page.
- Two trees: done when marketing and app each have a mobile tree and a desktop tree.

## Next 16 notes
- Marketing tree and app tree both stay two-tree: separate `ui/mobile` and `ui/desktop` components, with shared data and logic only. There is no single-tree exemption for the app.
- Keep marketing static; the app group is dynamic with server-side session checks in layouts or proxy.
- Metadata for `/app` layout sets `robots: { index: false, follow: false }`.
- Use Suspense and loading shells so app navigation feels instant (verify at use).

## Indexability delta
- Marketing and docs indexable; app, login and signup noindex.
- Public docs and a changelog carry the long-tail search value; do not try to rank app screens.
- Sitemap lists only marketing and docs URLs.

## Mobile delta
- App mobile tree is designed for thumb reach: bottom or edge navigation, sheets for secondary actions, native-feeling transitions.
- Form screens verified with the keyboard open on a real device (manual sign-off).
- Offline or flaky-network states are explicit, not blank.

## Free-tier budget
- Auth and database free-tier user and row caps (verify at use); function execution and bandwidth limits on the host.
- Flag when the app's expected load exceeds these before building.

## Quality bar
- Signed-out probe of every `/app` route fails closed.
- All four states (empty, loading, error, populated) exist and are screenshotted on both trees.
- Marketing passes the full slop-scan and critique; app screens pass the slop-scan and a11y checks.
- Noindex confirmed in the response headers or meta of every app route.

## Content to request
- Product positioning, audience and real feature list.
- Pricing and plan structure, if public.
- Auth methods wanted and any SSO requirement.
- Legal pages, support contact, and the app's domain brief if the app is in scope.

## Handoff
- State which parts are shell and which are product logic still to build.
- List route groups, their permissions, and noindex confirmation.
- Document env vars, auth setup and free-tier caps.
- Note the two-tree layout for both marketing and app.
