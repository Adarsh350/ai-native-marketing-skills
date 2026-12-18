# Comparison and Alternative Pages (adapted from alirezarezvani/claude-skills/marketing-skill/skills/competitor-alternatives)

Four formats. Each opens with a 2-3 sentence TL;DR and ends with a CTA. Honesty is the conversion lever: state competitor strengths and your limits, because evaluators verify claims.

| Format | Intent | URL | Section order |
|---|---|---|---|
| `[Competitor] alternative` (singular) | Ready to switch | `/alternatives/[competitor]` | Why people leave, you as the alternative, detailed comparison, who should switch (and who shouldn't), migration path, switcher proof, CTA |
| `[Competitor] alternatives` (plural) | Researching options | `/alternatives/[competitor]-alternatives` | Common pain points, criteria framework, 4-7 real options (you first), summary table, per-option breakdown, pick-by-use-case, CTA |
| `You vs [Competitor]` | Direct comparison | `/vs/[competitor]` | TL;DR, at-a-glance table, by category (features, pricing, support, ease of use, integrations), best for you / best for them, switcher quotes, migration support, CTA |
| `[Competitor A] vs [Competitor B]` | Comparing two others | `/compare/[a]-vs-[b]` | Overview of both, by category, best for each, introduce yourself as the third option, three-way table, CTA |

## Rules
- Go beyond feature tables: a short paragraph per dimension on why the difference matters and for whom. Mix section types (scenarios, pricing math for a sample team size, migration checklist, quotes).
- Pricing section: tier-by-tier, what is included, hidden costs, total cost for a sample team.
- Migration section: what transfers, what needs reconfiguring, support offered, a switcher quote.

## Modular competitor data
Keep one typed source of truth per competitor (e.g. `data/competitors/<slug>.ts`) and render every page from it so an update propagates everywhere:
positioning and audience, all pricing tiers, feature ratings, strengths and weaknesses, best for / not ideal for, common review complaints (G2, Capterra, TrustRadius), migration notes.

## Research before writing
Sign up and use the competitor, record current pricing, mine reviews for praise and complaint themes, talk to customers who switched in both directions.

## SEO
One target keyword per page (`[Competitor] alternative`, `[You] vs [Competitor]`), Product/FAQ schema where it fits, and link the pages from a `/alternatives` or `/compare` hub.

## Switching triggers and publish gate (added 2026-12-12)
Source: sickn33/agentic-awesome-skills `vs-and-alternatives` (2026-11-21). See also `../FIELD-UPDATES-2026-12-12.md` for customer-research synthesis and hook-first copy.
- **Mine public friction first.** Sources in order: 1-2 star G2/Capterra/Trustpilot reviews from the last 12 months, GitHub Issues (most reactions), Reddit (`site:reddit.com "[X]" (switched OR leaving OR alternative)`), then the competitor's own pricing page, changelog and docs.
- **Trigger taxonomy:** pricing (seat minimums, forced annual billing, overage fees), lock-in (long cancel windows, no export), limits (API, send, row, storage caps), support tier gaps, product (missing integration, breaking API changes).
- **Verify before a trigger goes on a page:** 3+ independent complaints in 12 months, and confirmed against the competitor's live pricing/docs today.
- **Publish gate:** each page has 5+ sourced, specific competitor facts (quotable by AI search) and 3+ situations where the competitor is the better pick. If you lose on every trigger found, do not ship the page.
