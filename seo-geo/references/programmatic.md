# Programmatic SEO

Pages generated from a data source at scale. Legitimate when each page earns its place;
scaled content abuse when it does not. Policy basis: Google spam policies (scaled content abuse,
site reputation abuse), updated 2026-08-28 (DOCUMENTED). The gates below are third-party
heuristics and are labelled **INFERRED**: Google publishes no page-count or uniqueness numbers.

Playbooks adapted from coreyhaines31/marketingskills programmatic-seo (MIT, Copyright (c) 2025
Corey Haines). Quality gates, templates and URL rules adapted from AgriciDaniel/claude-seo
seo-programmatic (MIT). Rewritten for this skill.

---

## When programmatic is legitimate

The test, verbatim from `onpage-content.md`:

> If you cannot name the unique data field that makes page N different from page N+1 in a way
> a user would care about, the page is scaled content abuse.

Scaled content abuse is judged on **primary purpose and per-page value**, not on templating,
page count or whether AI wrote it. Programmatic is legitimate when:

- Each record carries real, distinct data (prices, specs, stats, listings, setup steps).
- The page answers a query a user actually has, and would be worth publishing even if no
  sibling page existed (the **standalone-value test**).
- A human has reviewed a sample, and the data is kept fresh.

Safe at scale: integration pages with real setup docs, template or tool pages, glossary entries
with examples, product pages with unique specs, data-driven pages with per-record analysis.
Risky at scale: city-name-swapped location pages, "best X for [industry]" with no industry
substance, "[competitor] alternative" with no real comparison data, unreviewed AI pages, and
pages where most of the content is shared template boilerplate. For the policy text and the
scaled-content gate, see `onpage-content.md` and the google-compliance mode.

---

## Playbooks

Twelve patterns. For each: search pattern, what the page must contain, URL shape.

| # | Playbook | Pattern | Value requirements | URL structure |
|---|---|---|---|---|
| 1 | Templates | "[type] template" | Actually usable files or tools, several variants, easy download | `/templates/[type]/` |
| 2 | Curation | "best [category]" | Real evaluation criteria and testing, visible date, not affiliate-driven ranking | `/best/[category]/` |
| 3 | Conversions | "[X] to [Y]" | Accurate live data, working fast tool, related conversions, mobile-friendly | `/convert/[from]-to-[to]/` |
| 4 | Comparisons | "[X] vs [Y]", "[X] alternative" | Honest balanced analysis, real feature data, recommendation by use case, updated | `/compare/[x]-vs-[y]/` |
| 5 | Examples | "[type] examples" | Real high-quality examples, screenshots, filters, why each works | `/examples/[type]/` |
| 6 | Locations | "[service] in [location]" | Real local data and providers, local pricing or rules, not a swapped city name | `/[service]/[city]/` |
| 7 | Personas | "[product] for [audience]" | Segment-specific content, relevant features, testimonials from that segment | `/for/[persona]/` |
| 8 | Integrations | "[product] + [product]" | Real working integration, setup steps, use cases for the combination | `/integrations/[product]/` |
| 9 | Glossary | "what is [term]" | Clear accurate definitions, examples, linked related terms, more than a dictionary | `/glossary/[term]/` |
| 10 | Translations | same content, other languages | Quality human-reviewed translation, cultural localisation, correct hreflang | `/[lang]/[page]/` |
| 11 | Directory | "[category] tools" | Comprehensive coverage, filtering, real detail per listing, regular updates | `/directory/[category]/` |
| 12 | Profiles | "[person or company]" | Accurate sourced information, kept current, original insight, not a Wikipedia rehash | `/companies/[name]/` |

Notes that apply across all twelve:
- Comparisons need real data per pair; a pair with nothing honest to say should not get a page.
- Locations are the most abused pattern. Ten pages differing by a city name fail the gate.
- Translations: use `hreflang` reciprocally and keep each language a real localisation.
- Curation and directories attract affiliate-heavy content; disclose and keep criteria visible.

---

## Choosing a playbook

Start from the assets you already have, not from keyword volume.

| If you have... | Consider... |
|---|---|
| Proprietary data | Stats pages, directories, profiles |
| A product with integrations | Integrations |
| A design or creative product | Templates, examples |
| A multi-segment audience | Personas |
| A local presence | Locations |
| A tool or utility | Conversions |
| Content or expertise | Glossary, curation |
| International potential | Translations |
| A competitor landscape | Comparisons |

**Combine playbooks** where the data supports it: locations + personas ("marketing agencies for
startups in Austin"), curation + locations ("best coworking spaces in San Diego"),
integrations + personas ("Slack for sales teams"), glossary + translations.

---

## Quality gates

All numbers in this table are **INFERRED** (claude-seo seo-programmatic, third-party). Use them
to decide where to look harder, never to claim Google compliance.

| Gate | Threshold | Action |
|---|---|---|
| Pages without content review | 100+ | Warn: content audit before publishing |
| Pages without justification | 500+ | Hard stop: explicit user approval and a thin-content audit |
| Unique content per page | below 40% | Flag as thin content, penalty risk |
| Word count per page | below 300 | Flag for review |
| Human review | 5-10% sample | Review a sample before publishing |
| Rollout | batches of 50-100 pages | Monitor indexing and rankings 2-4 weeks before the next batch |
| Standalone value | pass or fail | "Would this page be worth publishing if no sibling existed?" |

**Unique-content formula:** unique % = words unique to this page / total words on the page x 100,
measured against every other page in the set. Exclude shared header, footer and navigation;
**include** template boilerplate. Pages where most content is shared boilerplate fail.

**Do not publish 500+ pages at once** without an explicit quality review.

**Site reputation abuse (third-party sections).** If a programmatic section is third-party or
hosted content on someone else's domain, treat it as a policy risk. Policy as of 2026-08-28
(DOCUMENTED, developers.google.com/search/blog/2026/08/update-site-reputation-policy): the host's
input and oversight, presentation, quality, stated authorship and near-identical duplication
are weighed holistically. From 2026-08-30 the EEA is handled separately: outside the EEA a manual
action hits the violating section; inside the EEA the section may be categorised as separate and
rank on its own merits. Report the risk for both audiences. Detail: `authority.md`.

---

## Metadata templates

Body uniqueness does not cover metadata. A set can pass the body check and still carry one
generated title and description shape on every URL, which reads as a template to users and raters.

Method (no script ships; do it by hand or in a sheet):
1. Export title and meta description for the whole set.
2. Strip the variable slot (city, product, term) from each. Count distinct remaining skeletons.
3. If one skeleton covers most of the set, the metadata is a template. Rate the site risk
   **high** (INFERRED) and treat it as a gate failure regardless of body uniqueness.
4. Fix by adding a real differentiator per page (a price, a count, a rating, a local fact) in
   the title or description, drawn from the data, not from synonyms.

Titles and descriptions must still be unique per page (`onpage-content.md` section 3).

---

## URL and linking plan

**URLs**
- Lowercase, hyphenated slugs derived from data; unique slug enforced at generation time.
- Hierarchy mirrors the site architecture; under 100 characters; no query parameters for primary
  content; trailing-slash usage matches the rest of the site.

**Internal linking**
- Hub and spoke: a category hub links to every spoke, and each spoke links back.
- Related items: auto-link 3-5 related pages by shared attributes (category, city, feature).
- Descriptive, varied anchors; no exact-match repetition. `BreadcrumbList` from the URL hierarchy.
- Every page reachable from a hub, never orphaned (architecture mode).

**Canonical**
- Self-referencing canonical on every programmatic page.
- Sort and filter variants canonical to the base URL when duplicate or low-value.
- Where a manual page covers the same intent, the manual page is canonical.

**Sitemap**
- One entry per indexable programmatic page; split at 50,000 URLs or 50 MB uncompressed per
  file (protocol limit), with a flat sitemap index (nested indexes are not supported).
- `lastmod` is the real data-update time, not generation time. Exclude noindexed pages.

**Index bloat**
- `noindex` pages that fail the gates; merge thin records into aggregated pages.
- Above roughly 10,000 pages, watch Crawl stats in Search Console (INFERRED threshold).
- Audit monthly: indexed count versus intended count.
- Faceted and paginated variants: see `technical.md` and `local-ecommerce.md`.

For the policy basis and the verbatim scaled-content test, return to `onpage-content.md`.
