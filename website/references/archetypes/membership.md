# Archetype: membership

Recipe for a site with a public face and gated member content. Pages, data and features only.

## Pick when / not when
- Pick when: some content or tools are for signed-in or paying members only.
- Not when: only a newsletter signup or a private link (use `marketing` with a form); or a full product (use `web-app-shell`).
- Combines with `saas-pricing`, `blog-mdx`, `docs`, `multilang`.

## Stack ladder (free first, paid opt-in last)
1. Hosted auth with a free tier, or magic-link email via an existing provider (verify at use).
2. Payments through Stripe Payment Links or Checkout with a webhook to grant access (verify at use); no custom billing UI.
3. Paid, opt-in only: dedicated auth or membership platforms, when the brief needs roles, SSO or seat management.
- Backend (Supabase) only if member data truly needs a database.

## Data model
- `member`: `id`, `email`, `status` (active, lapsed, none), `plan`, `createdAt`.
- `entitlement`: what a plan unlocks, mapped to route groups.
- `content`: each gated item has `access` (public, members, plan) and a public `teaser`.
- Secrets and keys come from env vars, never the repo.

## Pages & routes (route, schema type, indexable)
| Route | Schema type | Indexable |
|---|---|---|
| `/` , `/about`, `/pricing` | per marketing archetype | yes |
| `/members` (teaser) | WebPage | yes, public |
| `/members/<item>` (teaser) | Article or Course | yes, public teaser only |
| `/account/*` | none | no |
| `/members/app/*` (gated body) | none | no, noindex, 401/redirect when signed out |
| `/login`, `/join` | none | no |

Gated routes are noindex; each has a public teaser page that is indexable and carries the pitch.

## Features (each with done-when)
- Sign in/out: done when sessions persist, expire correctly, and sign-out clears them.
- Gate: done when an unauthenticated request to a gated route returns a redirect or 401 and never leaks the body in HTML, JSON or prefetch.
- Teaser pages: done when each gated item has a public page with real summary and a clear join action.
- Checkout and entitlement: done when payment grants access through the webhook, and a lapse revokes it.
- Account page: done when a member can see status and manage or cancel their plan.

## Next 16 notes
- Check the session on the server in layouts or proxy for gated groups; never rely on client-only checks.
- Gated pages are dynamic; keep teasers and marketing static so the public side stays fast and cacheable.
- Add `robots: { index: false }` in metadata of every gated and account route.

## Indexability delta
- Gated and account routes noindex and disallowed from the sitemap; teaser pages in the sitemap.
- Do not serve full content to crawlers on gated routes (no cloaking); teasers carry what search may see.
- Paywalled-content structured data only if the teaser genuinely matches what members get.

## Mobile delta
- Sign-in is one screen with the correct input types and autofill attributes; magic-link flows handle return to the same app tab.
- Gated content on the mobile tree is designed as its own layout, not the desktop one shrunk.
- Test the keyboard-open state of every form on a real device; it is a manual sign-off.

## Free-tier budget
- Auth and DB free tiers cap monthly active users and rows (verify at use); state the cap in the handoff.
- Payment fees are the client's; flag them before launch.

## Quality bar
- Signed-out probe of every gated URL fails closed, including direct fetches and API calls.
- Webhook is idempotent and signature-checked; replaying an event changes nothing.
- Teasers pass the same slop-scan as marketing pages.
- No secrets in client bundle; verified by grep of the build output.

## Content to request
- Plans, prices and what each unlocks.
- Teaser copy and a real sample of members-only content.
- Legal pages: terms, privacy, refund policy, from the client.
- Support contact and cancellation rules.

## Handoff
- Document env vars, webhook URL and how to test with the provider's test mode.
- State the user caps of the free tiers in use.
- List gated routes and confirm each is noindex.
- Note anything manual: data export, refunds, member support.
