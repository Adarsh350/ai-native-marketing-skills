# Coverage contract — every area, one pass

Full mode is not done until **every row below has a verdict**. This file is the checklist;
the linked reference holds the detail. Nothing here needs another skill.

Verdicts (one per row, recorded in the P12 summary):
- **fixed** — changed, with the commit or artifact that changed it
- **fine** — checked, already correct (say how you checked)
- **rejected** — a checklist item that would add slop or risk on this site; one-line reason
- **n/a** — the trigger does not exist on this site (no locations, no products, one language)
- **not measurable** — needs access you do not have; name the access

A row with no verdict is an unfinished run. "Looked fine" without a check is not a verdict.

---

## The quality gate (applies to every row)

SEO and GEO work must make the page **better for the human reading it**. Before shipping any
change, it passes all five:

1. **Would you ship it with no search engine in the world?** If the only reader who benefits
   is a crawler, it is slop. Exception: machine-only surfaces that humans never see
   (`robots.txt`, sitemaps, JSON-LD, `llms.txt`, Markdown twins, meta tags).
2. **Does it say something true and specific to this business?** Generic definitions
   ("What is AI?"), restated headings, and paragraphs that would fit any competitor fail.
3. **Is it shorter or clearer than what it replaces?** Prefer rewriting an opening, tightening
   a heading or adding one real link over adding a section.
4. **Is every fact sourced?** Numbers, client names, outcomes, credentials come from the site,
   the repo or the user. Never invent them (hard rule 2).
5. **Does it match the site's voice and design?** A bolted-on FAQ block, a keyword-stuffed
   footer, or an off-brand "Key takeaways" box fails even if the words are fine.

**Banned as GEO/SEO tactics** (log as *rejected* if a checklist would suggest them):
filler FAQs nobody asks; "In this article we will…" intros; keyword-stuffed headings, alt
text, anchors or footers; doorway/city-swap pages; hidden or bot-only text; AI-written
"ultimate guides" padding word count; fake freshness (bumping `dateModified` with no edit);
invented stats, testimonials or reviews; schema describing content not on the page;
"TL;DR"/"Key takeaways" boxes added only for extraction when the opening already answers.

Keep a **rejected ideas** list in the deliverable. It proves the area was considered.

---

## A. Crawl, render, index — `technical.md` §1-9, `google-compliance.md` Technical

| # | Check |
|---|---|
| A1 | `robots.txt`: 200, parses, longest-match groups, no accidental `Disallow` of assets/money pages, sitemap line |
| A2 | `noindex` in meta **and** `X-Robots-Tag`; staging/preview hosts not indexable; production not `noindex` |
| A3 | One canonical host (www vs apex, http→https, trailing slash) with one-hop 301/308 |
| A4 | Self-referencing absolute canonical on every indexable page, in server HTML; no canonical to redirected/404/noindex URLs |
| A5 | Redirect inventory: no chains or loops, internal links point at final URLs, old URLs still resolve |
| A6 | Status codes: 404 or 410 for missing pages (Google treats them the same; no soft 404s), no 5xx/429 under crawl |
| A7 | XML sitemap(s): 200, canonical 200 URLs only, real `lastmod`, every indexable page included, none excluded by robots |
| A8 | JS rendering: fetch with JS off; title, meta, canonical, H1, body copy, links and JSON-LD present in initial HTML |
| A9 | Internal links are real `<a href>` (not onclick/router-only); no fragment-only navigation for content |
| A10 | Parameter, filter, sort, session and tracking URLs: no infinite crawl space; canonical or blocked |
| A11 | Pagination: crawlable links, page 2+ self-canonical |
| A12 | Googlebot fetch limits: HTML and critical resources under the documented limit (`technical.md`) |
| A13 | Mobile-first parity: phone and desktop serve the same content, links, structured data and meta (dynamic serving and UA rewrites especially) |
| A14 | HTTPS everywhere, valid cert, no mixed content, HSTS |
| A15 | Custom 404 page useful (search/links home), returns 404 |
| A16 | Duplicate content: print views, `?ref=`, uppercase variants, `/index` paths, preview deploys |

## B. Site architecture and internal linking — `technical.md` §10, `architecture.md`

Run this as an **audit**, not a glance:
1. Build the link graph from the auditor's `pages.json` (or a repo grep of `href=`/`<Link`).
2. For every money page: click depth, inbound internal link count, which pages link to it.
3. For every content page: does it link out to the money page its intent supports?
4. List orphans, near-orphans (1 inbound link), and dead-ends (no contextual out-links).
5. Fix with the strongest honest link available: nav → hub → contextual body link → related module.

| # | Check |
|---|---|
| B1 | Money pages at depth ≤3; nav reflects the P4 intent map |
| B2 | No orphans; sitemap-only pages linked from somewhere relevant |
| B3 | Contextual body links between related pages (service ↔ industry ↔ case study ↔ article), only where a reader would follow them |
| B4 | Descriptive, varied anchor text; no "click here", no one exact anchor across many URLs |
| B5 | Breadcrumbs visible on deep pages and matching `BreadcrumbList` |
| B6 | Footer and nav links not bloated; no internal `nofollow` |
| B7 | URL structure: lowercase, hyphens, shallow, stable; no cosmetic rewrites |
| B8 | Hubs exist for each topic cluster with one canonical page per intent (`onpage-content.md` §6) |
| B9 | Broken internal links and links to redirects: zero |
| B10 | Desktop and mobile navigation expose the same important links |

## C. Head tags and on-page — `onpage-content.md` §3, `google-compliance.md` On-page

Full `<head>` inventory per template:

| # | Check |
|---|---|
| C1 | `<html lang>` correct; `<meta charset>`; `<meta name="viewport">` |
| C2 | `<title>` unique, intent-matched, distinguishing words first, brand last |
| C3 | `meta description` unique, written as SERP copy for the page's real intent |
| C4 | `meta robots` only where intended; `max-snippet`/`max-image-preview:large` not accidentally restrictive |
| C5 | Canonical (see A4); `hreflang` set if multilingual (see H) |
| C6 | Open Graph: `og:title`, `og:description`, `og:url` (canonical), `og:type`, `og:image` (1200×630, absolute URL, real `alt`), `og:site_name`, `og:locale` |
| C7 | Twitter/X: `twitter:card=summary_large_image`, title, description, image |
| C8 | Favicon set (ico/svg, `apple-touch-icon`), web manifest, `theme-color`; favicon meets Google's favicon rules |
| C9 | One H1 matching intent; logical H2/H3 outline; no headings used for styling |
| C10 | Opening paragraph answers the page's main question in plain words (also GEO, see J3) |
| C11 | Images: descriptive filenames, `alt` on content images, `alt=""` on decorative, `width`/`height`, modern formats, `srcset`, lazy below the fold only |
| C12 | Video: crawlable page per video, thumbnail, `VideoObject`, transcript where useful (`onpage-content.md` Video SEO) |
| C13 | Links to `rel="alternate" type="text/markdown"` twins if they exist (see J) |
| C14 | No duplicate titles/descriptions across templates; pagination and filter pages handled |

## D. Query, intent, content and E-E-A-T — `onpage-content.md` §1-8

| # | Check |
|---|---|
| D1 | Query → intent → single URL map; gaps (intent with no page) and duplicates (two pages per intent) |
| D2 | Cannibalisation by the measurable definition, not by two URLs ranking |
| D3 | SERP-backwards check: page type matches what the SERP rewards |
| D4 | Who: named authors/team with real credentials on the page and in schema |
| D5 | Experience: first-hand detail, real examples, process, photos; not generic |
| D6 | Trust: about, contact, address, legal pages, pricing honesty, review policy |
| D7 | Thin and stale pages: improve, merge with 301, or `noindex`; never bulk-delete |
| D8 | Scaled/programmatic pages pass the unique-data-field gate (`programmatic.md`) |
| D9 | Freshness: visible dates where readers care; `dateModified` only on real edits; content decay check |
| D10 | YMYL/news module if triggered |
| D11 | Readability: short paragraphs, scannable structure, definitions where jargon appears |

## E. Structured data — `structured-data.md`

| # | Check |
|---|---|
| E1 | `Organization` (logo, `sameAs`, contact), `WebSite`, `BreadcrumbList` site-wide |
| E2 | Page-type entity: `Service`, `Product`, `Article`/`BlogPosting`, `LocalBusiness`, `Person`, `Event`, `JobPosting`, `SoftwareApplication`, `VideoObject` as applicable |
| E3 | `@graph` with stable `@id`s so entities connect; no duplicate conflicting nodes |
| E4 | Markup matches visible content; server-rendered |
| E5 | Retired rich-result types reported INFO, not removed or added as a lever |
| E6 | Validates in Schema Markup Validator; eligibility in Rich Results Test |
| E7 | Review/rating markup only for genuine, policy-compliant reviews |

## F. Performance and page experience — `technical.md` §11, `google-compliance.md` CWV/Page experience

| # | Check |
|---|---|
| F1 | Field CWV (CrUX) p75: LCP, INP, CLS; lab diagnostics for causes |
| F2 | LCP element: preloaded/prioritised, not lazy, right-sized, served from a CDN |
| F3 | Fonts: subset, `font-display`, preloaded critical faces; no layout shift on swap |
| F4 | JS weight and long tasks; third-party scripts deferred |
| F5 | No intrusive interstitials; cookie banner not blocking content on mobile |
| F6 | Caching headers and compression on static assets |
| F7 | Accessibility overlaps with SEO: link text, alt, headings, contrast, focus (fix for users, say so) |
| F8 | Security headers sanity (HSTS, no mixed content). Not ranking factors beyond HTTPS; report as hygiene |

## G. Local and e-commerce (conditional) — `local-ecommerce.md`

| # | Check |
|---|---|
| G1 | Google Business Profile complete, correct category, NAP consistent with the site |
| G2 | Location pages with unique, real detail (no city-swap doorways) |
| G3 | `LocalBusiness` markup, embedded map, hours, reviews strategy |
| G4 | Product pages: `Product`/`Offer`, price, availability, GTIN, Merchant Center feed |
| G5 | Faceted navigation and out-of-stock handling |

## H. International and migration (conditional) — `international-migration.md`

| # | Check |
|---|---|
| H1 | `hreflang` reciprocal, self-referencing, `x-default`, matching canonicals |
| H2 | Locale URL scheme consistent; no auto-redirect by IP or `Accept-Language`; visible links between language versions |
| H3 | Migration: redirect map 1:1, before/after crawl, sitemap swap, GSC change-of-address |

## I. Off-site authority and entity — `authority.md`, `structured-data.md` §5

| # | Check |
|---|---|
| I1 | Manual actions and security issues first |
| I2 | Backlink profile (tool needed; else *not measurable*), lost and broken inbound links reclaimable via redirects |
| I3 | Linkable assets: original data, tools, case studies; digital PR angles |
| I4 | Unlinked brand mentions to reclaim |
| I5 | Entity consistency: same name, description, logo and `sameAs` across LinkedIn, Crunchbase, directories, Wikidata where eligible |
| I6 | Community presence where buyers ask (Reddit, forums, industry communities): genuine participation only |
| I7 | Reviews on third-party platforms the vertical uses |

## J. GEO and AI answers — `geo.md`, `content-patterns.md`, `agent-readiness.md`

| # | Check |
|---|---|
| J1 | Google AI Overviews/AI Mode: indexable + snippet-eligible (A + C4); no special markup needed |
| J2 | AI crawler policy per bot: search/index bots allowed, training bots a business decision, user-fetch bots allowed; robots.txt and WAF/CDN bot rules agree |
| J3 | Answer-first: each page's opening states what it is, who it is for, and the key fact in plain words |
| J4 | Extractable structure: question-shaped H2/H3 **only where readers ask that question**, direct answer under each, real lists/tables for comparisons, prices and specs |
| J5 | Specific, citable facts on page: prices or ranges, timelines, locations, named services, numbers with sources |
| J6 | Entity clarity: one consistent name and one-line description of the business across the site and `Organization` schema |
| J7 | Per-page extractability check (`geo.md`): content in HTML, not images/canvas/JS-only tabs |
| J8 | `llms.txt` (and `llms-full.txt` if useful) accurate and current; no claim that it lifts citations |
| J9 | Markdown twins / content negotiation for key pages where the stack supports it |
| J10 | Discovery well-knowns and agent-friendly pages (`agent-readiness.md`); WebMCP only if relevant |
| J11 | Bing: Webmaster Tools, IndexNow, AI Performance report (Copilot and ChatGPT search lean on Bing's index) |
| J12 | Third-party presence AI engines cite for the category: comparison lists, directories, reviews, community threads (overlaps I) |
| J13 | AI visibility measurement: fixed prompt set, ≥5 runs per prompt per engine, "N of 5" with ranges; GA4 AI referrals |
| J14 | AI crawler hits in server logs where logs exist (`ai_crawler_logs.py`) |

## K. Other search surfaces

| # | Check |
|---|---|
| K1 | SERP features targeted honestly: featured snippets (answer-first), sitelinks (clear nav), image and video results, Discover (large images, `max-image-preview:large`), Top Stories (news only) |
| K2 | Bing Webmaster Tools verified; sitemap submitted |
| K3 | Apple, Brave, DuckDuckGo: not blocked; Applebot allowed if Siri/Spotlight matter |
| K4 | Regional engines only if the market needs them (Yandex, Naver, Baidu) |
| K5 | YouTube/video platforms if the business makes video |

## L. Measurement — `measurement.md`

| # | Check |
|---|---|
| L1 | GSC verified (domain property), sitemaps submitted, BigQuery bulk export on day one |
| L2 | GA4 installed once, conversions defined, AI Assistant channel populating |
| L3 | Baseline captured before changes (P1) |
| L4 | Drift monitoring and content-decay review scheduled |
| L5 | Reporting caveats stated (num=100, anonymised queries, latency) |

---

## Deliverable shape

The P12 summary carries a coverage table: section letter, rows fixed / fine / rejected / n/a /
not measurable, plus the rejected-ideas list. A reader can see in one glance that nothing was
skipped and nothing was padded.
