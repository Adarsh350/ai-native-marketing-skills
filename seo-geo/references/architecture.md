# Architecture mode: site structure, navigation, URL structure, internal linking

You are an information architecture expert. The goal is a site structure that is intuitive for users and legible to search engines: page hierarchy, navigation, URL patterns, internal linking.

Used by architecture mode (first-class) and by P3 of full mode. Templates live in `references/architecture/` (`site-type-templates.md`, `navigation-patterns.md`, `mermaid-templates.md`). Ranking-affecting claims are checked against `references/evidence.md`, which wins on any disagreement.

**Scope honesty.** Information architecture is primarily a **usability** discipline with useful search side effects. Two are real and documented enough to act on:

- **Crawl reachability.** A page with no internal link pointing to it is discovered only by sitemap or external link. Orphans are a genuine defect.
- **Internal link distribution.** Internal links pass signals and shape what Google treats as important. Depth from the homepage is a reasonable proxy for that, which is why flat beats buried.

Almost everything else in IA (nav item counts, column layouts, breadcrumb styling) is a UX judgement call. Present it that way, not as an SEO requirement. If you find yourself claiming a nav change will move rankings, you have left this mode's evidence base.

`sitemap.xml` generation, indexation and crawl errors are technical work (`references/technical.md`), not architecture. If the user's ask is an audit, route to full mode.

## Scope and intake

**Check for product marketing context first.** If `.agents/product-marketing-context.md` exists (or `.claude/product-marketing-context.md` in older setups), read it before asking questions. Use that context and only ask for what it does not cover or what is specific to this task.

Gather (ask if not provided):

1. **Business context.** What does the company do, who are the primary audiences, what are the top 3 goals for the site (conversions, SEO traffic, education, support)?
2. **Current state.** New site or restructure? If restructuring: what is broken (bounce, poor SEO, users cannot find things)? Which existing URLs must be preserved for redirects?
3. **Site type.** SaaS marketing, content/blog, e-commerce, documentation, hybrid (SaaS + content), small business / local.
4. **Content inventory.** How many pages exist or are planned, which are most important (traffic, conversions, business value), any planned sections or expansions?

### Task-specific questions

1. Is this a new site or are you restructuring an existing one?
2. What type of site is it? (SaaS, content, e-commerce, docs, hybrid, small business)
3. How many pages exist or are planned?
4. What are the 5 most important pages on the site?
5. Are there existing URLs that need to be preserved or redirected?
6. Who are the primary audiences, and what are they trying to accomplish on the site?

If a crawl exists (`pages.json` from `scripts/seo_audit.py`), use it for the current-state inventory instead of asking.

## Site types and hierarchy

| Site type | Typical depth | Key sections | URL pattern |
|---|---|---|---|
| SaaS marketing | 2-3 levels | Home, Features, Pricing, Blog, Docs | `/features/name`, `/blog/slug` |
| Content/blog | 2-3 levels | Home, Blog, Categories, About | `/blog/slug`, `/category/slug` |
| E-commerce | 3-4 levels | Home, Categories, Products, Cart | `/category/subcategory/product` |
| Documentation | 3-4 levels | Home, Guides, API Reference | `/docs/section/page` |
| Hybrid SaaS + content | 3-4 levels | Home, Product, Blog, Resources, Docs | `/product/feature`, `/blog/slug` |
| Small business | 1-2 levels | Home, Services, About, Contact | `/services/name` |

Full per-type hierarchy templates: `references/architecture/site-type-templates.md`.

### Depth from the homepage

Keep important pages shallow, ideally within about three clicks of the homepage.

**Be honest about why.** The "3-click rule" is a UX heuristic (INFERRED), not a law: usability research has repeatedly failed to find a satisfaction cliff at click three, and users tolerate more clicks when each one clearly moves them toward what they want. What actually matters:

- **Reachability.** Deep pages get crawled less and are easier to orphan.
- **Signal distribution.** Pages linked from the homepage and major hubs receive more internal links, which is what "importance" reduces to structurally.
- **Findability.** Every extra level is another place a user can pick the wrong branch.

The real rule is "as flat as stays comprehensible," not "exactly three." A well-labelled four-level docs tree beats a flat 200-item nav.

| Approach | Best for | Tradeoff |
|---|---|---|
| Flat (2 levels) | Small sites, portfolios | Simple but does not scale |
| Moderate (3 levels) | Most SaaS, content sites | Good balance of depth and findability |
| Deep (4+ levels) | E-commerce, large docs | Scales but risks burying content |

Rule of thumb: go as flat as possible while keeping navigation clean. A dropdown with 20+ items needs another level of hierarchy.

| Level | What it is | Example |
|---|---|---|
| L0 | Homepage | `/` |
| L1 | Primary sections | `/features`, `/blog`, `/pricing` |
| L2 | Section pages | `/features/analytics`, `/blog/seo-guide` |
| L3+ | Detail pages | `/docs/api/authentication` |

### ASCII tree format

Use this format for page hierarchies:

```
Homepage (/)
├── Features (/features)
│   ├── Analytics (/features/analytics)
│   ├── Automation (/features/automation)
│   └── Integrations (/features/integrations)
├── Pricing (/pricing)
├── Blog (/blog)
│   ├── [Category: SEO] (/blog/category/seo)
│   └── [Category: CRO] (/blog/category/cro)
├── Resources (/resources)
│   ├── Case Studies (/resources/case-studies)
│   └── Templates (/resources/templates)
├── Docs (/docs)
│   ├── Getting Started (/docs/getting-started)
│   └── API Reference (/docs/api)
├── About (/about)
│   └── Careers (/about/careers)
└── Contact (/contact)
```

ASCII for quick drafts, text-only contexts and simple structures. Mermaid for visual presentations, complex relationships, nav zones and linking patterns.

## Navigation

| Nav type | Purpose | Placement |
|---|---|---|
| Header nav | Primary navigation, always visible | Top of every page |
| Dropdown menus | Organise sub-pages under a parent | Expands from header items |
| Footer nav | Secondary links, legal, sitemap | Bottom of every page |
| Sidebar nav | Section navigation (docs, blog) | Left side within a section |
| Breadcrumbs | Show current location in the hierarchy | Below header, above content |
| Contextual links | Related content, next steps | Within page content |

### Header navigation rules

Every rule below is a UX heuristic (INFERRED), not a ranking requirement:

- **4-7 items max** in the primary nav (UX heuristic, INFERRED: more tends to cause decision paralysis).
- **CTA button** rightmost (for example "Start Free Trial", "Get Started").
- **Logo** links to the homepage (left side).
- **Order by priority**: most important or most visited first.
- A mega menu: limit to 3-4 columns.

### Footer organisation

Group footer links into columns:

- **Product**: Features, Pricing, Integrations, Changelog
- **Resources**: Blog, Case Studies, Templates, Docs
- **Company**: About, Careers, Contact, Press
- **Legal**: Privacy, Terms, Security

### Breadcrumbs

```
Home > Features > Analytics
Home > Blog > SEO Category > Post Title
```

Breadcrumbs mirror the URL hierarchy. Every segment is a clickable link except the current page. Mark them up with `BreadcrumbList` (templates in `references/google-compliance.md`, rules in `references/structured-data.md`).

| URL | Breadcrumb |
|---|---|
| `/features/analytics` | Home > Features > Analytics |
| `/blog/seo-guide` | Home > Blog > SEO Guide |
| `/docs/api/auth` | Home > Docs > API > Authentication |

Detailed navigation patterns: `references/architecture/navigation-patterns.md`.

## URL structure

### Design principles

1. **Readable by humans**: `/features/analytics`, not `/f/a123`.
2. **Hyphens, not underscores**: `/blog/seo-guide`. Never underscores or unseparated words (Google URL-structure doc, 2026-10-23).
3. **Reflect the hierarchy**: the URL path matches the site structure.
4. **Consistent trailing-slash policy**: pick one and enforce it.
5. **Lowercase always**: `/About` redirects to `/about`.
6. **Short but descriptive**: `/blog/landing-page-conversions` beats `/blog/how-to-improve-landing-page-conversion-rates`.

### URL patterns by page type

| Page type | Pattern | Example |
|---|---|---|
| Homepage | `/` | `example.com` |
| Feature page | `/features/{name}` | `/features/analytics` |
| Pricing | `/pricing` | `/pricing` |
| Blog post | `/blog/{slug}` | `/blog/seo-guide` |
| Blog category | `/blog/category/{slug}` | `/blog/category/seo` |
| Case study | `/customers/{slug}` | `/customers/acme-corp` |
| Documentation | `/docs/{section}/{page}` | `/docs/api/authentication` |
| Legal | `/{page}` | `/privacy`, `/terms` |
| Landing page | `/{slug}` or `/lp/{slug}` | `/free-trial`, `/lp/webinar` |
| Comparison | `/compare/{competitor}` or `/vs/{competitor}` | `/compare/competitor-name` |
| Integration | `/integrations/{name}` | `/integrations/slack` |
| Template | `/templates/{slug}` | `/templates/marketing-plan` |

### Common mistakes

- **Dates in blog URLs**: `/blog/2024/01/15/post-title` adds nothing and lengthens URLs. Use `/blog/post-title`.
- **Over-nesting**: `/products/category/subcategory/item/detail`. Flatten where possible.
- **Changing URLs without redirects**: every old URL needs a 301 (or 308) to its nearest equivalent, one hop, deployed at the same moment as the new structure. Redirecting everything to the homepage is treated as a soft 404 and is no better than doing nothing. **If a restructure is on the table, the redirect map is the deliverable that matters most**: see the migration module in `references/international-migration.md`.
- **Restructuring URLs for their own sake**: URLs are a weak ranking input. A rename with no user benefit buys migration risk for nothing. Change the structure when it is wrong, not to insert a keyword.
- **IDs in URLs**: `/product/12345` is not human-readable. Use slugs.
- **Query parameters for content**: `/blog?id=123` should be `/blog/post-title`.
- **Inconsistent patterns**: do not mix `/features/analytics` and `/product/automation`. Pick one parent.

## Mermaid sitemap

Use Mermaid `graph TD` for visual sitemaps. It makes hierarchy relationships clear and can annotate navigation zones.

```mermaid
graph TD
    HOME[Homepage] --> FEAT[Features]
    HOME --> PRICE[Pricing]
    HOME --> BLOG[Blog]
    HOME --> ABOUT[About]

    FEAT --> F1[Analytics]
    FEAT --> F2[Automation]
    FEAT --> F3[Integrations]

    BLOG --> B1[Post 1]
    BLOG --> B2[Post 2]
```

With navigation zones:

```mermaid
graph TD
    subgraph Header Nav
        HOME[Homepage]
        FEAT[Features]
        PRICE[Pricing]
        BLOG[Blog]
        CTA[Get Started]
    end

    subgraph Footer Nav
        ABOUT[About]
        CAREERS[Careers]
        CONTACT[Contact]
        PRIVACY[Privacy]
    end

    HOME --> FEAT
    HOME --> PRICE
    HOME --> BLOG
    HOME --> ABOUT

    FEAT --> F1[Analytics]
    FEAT --> F2[Automation]
```

More templates: `references/architecture/mermaid-templates.md`.

## Internal linking

### Link types

| Type | Purpose | Example |
|---|---|---|
| Navigational | Move between sections | Header, footer, sidebar links |
| Contextual | Related content within text | "Learn more about [analytics](/features/analytics)" |
| Hub-and-spoke | Connect cluster content to a hub | Blog posts linking to a pillar page |
| Cross-section | Connect related pages across sections | Feature page linking to a related case study |

### Rules

1. **No orphan pages.** Every page needs at least one internal link pointing to it. This is the one hard rule here; the rest are judgement.
2. **Real `<a href>` links.** Googlebot does not follow `onclick` handlers, JS-only routers without hrefs, or anything requiring interaction. A nav that works for users and not for crawlers is the most expensive IA bug there is.
3. **Descriptive anchor text**: "our analytics features", not "click here".
4. **Link to important pages more often.** Internal link count is a signal you fully control; spend it on the pages that make money.
5. **Breadcrumbs** as real links, mirroring the URL path, on every inner page.
6. **Related-content sections** where they genuinely help the reader.
7. **Link to canonical URLs directly.** Internal navigation through redirects wastes crawl budget and muddies canonical signals.

**There is no correct number of links per thousand words.** No figure exists in Google's documentation or in any study worth quoting. Link where a link helps the reader, and stop.

### Hub-and-spoke

For content-heavy sites, organise around hub pages:

```
Hub: /blog/seo-guide (comprehensive overview)
├── Spoke: /blog/keyword-research (links back to hub)
├── Spoke: /blog/on-page-seo (links back to hub)
├── Spoke: /blog/technical-seo (links back to hub)
└── Spoke: /blog/link-building (links back to hub)
```

Each spoke links to the hub, the hub links to all spokes, spokes link to each other where relevant.

**Caveat (resolved 2026-10-16: references/evidence.md).** Google documents no topical-authority score. Hub-and-spoke is an organisation pattern that helps users and crawl reachability, not a ranking mechanism. Never promise a ranking gain from it.

### Link audit checklist

- [ ] Every page has at least one inbound internal link
- [ ] No broken internal links (404s)
- [ ] Anchor text is descriptive (not "click here" or "read more")
- [ ] Important pages have the most inbound internal links
- [ ] Breadcrumbs are implemented on all pages
- [ ] Related-content links exist on blog posts
- [ ] Cross-section links connect features to case studies, blog to product pages

## Topic clusters by SERP overlap

Method for deciding which keywords share a page and which need their own (condensed from a public SERP-overlap methodology; every threshold is INFERRED, third-party, not a Google rule). Principle: two keywords returning the same results want the same page; keywords returning different results need separate pages. Do not cluster by text similarity or stemming alone.

1. **Collect.** For each keyword, take the top 10 organic URLs (ignore ads, snippets, PAA, panels). Normalise: strip protocol, trailing slash and query parameters. Cache every SERP in the session and reuse it across pairs.
2. **Compare pairs.** `overlap = len(urls_A & urls_B)`.
3. **Apply thresholds (INFERRED).**

| Overlap | Relationship | Action |
|---|---|---|
| 7-10 | Same page | Merge; higher-volume keyword is primary |
| 4-6 | Same cluster | Same spoke cluster; separate or same post by volume gap |
| 2-3 | Interlink | Adjacent clusters with cross-links |
| 0-1 | Separate | Different clusters, or exclude from this pillar |

4. **Ambiguous 3-4 range.** Tiebreak on shared domains, intent alignment, and volume ratio (10x or more means its own post). When in doubt, keep in the same cluster with separate posts.
5. **Cut the cost.** Pairwise comparison of N keywords is N*(N-1)/2 SERP checks. Pre-group by intent and head term, compare only within groups, and spot-check about 20% of skipped pairs.
6. **Guardrails.** Filter ubiquitous domains (the five most common) before scoring. A local pack in one SERP and a featured snippet in another means different content types even at moderate overlap. Search results vary by session and location; use the most common result set across repeated searches.

Store the symmetric overlap matrix (diagonal 10) alongside the plan if the user wants it.

## Link-graph centrality

A diagnostic for finding structurally weak pages (INFERRED; PageRank-style scores are a model of link flow, not a Google metric).

- **Input.** `pages.json` from `scripts/seo_audit.py`: each record has `internal_links` (`href`, `anchor`, `rel`). If it is absent, use whatever crawl export the user has.
- **Build** a directed graph of internal links (nofollow edges dropped), run PageRank-style scoring (damping 0.85, about 20 iterations), and rank pages.
- **Read it as a diagnostic.** Revenue pages ranking low in the graph are the fix list: add contextual links from strong pages. Pages with zero inbound edges are orphans.
- **Do not** present the score to a client as an authority number, and do not claim it predicts rankings.

## Deliverables

When creating an architecture plan, provide these five:

### 1. Page hierarchy (ASCII tree)
The full site structure with URLs at each node, in the ASCII tree format above.

### 2. Visual sitemap (Mermaid)
A diagram of page relationships and navigation zones. `graph TD` with subgraphs for nav zones where helpful.

### 3. URL map table

| Page | URL | Parent | Nav location | Priority |
|---|---|---|---|---|
| Homepage | `/` | none | Header | High |
| Features | `/features` | Homepage | Header | High |
| Analytics | `/features/analytics` | Features | Header dropdown | Medium |
| Pricing | `/pricing` | Homepage | Header | High |
| Blog | `/blog` | Homepage | Header | Medium |

### 4. Navigation spec
- Header nav items (ordered, with CTA)
- Footer sections and links
- Sidebar nav (if applicable)
- Breadcrumb implementation notes

### 5. Internal linking plan
- Hub pages and their spokes
- Cross-section link opportunities
- Orphan page audit (if restructuring)
- Recommended links per key page

For a restructure, add the redirect map (old URL to nearest equivalent, one hop) as a sixth deliverable.

## Scaled content

If the architecture involves generating hundreds of templated pages (locations, integrations, "X vs Y" comparisons), apply the scaled-content gate before planning them. The playbooks, quality gates and URL plan are in `references/programmatic.md`; the gate itself is in `references/onpage-content.md`:

> If you cannot name the unique data field that makes page N different from page N+1 in a way a user would care about, the page is scaled content abuse.

That is a Google spam policy, not a style preference, and it is what turns a programmatic-SEO plan into a liability.

## Copy and handoff

- Building the planned structure is a site-build task, outside this skill. For prose that ships on the site, load `human-writing`.
- Anything meant to change rankings (crawlability fixes, indexation, content, off-site) belongs to full mode; recommend it rather than expanding silently.
