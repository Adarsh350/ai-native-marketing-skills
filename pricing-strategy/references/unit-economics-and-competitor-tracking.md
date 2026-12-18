# Unit Economics and Competitor Tracking

Added 2026-10-31. Technique adapted from the product-manager and competitor-tracking skills in sickn33/agentic-awesome-skills (https://github.com/sickn33/agentic-awesome-skills). The formulas below are the standard SaaS definitions; the upstream skill only names them, so state the denominator and period every time.

## Unit economics for pricing decisions

State the period (monthly or annual), the revenue basis (net of discounts and refunds) and the source data for every figure. Missing data stays "unknown"; do not back-fill it.

| Metric | Formula | Denominator / note |
|---|---|---|
| MRR | Sum of normalized monthly recurring revenue across active subscriptions | Annual plans divided by 12; exclude one-off fees |
| ARR | MRR x 12 | Recurring only |
| Logo churn (monthly) | Customers lost in month / customers at start of month | Start-of-month count, not average |
| Revenue churn (monthly) | MRR lost to cancels and downgrades / MRR at start of month | Expansion excluded (gross) |
| LTV | (ARPA x gross margin %) / churn rate | ARPA and churn on the same period; cap lifetime when churn is near zero |
| CAC | Total sales and marketing spend in period / new customers won in period | Fully loaded, same period |
| LTV:CAC | LTV / CAC | Common target is 3:1 or better; a heuristic, not a law |
| CAC payback (months) | CAC / (ARPA x gross margin %) | Monthly ARPA |
| NRR | (Start MRR + expansion - contraction - churn) / Start MRR | Existing cohort only, new logos excluded |
| Quick ratio | (New MRR + expansion MRR) / (churned MRR + contraction MRR) | Above 4 is commonly read as healthy growth |
| Rule of 40 | Revenue growth % + profit margin % | Pick one margin definition (EBITDA or FCF) and say which |

How to use them in a pricing decision:
- Price change test: recompute LTV and CAC payback at the proposed price using the churn you expect, not the churn you have today. Low-price tiers usually carry higher churn (see pricing-models.md).
- Value metric change: check NRR and quick ratio by segment; a metric that scales with usage should lift NRR.
- Discount policy: model the discount as lower ARPA in LTV, not as a one-off cost.

## Competitor tracking (ongoing, not one-off)

`pricing-page-teardown.md` audits one pricing page once. For ongoing monitoring of the competitive set, keep a landscape record and re-check on a cadence (monthly for pricing, quarterly for positioning).

Landscape map, per competitor: profile (company, target market, positioning), feature matrix, pricing comparison (tiers, model, enterprise signals), honest strengths and weaknesses, trajectory (funding, growth signals).

Competitor types to cover: direct, indirect (adjacent category expanding into yours), DIY or open-source alternatives, and platform-native alternatives. DIY is often the largest by volume.

What to track over time:
- Pricing and packaging: page changes (use archive.org for history), new tiers, free-tier changes, usage-based vs seat-based shifts, overage handling, upgrade triggers, enterprise signals.
- Positioning: homepage headline, "who it's for", lead use cases, comparison pages, social proof. Compare to six months ago.
- Product: changelog and release notes, integrations, API changes.
- Sentiment: churn signals ("migrating away", "alternative to"), praise, and feature gaps. Treat these as proxies, not market share.

Rules:
- Record a primary-source URL and retrieval date for every pricing or claim entry.
- Stars, downloads and mention counts are proxy metrics, not customers or revenue.
- Use only public material; do not disclose private support or customer information.
- Monitoring subscriptions, outreach and publication need the user's authorization; response playbooks stay drafts until then.
