# Archetype: marketing (default)
Thin recipe. The floors in `../indexability.md` and `../mobile-native.md` do the heavy lifting; this file only names the pages.

## Pick when / not when
- Pick: a company, product or service site whose job is to explain an offer and collect an enquiry. Default when nothing else fits.
- Not: it sells in-site (ecommerce), books slots (booking), or needs logins (membership, web-app-shell).

## Stack ladder (free first, paid opt-in last)
1. Next.js 16 App Router, static output, TypeScript, Tailwind. All free (verify at use).
2. Contact form: Server Action plus a `mailto` fallback. Free.
3. Email delivery via Resend free tier (verify at use). Opt-in.
4. Analytics: Vercel Analytics or a self-hosted option. Opt-in.

## Data model
Content as typed TS modules or MDX: `services[]`, `proof[]` (client, outcome, quote with consent), `faqs[]`, `team[]`. One source feeds both trees.

## Pages & routes (route, schema type, indexable)
- `/` Organization + WebSite, indexable
- `/services` and `/services/[slug]` Service, indexable
- `/about` AboutPage, indexable (with `Person` entries for a small team)
- `/team` and `/team/[slug]` only for a team large enough to need its own pages: `/team` is an `AboutPage` listing a `Person` per member, each linking its profile, `/team/[slug]` a `Person` (name, jobTitle, `worksFor`, `image`, `sameAs` to real profiles), both indexable and rendered from the same `team[]` module in both trees. The `/team` heading states a claim; "Team" may name the topic only as a catalog heading (TF §1)
- `/contact` ContactPage, indexable
- `/privacy`, `/terms` WebPage, indexable
- `/404` noindex

## Features (each with done-when)
- Enquiry form: done when a no-JS POST succeeds and the success state is a real route.
- Service pages: done when each has a unique title, one H1 and a CTA.
- FAQ block: done when FAQPage JSON-LD matches the visible text exactly.
- Proof section: done when every claim has a named source or is removed.

## Pricing section (a services or agency site that shows prices)
`saas-pricing.md` excludes services firms; use this instead.
- Request from the client: tier names, what each includes, the price or "from" price with currency and billing period, which tier fits most buyers, and any terms (minimum term, cancellation).
- The section's h2 states a claim with the fact in its first sentence (TF §1); tier names may name the topic, and the recommended tier is marked by the accent primary button and its own heading naming the pick, backed by `PROOF.md` or phrased by fit, with no pill, badge, ribbon, raised card or tint (TF §1).
- Each tier's own button may carry the offer; the terms line holds only terms. Prices are server-rendered text, never an image, and the same numbers appear in both trees.
- Schema: one `Offer` per tier with `price`, `priceCurrency` and, for a range or "from" price, a `PriceSpecification` (`minPrice`); the page text and the JSON-LD must match exactly. Hide the schema rather than guess a price the client has not confirmed.
- A pricing question goes in the FAQ with its answer in the first sentence.

## Next 16 notes
- Server Components by default; `generateMetadata` per route; `app/sitemap.ts`, `app/robots.ts`.
- Request interception lives in `proxy.ts`, not `middleware.ts` (verify at use).
- Two trees mount via the shared route table; no business logic inside `ui/*`.

## Indexability delta
None beyond the floor. Confirm Organization JSON-LD `sameAs` links are real profiles.

## Mobile delta
None beyond the floor. The sticky primary action is the enquiry CTA.

## Free-tier budget
Vercel Hobby only for the operator's own non-commercial sites; client and agency sites go on Pro or the client's account. Form email volume under the Resend free cap (verify at use).

## Quality bar
Gate passes both trees; every section states something specific to this client; no placeholder strings; the enquiry path works end to end.

## Content to request
Who it is for and what the visitor gets (the offer itself appears only in the primary button label), three to six services, proof with permission, team names and roles, contact details, legal entity text.

## Handoff
Routes list, content module locations, form destination, env vars, gate report, who owns the domain and DNS.
