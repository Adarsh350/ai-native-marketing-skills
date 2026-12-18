# Archetype index
Pick the recipe by keyword. Archetypes combine: open the main one first, then read the deltas of the others (a shop with a blog = ecommerce + blog-mdx). Nothing matches, or unsure: `marketing.md`. Every recipe still obeys `../indexability.md` and `../mobile-native.md`; two trees (`ui/mobile` + `ui/desktop`) are mandatory for all of them.

| Keywords | File |
|---|---|
| landing, brochure, agency, company site, one-pager (default) | `marketing.md` |
| pricing, plans, SaaS, free trial, comparison table | `saas-pricing.md` |
| portfolio, case studies, work, studio, freelancer | `portfolio.md` |
| blog, articles, MDX, newsletter, news, journal | `blog-mdx.md` |
| docs, documentation, API reference, guides, changelog | `docs.md` |
| shop, store, products, cart, checkout, Stripe | `ecommerce.md` |
| booking, appointment, reservation, schedule a call | `booking.md` |
| restaurant, clinic, salon, shop front, opening hours, local | `local-business.md` |
| event, conference, meetup, tickets, schedule, webinar | `events.md` |
| listings, map, properties, stores near me, real estate | `listings-map.md` |
| multilingual, locales, Arabic, RTL, translations | `multilang.md` |
| directory, catalogue, search, filters, many records | `directory-search.md` |
| client edits content, CMS, editor, non-technical owner | `cms-editable.md` |
| members, login, gated, courses, paywall | `membership.md` |
| dashboard, app, authenticated tool, web app | `web-app-shell.md` |

Combining rules: the most specific archetype owns routes and schema; the others add features only. A business with a place and appointments (clinic, salon, studio) is `local-business.md` plus `booking.md`: local-business owns the routes and schema, booking adds the scheduler. A team page lives at `/about` (an `AboutPage` with `Person` entries) in `local-business.md` and `marketing.md`; it gets its own `/team` and `/team/[slug]` routes (both in `marketing.md`; `booking.md` has the same `/team/[slug]` for a scheduler) only when the team is large enough to need them. A services site that shows prices uses the pricing subsection of `marketing.md`, not `saas-pricing.md`. Where two recipes disagree, the stricter indexability or mobile line wins.
