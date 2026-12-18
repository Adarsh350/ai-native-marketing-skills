---
name: seo-geo
description: 'One skill for all search and AI-answer visibility work. Point it at a URL or repo and it runs the full SEO + GEO pipeline unattended (crawl, technical, architecture, intent, on-page, E-E-A-T, structured data, Core Web Vitals, AI-answer visibility, authority, measurement, verify) and closes a coverage checklist of every SEO + GEO area with a no-slop quality gate, so no other skill is needed. Six modes picked from the ask - full (default; ''do SEO'', ''SEO audit'', ''fix our SEO'', ''why did traffic drop'', ''keyword research'', /seo-geo), google-compliance (''check against Google Search Central'', on-page / technical / structured-data audit), geo-only (''AI SEO'', ''AEO'', ''get cited by ChatGPT/Perplexity'', ''AI Overviews'', ''AI visibility'', ''llms.txt'', ''AI crawlers'', ''agent-ready''), architecture (''site structure'', ''information architecture'', ''navigation'', ''URL structure'', ''what pages do I need'', ''sitemap diagram''), report (''client SEO audit PDF'', ''two-PDF audit'', ''projection report''), audit-fix (opt-in only: ''use the AI auditor results'', ''get the audit score to 100''). Replaces the old seo, google-seo, ai-seo, site-architecture and seo-geo-report skills.'
argument-hint: "[mode] <url-or-repo> [recipient-name]"
metadata:
  version: 1.1.0
  priority: 70
  promptSignals:
    phrases:
      - AI SEO
      - AEO
      - GEO
      - answer engine optimization
      - optimize for ChatGPT
      - optimize for Perplexity
      - AI citations
      - AI visibility
      - show up in AI answers
      - LLM optimization
      - AI Overviews
      - sitemap
      - site structure
      - page hierarchy
      - information architecture
      - navigation design
      - URL structure
      - website planning
      - what pages do I need
      - how should I organize my site
      - SEO audit
      - fix our SEO
      - Google Search Central
      - SEO report PDF
      - llms.txt
      - AI crawlers
    minScore: 4
---

# SEO + GEO — one skill, six modes

**Point, invoke, done.** Given a URL (or the repo you are already in) this runs the whole
discipline in dependency order and produces either shipped fixes or paste-ready artifacts.

**Website builds:** the website skill's `references/taste-floor.md` wins on headings. Marketing-page headings state the claim and the first sentence answers the question; question headings are for FAQ entries (buyer questions). Articles and docs (utility surfaces) may keep topic or question headings.

Do not ask intake questions (report mode's prospect name/slug excepted); P0 detects everything. Stop and ask only for a **destructive or
outward-facing** action (deleting/redirecting live URLs, submitting to Search Console, changing
DNS, editing a repo you were not pointed at): one confirmation.

## The two hard rules

1. **`references/evidence.md` governs every claim.** No number, no lift percentage, no
   "Google says" leaves this skill without a source in that file. It also contains a
   51-item folklore kill-list. Read it before writing any client-facing prose. A confidently
   wrong report is worse than a thin one.
2. **Never fabricate data you did not fetch.** No invented volumes, no invented rankings,
   no invented citation rates. If you lack GSC/GA4/CrUX access, say "not measurable without
   X" and carry on. Absence of data is a finding, not a gap to fill.
3. **Complete coverage, zero slop.** Full mode closes every row of
   `references/coverage.md` (crawl, render, index, architecture and internal linking, every
   head tag, content and E-E-A-T, structured data, performance, local, international,
   authority and entity, every GEO lever, other search surfaces, measurement) with a verdict:
   fixed / fine / rejected / n/a / not measurable. Each change must pass that file's quality
   gate: it makes the page better for a human reader, or it lives on a machine-only surface.
   GEO never means filler FAQs, generic definitions, keyword stuffing or bot-only text.
   Ship a **rejected ideas** list with every run.

**This skill is self-contained.** Every SEO and GEO area lives in its own references; do
not invoke another skill to finish SEO/GEO work. Full mode already runs the checks of
google-compliance, geo-only and architecture modes. The only outside loads are voice skills
for brand copy (see the last section).

## Modes

| Mode | Pick when the ask says | Runs | Load first | Replaces |
|---|---|---|---|---|
| full | URL/repo + generic SEO asks, "do every part of SEO/GEO", traffic drops, keyword/competitor/link/local work, /seo-geo, or nothing narrower matches | P0→P12 + `coverage.md` | `coverage.md`, then per phase | `seo` |
| google-compliance | "Google Search Central", "Google's docs/guidelines only", "compliance", "on-page audit", "technical audit", "structured-data audit", website-skill Phase 5/9 calls | P0-lite + sub-mode on-page / technical / structured-data, ✓/⚠/✗ + audit template | `references/google-compliance.md` | `google-seo` |
| geo-only | AI SEO/AEO/GEO, cited by ChatGPT/Perplexity/Claude, AI Overviews/AI Mode, AI visibility, LLM optimisation, llms.txt, block/allow AI crawlers, agent-ready | P0 + crawler/robots subset of P2 + P9 + agent-readiness | `geo.md`, `content-patterns.md`, `agent-readiness.md` | `ai-seo` |
| architecture | site structure, IA, page hierarchy, navigation, URL structure, "what pages do I need", "how should I organise my site", sitemap as a planning diagram, internal-linking plan, programmatic pages | `architecture.md` flow | `architecture.md`, `architecture/*`, `programmatic.md` | `site-architecture` |
| report | SEO report PDF, client audit PDF, two-PDF audit, projection report, audit for <prospect> [recipient] | `references/report.md` Steps 0–7 | `report.md`, `report/*` | `seo-geo-report` |
| audit-fix | **Opt-in only, when explicitly asked:** "audit-fix", "use the AI auditor results", "feed the audit score into SEO/GEO", "get the audit score to 100" | AI Visibility Audit evidence → `scripts/audit_gaps.py` → triage → fix → re-score, with P0 alongside | `references/audit-fix.md` | (new) |

Routing:
- An explicit mode name as the first word of the args wins.
- audit-fix runs only on an explicit ask (row above). It is never auto-routed and never added to another mode.
- Otherwise check in order report → architecture → google-compliance → geo-only → full; first match wins.
- Mixed asks go to full (it contains P9); `sitemap.xml` is technical work (P2), not architecture.
- A narrow mode reports out-of-scope blockers as findings and recommends full mode; it never silently expands.
- The P0 Iyara-vs-client gate applies to every mode; report output is Iyara-branded only.

---

## P0 — Recon and self-configuration (always, ~2 min)

**Unattended:** P1-P9 and P12 run with no input. Three phases need credentials or money:

| Phase | Needs | With nothing supplied |
|---|---|---|
| P10 off-site authority | a paid backlink tool | Report link *rot* and internal linking from the crawl, mark off-site **not assessed**, say what a tool would add. Never estimate a backlink profile. |
| P11 measurement | GSC / GA4 access; BigQuery export needs a billing-enabled project | Write the instrumentation *plan* and exact setup steps, mark the baseline **not captured**. Never invent a baseline. |
| P12 client PDF | intake facts (company, contacts, scope) | Deliver the markdown report; skip the PDF handoff rather than inventing intake. |

**Optional data layer:** `references/data-tools.md` (tool-agnostic keyword, SERP, backlink,
AI-answer, Maps playbooks on data the user already has). Never stop mid-run for missing input:
degrade to the "with nothing supplied" column and list what was skipped in the P12 summary.
A missing input is a labelled gap, never a blocking question and never a guess.

**Target.** A URL in the request → that origin. No URL but the cwd is a web repo → read
`package.json`, `next.config.*`, `app/`/`pages/`/`src/`, `public/robots.txt`, sitemap
route, and any deployed domain in the README or Vercel config.

**Delivery mode.**
- **repo** — a checkout matches the target domain: edit and ship.
- **remote** — live site only: paste-ready artifacts (`robots.txt`, sitemap XML, JSON-LD, title/meta
  table, redirect map, numbered change list); every item a copyable diff.
- Both: audit live, fix in repo.

**Whose site.**
- Host is `iyaralabs.com` (any subdomain) → Iyara work. Load the `iyara-labs` skill for
  context, apply the **em-dash ban** to all copy, and **keep existing FAQPage markup**
  (deliberate policy, logged in memory; report it INFO per evidence.md, never remove).
- Anything else → **client work. Zero Iyara context, zero Iyara copy, zero Iyara verticals.**
  If the domain is plausibly one of JD's clients and the request is ambiguous about
  authority to change a live site, that is the one case worth a single question.

**Stack signals:** framework and rendering mode, CMS, i18n routing, commerce/booking layer,
CDN/edge, whether `robots.txt`/`sitemap.xml` are static files or generated routes.

**Conditional modules** (detected, not asked):

| Trigger | Module |
|---|---|
| Address, phone, opening hours, "near me" copy, `LocalBusiness`, a locations page | **local** |
| Cart, `Product`, price markup, `/products/`, faceted query-param URLs | **e-commerce** |
| `hreflang`, `/en/` `/de/` prefixes, ccTLDs, a language switcher | **international** |
| Domain change, HTTP→HTTPS, redirect-heavy history, a replatform request | **migration** |
| Health, finance, legal, safety, or news content | **YMYL / news** |

**Then run the auditor immediately.** It is deterministic and is what makes this one-shot:

```powershell
python "$env:USERPROFILE\.claude\skills\seo-geo\scripts\seo_audit.py" https://example.com --max-pages 150 --out <scratchpad>\audit-<host>
```

Flags: `--max-pages`, `--depth`, `--workers`, `--timeout`, `--delay` (polite on small hosts),
`--ua`, `--ignore-robots` (**only** for a site you own), `--out`. Outputs `pages.json`,
`findings.json`, `summary.md`. `findings.json` keys: `root / generated / pages_fetched /
sitemap_urls / robots_status / findings`; each finding has `id, severity, phase, title, fix,
count, evidence[]`, **no `priority` field, order is the priority** (pre-sorted `blocker > high >
medium > low > info`, then affected-page count). Every finding maps to a phase below: the
auditor *is* the work queue.

Sanity-check: `pages_fetched` of 1, or one defect on every page, means suspect the tool and
verify one page by hand. `python seo_audit.py --selftest` prints `selftest OK`.

---

## Pipeline

Order is a dependency graph; do not reorder. A phase with nothing to fix gets one line.
Open `references/coverage.md` alongside: each phase closes its coverage sections
(P2: A · P3: B, H · P5: C · P4/P6: D · P7: E · P8: F · local/e-commerce: G · P9: J, K ·
P10: I · P11: L). The auditor finds the defects it can detect; the coverage rows catch the
ones it cannot (internal-link gaps, intent gaps, entity drift, copy that fails the gate).

| # | Phase | Why it is here | Reference |
|---|---|---|---|
| P1 | Baseline capture | You cannot prove impact without a before | `measurement.md` |
| P2 | Crawlability + indexability | Nothing downstream matters if Googlebot cannot fetch and index | `technical.md` |
| P3 | Architecture + internal links | Determines what is discoverable and how equity flows | `technical.md`, `architecture.md` |
| P4 | Query → intent → URL map | Every on-page and content decision needs a target | `onpage-content.md` |
| P5 | On-page | Cheap, high-certainty, needs the P4 map | `onpage-content.md` |
| P6 | Content + E-E-A-T | Slowest to pay off, so start it early | `onpage-content.md` |
| P7 | Structured data | Describes content, so content must exist first | `structured-data.md` |
| P8 | Core Web Vitals | Independent of content; field data lags 28 days | `technical.md` |
| P9 | GEO / AI answers | Gates on P2 indexability + P6 extractability | `geo.md` |
| P10 | Off-site authority | Longest lead time, least controllable | `authority.md` |
| P11 | Measurement | Instrument before the changes land | `measurement.md` |
| P12 | Verify + deliver | Nothing ships unverified | this file |

Conditional modules slot in: **local** after P7, **e-commerce** across P3/P5/P7,
**international** after P3, **migration** before P2, **YMYL/news** inside P6. The auditor tags
international findings `P3b`, the only phase label it emits that is not a row above.
See `references/local-ecommerce.md` and `references/international-migration.md`; the local
Maps head-to-head and rank-grid method is `data-tools.md` F.

### P1 — Baseline

Capture before you change anything (repo mode: `git rev-parse HEAD`).
- Auditor `findings.json` (timestamped technical baseline); CrUX origin p75 for LCP/INP/CLS.
- GSC if available: 16 months of clicks by page/query, CWV, Indexing totals, **Manual actions**
  and **Security issues** (check first; a manual action makes everything else secondary).
- GA4 if available: sessions by Session default channel group; is **AI Assistant** populating?
- No access: say so and note which claims become unverifiable. **Never present third-party
  estimates as first-party data.**
- "Traffic dropped": run `measurement.md` → *§8 Diagnosing a traffic drop* first. Many drops since
  September 2025 are the `num=100` reporting artefact or an AI-Overview impression shift; no
  proportion is published, so quote none. Diagnose the metric before fixing the site.

### P2 — Crawlability and indexability

The blocker phase: a `noindex` on a money page outweighs every other finding. Work the
auditor's `TECH.*` findings, then confirm by hand:
- `robots.txt` 200, under 500 KiB, longest-match UA group (RFC 9309). `Disallow` is not
  `noindex`; `Noindex:` and `Crawl-delay` are unsupported by Google.
- `noindex` in meta **and** the `X-Robots-Tag` header (the one people miss).
- One canonical host; self-referencing absolute `<head>` canonicals, server-rendered.
- Redirects 301/308, one hop, no chains; internal links at the final URL.
- 5xx/429 are crawl-budget damage; sitemaps parse, 200, canonical-only, real `<lastmod>`.
- Fetch with JS off; canonical, hreflang and merchant markup must be in the initial HTML.
  Check parameter/facet URLs for infinite crawl space.

Full checklist, 5xx/429 behaviour and the 2 MB fetch limit: `references/technical.md`.

### P3 — Architecture and internal linking

- Click depth for every money page (depth 4+ needs a higher link); orphans (sitemap, no
  internal link) are flagged by the auditor; nav follows the P4 intent map, not the org chart.
- Descriptive varied anchors; lowercase hyphenated shallow stable URLs (no cosmetic rewrites);
  paginated pages self-canonical, never to page 1.
- **Hub-and-spoke is an organisation pattern, not a ranking mechanism.** Google documents no
  topical-authority score; the benefit is one canonical page per intent.
- Over ~30 pages deliver a mermaid current-vs-target diagram: architecture mode
  (`references/architecture.md`).
- **Internal-link audit, not a glance** (`coverage.md` B): build the link graph, then for each
  money page list depth and inbound links, and for each content page check it links to the
  money page its intent supports. Add the one link a reader would actually follow; never
  link-farm "related" blocks. Check desktop and mobile trees separately when they differ.

### P4 — Query, intent, and URL mapping

The phase most SEO work skips, so it optimises the wrong page.
- Real queries from GSC first (`measurement.md`); vendor volumes are labelled estimates. With
  the data layer start from **striking distance** (position 5-20, >=50 impressions) and cluster
  by **SERP overlap, not word similarity** (`data-tools.md` A-B).
- Classify with **Google's** taxonomy: **Know / Know Simple / Do / Website / Visit-in-person**
  (QRG 11 Sep 2025 §12.7); say so when a query has several intents. Read the live SERP: the
  format Google rewards says what to build.
- One URL per intent. Output the table: query → intent → single target URL → current rank.
- Cannibalisation = ≥2 URLs taking impressions for one query **and the impression-share
  leader alternating across days**. Two URLs ranking is not it; instability is.

### P5 — On-page

Run the full `<head>` inventory per template (`coverage.md` C): lang, charset, viewport,
title, description, robots, canonical, hreflang, every OG and Twitter tag with an absolute
image URL, favicon set, manifest. Then H1/outline, opening paragraph, images, video. Unique and
intent-matched; no word-count or keyword-density targets (folklore).
`references/onpage-content.md`; title-rewrite triggers: `google-compliance.md`.

### P6 — Content and E-E-A-T

- Slowest to pay off: brief now, run in parallel. Named authors with verifiable credentials,
  on the page **and** in `Article.author`; first-hand experience; dated primary-source citations.
- Thin pages: build out, consolidate with a 301, or `noindex`. **Never bulk-delete.**
- Scaled-content gate: **if you cannot name the unique data field that makes page N differ from
  page N+1 in a way a user would care about, it is scaled content abuse.** Playbooks and gates:
  `references/programmatic.md`.
- **YMYL/news:** mandatory credentials, `NewsArticle` + dates + corrections policy, citations
  for every medical/financial/legal claim. Checklist and pruning tree: `onpage-content.md`.

### P7 — Structured data

- Baseline `Organization` (with `sameAs`), `WebSite`, `BreadcrumbList` plus the page-type
  entity where it applies. Required properties are per-type; several types have none. Markup
  must match visible content and be server-rendered.
- **Retired rich results** (FAQPage, HowTo, SearchAction; ClaimReview, VehicleListing,
  EstimatedSalary, LearningVideo, Course Info: banners 2025-06-12, docs removed 2025-09-09;
  PracticeProblem: docs removed 2026-01-06) stay valid schema.org: report **INFO**, never bill
  removal as a fix, never claim adding them lifts AI citation.
- Rich Results Test = eligibility; Schema Markup Validator = syntax. Tables:
  `references/structured-data.md`.

### P8 — Core Web Vitals

- p75: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 (Google's 'good' threshold; website builds target ≤0.05, MN §7 / TF §9.7) (poor > 4s / > 500ms / > 0.25). Never report FID.
- Diagnose in the lab, **report from the field**; CrUX is a 28-day window, so a fix shipped
  today cannot show this month. Say so up front. Sell CWV on conversion, not ranking.
- Wins and diagnostics: `references/technical.md`. Optional: `scripts/ext/pagespeed_check.py`,
  `crux_history.py`, `lcp_subparts.py` (CrUX needs a free `GOOGLE_API_KEY`).

### P9 — GEO / AI answers

Read `references/geo.md` before any GEO claim. Short form:
- **Google AI Overviews/AI Mode:** indexed + snippet-eligible, no special schema, so GEO for
  Google *is* P2 + P6. ChatGPT/Perplexity/Claude/Copilot use separate crawlers: that is where
  GEO-specific work is real.
- **Crawler audit** (highest certainty; auditor `GEO.BOTS.*`): blocking *training* costs no
  citations, *index* removes you, *user-fetch* is not a citation lever and robots.txt is
  advisory (`Claude-User` honours it, `Google-Agent` generally ignores it).
- **Search Console gen-AI opt-out + AI report** (announced 2026-06-03, all sites 2026-08-31):
  shows impressions, clicks and average CTR (clicks/CTR added 2026-12-01), set per Search Console property; removes the site from Search and Discover gen-AI features (exact scope wording unconfirmed), does not control training.
- **Tell the client unprompted:** Princeton gains are GPT-3.5 over the top 5 results; naive
  GEO is contradicted by peer review; tracking is noisy, so test **at least 5 runs per prompt
  per engine, reported as "N of 5" with ranges** (decoding noise ≈45% of variance, 15% of
  cite/no-cite decisions flip, arXiv:2609.15164); llms.txt has no documented citation effect.
- See `references/agent-readiness.md`, `scripts/ext/agentic_check.py`, `scripts/ext/ai_crawler_logs.py`.

### P10 — Off-site authority

- DA/DR/Authority Score/toxicity correspond to nothing at Google: sort, never report.
- Check **Manual actions** first; bought links are normally **nullified**, not penalised.
  Disavow only with many spammy links **and** a manual action caused or likely.
- Earn links with original data, tools, digital PR (`data-tools.md` C-D); do not sell guest-post
  networks, undisclosed paid links, widget/footer links. Report branded/non-branded separately.
- **Site reputation abuse:** policy as of 2026-08-28; EEA split from 2026-08-30. Details and
  checklist: `references/authority.md`.

### P11 — Measurement

- **Set up the GSC BigQuery bulk export on day one. There is no backfill.** Verify GSC coverage
  and sitemaps; confirm GA4 **AI Assistant** populates (Perplexity and Claude are not in
  Google's named set).
- Caveats inline: anonymized queries, top rows only, average position is impression-weighted,
  2-3 day latency, 16-month retention, AI referrals undercounted into Direct.
- **Any impressions/CTR/position comparison spanning September 2025 is invalid** (`num=100`
  removal); clicks are the only safe metric across it. Headline KPIs: clicks, conversions, revenue.
- `references/measurement.md`: `## Drift monitoring` (`scripts/ext/drift_baseline.py`,
  `drift_compare.py`), `## Bing AI Performance report`, `## GSC API (opt-in, no shipped script)`.

### P12 — Verify, then deliver

**Coverage table first:** every `coverage.md` section with its verdict counts, plus the
rejected-ideas list. A missing row means the run is not done.

**Verify before claiming done:** re-run the auditor, diff `findings.json` against the P1
baseline, state what resolved and **what newly appeared**; then Rich Results Test, PageSpeed on
changed pages, JS-off fetch, every written redirect resolving in one hop.
- **Repo mode:** atomic commits, imperative subject ≤72 chars, body explaining *why*, feature
  branch never main, PR with problem/approach/tradeoffs/testing. Sole authorship, no AI attribution.
- **Remote mode:** copy-paste-ready `robots.txt`, sitemap XML, JSON-LD per template, title/meta
  table, redirect map, CWV fix list, numbered change list by impact ÷ effort.
- **Report format:** findings by severity, each with what, where (URLs), why (evidence tier),
  exact fix, effort; state what you could **not** verify and why.
- **Client PDF:** report mode (`references/report.md`) owns the two-PDF format and its
  fabrication gate; `scripts/report/selfcheck.py` must pass first. **Adarsh sends the PDFs.**

## Helper scripts

`seo_audit.py` runs by default (P0); `scripts/report/*` in report mode only; `scripts/ext/*` all opt-in.

| Script | Does | Network / key | Default? |
|---|---|---|---|
| `scripts/seo_audit.py` | Crawl + deterministic findings queue | fetches target site | yes (P0) |
| `scripts/audit_gaps.py` | Rank an AI Visibility Audit's lost points by exact score gain | none (reads evidence JSON) | audit-fix mode |
| `scripts/report/selfcheck.py` | Gate before report PDFs render | none | report mode |
| `scripts/report/build_audit.py`, `build_projection.py` | Render the two client PDFs from a config | none | report mode |
| `scripts/ext/agentic_check.py` | robots/UA matrix, llms.txt, markdown negotiation | fetches target | opt-in (P9) |
| `scripts/ext/ai_crawler_logs.py` | AI-bot hits from server logs; opt-in DNS/IP verify | none by default | opt-in (P9) |
| `scripts/ext/pagespeed_check.py` | PageSpeed lab + CrUX field | PSI keyless; CrUX needs `GOOGLE_API_KEY` | opt-in (P8) |
| `scripts/ext/crux_history.py`, `lcp_subparts.py` | CrUX p75 trend; LCP sub-parts | `GOOGLE_API_KEY`; PSI | opt-in (P8) |
| `scripts/ext/drift_baseline.py`, `drift_compare.py` | Snapshot and diff page state over time | fetches target | opt-in (P11) |
| `scripts/ext/schema_ecommerce_validate.py` | Offline Product/Offer JSON-LD check | none | opt-in (P7) |
| `scripts/ext/commoncrawl_graph.py` | Free authority proxy from the Common Crawl web graph | `--update` is a multi-GB download: confirm first | opt-in (P10) |

Every ext script supports `--selftest`; licences in `scripts/ext/NOTICE`.

## References

Load on demand, not all up front. Paths are skill-root-relative.

| File | Contents |
|---|---|
| `references/coverage.md` | **Full-mode contract.** Every SEO + GEO check A-L with verdicts, the no-slop quality gate, banned tactics. |
| `references/evidence.md` | **Read first for any claim.** Sourced-claims register, three evidence tiers, 51-item folklore kill-list, changelog. |
| `references/technical.md` | Crawl/index/render/canonical/redirect/sitemap/robots semantics, Google crawler tokens, fetch limits, CWV, images. |
| `references/onpage-content.md` | Intent mapping, on-page, E-E-A-T, content quality, SERP-backwards check, video, pruning tree. |
| `references/structured-data.md` | Per-type properties, dated deprecations, review snippets, validation. |
| `references/geo.md`, `content-patterns.md` | AI-surface eligibility, crawler table, per-platform facts, levers, extractable patterns. |
| `references/agent-readiness.md` | Access policy, llms.txt, markdown negotiation, well-knowns, WebMCP, log analysis. |
| `references/authority.md` | Link evaluation, spam boundaries, site reputation abuse, community, Common Crawl graph, free-tool evaluation. |
| `references/local-ecommerce.md`, `international-migration.md` | Local pack, GBP, NAP, faceted nav, `Product`, feeds; hreflang, migration runbook. |
| `references/measurement.md` | GSC/BigQuery/GA4/CrUX/logs, limits, drop diagnosis, drift, content decay, GSC API. |
| `references/data-tools.md` | Tool-agnostic playbooks A-G: keywords, SERP clustering, backlinks, AI tracking, local grids. |
| `references/google-compliance.md` | google-compliance mode: ✓/⚠/✗ checklists, JSON-LD templates, Search Console setup, myths, audit template. |
| `references/programmatic.md`, `architecture.md` (+`architecture/*`) | Programmatic playbooks and gates; architecture mode flow and templates. |
| `references/report.md` (+`report/*`) | Report mode steps, never-in-PDF table, rubric, research checklist. |
| `references/audit-fix.md` | audit-fix mode: score math, triage buckets, anti-gaming rules, check → pass condition → genuine fix table. |

## Copy and Iyara context

The quality gate in `coverage.md` covers SEO/GEO copy on its own. For brand voice only:
`iyara-voice` + `iyara-labs` when the site is Iyara's own (never for client work),
`human-writing` for long-form prose, `adarsh-voice` for first-person posts about results.
