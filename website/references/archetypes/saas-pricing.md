# Archetype: saas-pricing

## Pick when / not when
- Pick: a software product site where the pricing page and sign-up CTA drive the business.
- Not: the app itself (web-app-shell), or a services firm with quoted pricing (marketing).

## Stack ladder (free first, paid opt-in last)
1. Static marketing site on Next.js 16, pricing from a typed config. Free.
2. CTA links out to the product's own sign-up URL. Free.
3. Waitlist capture: Server Action to a free form backend or Resend (verify at use). Opt-in.
4. Billing portal links via Stripe, keys opt-in, only if the brief owns billing.

## Data model
`plans[]` (id, name, monthly, annual, currency, limits, highlights, cta), `features[]` (id, label, per-plan value), `faqs[]`, `integrations[]`, `changelog[]`. One config renders table, cards and JSON-LD.

## Pages & routes (route, schema type, indexable)
- `/` SoftwareApplication + Organization, indexable
- `/pricing` Product with Offer per plan, indexable
- `/features` and `/features/[slug]`, indexable
- `/compare/[competitor]` WebPage, indexable if factual and sourced
- `/integrations`, `/changelog`, `/security`, indexable
- `/signup`, `/login` link-outs, noindex and listed in `indexability-exempt.json`

## Features (each with done-when)
- Monthly/annual toggle: done when both prices are in the HTML and the toggle works without JS (radio inputs). The annual discount is plain toggle text such as "Annual (save 20%)", price data (TF Definitions: Offer), with no pill, badge or accent.
- Comparison table: done when it is a real `<table>` with headers on the desktop tree; the mobile tree renders the same data as one plan per swipe (see Mobile delta). Both trees carry every plan and feature in the server HTML.
- Plan JSON-LD: done when each Offer price equals the visible price.
- Per-feature pages: done when each has unique copy, not a template swap.

## Next 16 notes
- Pricing config is a server-only module; the client toggle receives plain props.
- Prices are never fetched client-side; ISR only if a billing API is real.

## Indexability delta
Offer data must match visible text. Comparison pages need sourced claims and a dated "checked on" line. Sign-up and login stay noindex and are listed in `indexability-exempt.json`.

## Mobile delta
Mobile pricing follows `../mobile-native.md` §4: one plan per swipe with a segmented plan switcher (a real radio group) and a collapsible per-plan feature list, not a shrunk table. The sticky bar carries the recommended plan CTA.

## Free-tier budget
Static output is cheap to host. Vercel Hobby only for the operator's own non-commercial sites; client and agency sites go on Pro or the client's account. No runtime billing calls at build.

## Quality bar
No invented customer logos or user counts; every number has a source; the pricing page has an explicit "what is not included" line.

## Content to request
Plans and limits, currency, annual discount rule, competitor list allowed to be named, security posture facts, real customers cleared for naming.

## Handoff
Pricing config path, how to change a plan, sign-up URL env var, gate report.
