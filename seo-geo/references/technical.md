# Technical SEO — crawl, render, index, perform

Covers P2, P3, P8. Every directive claim here is DOCUMENTED in
`evidence.md` §2 unless marked otherwise.

---

## 1. The pipeline

**Crawl → render → index.** Three separate queues, each with its own budget and latency.

- Only **200-status pages are queued for rendering.** A 404 or a soft-404 never gets its JS run.
- The old "two-wave indexing" story is retired. Do not tell a client rendering happens
  "hours to weeks later" as a rule.
- Practical consequence: **anything not in the initial HTML is at the mercy of the render
  queue.** Canonical tags, hreflang, `noindex`, and merchant-listing markup must be
  server-rendered. Canonicals in particular **cannot be set with JavaScript.**

### Testing render
1. Fetch with JS disabled (`requests`, `curl -A Googlebot`, or DevTools → disable JS).
2. Diff against the rendered DOM.
3. Anything present only in the rendered version is a risk, ranked by how much it matters:
   canonical > `noindex` > title/meta > main content > internal links > everything else.
4. URL Inspection → "View crawled page" is the authoritative check for one URL.

---

## 2. robots.txt

RFC 9309. Google's implementation notes matter more than the RFC where they differ.

- Must return **200**. A 4xx means "crawl everything". **5xx or 429**: Google stops crawling
  for the first 12 h while it retries; for the next 30 days it uses the last cached robots.txt;
  after 30 days it crawls as if there were no robots.txt if the site is generally available,
  otherwise it stops (robots_txt doc, 2026-08-31, DOCUMENTED). An unreachable robots.txt on a
  site that intended restrictions is a real finding.
- Size limit **500 KiB**; content past it is ignored.
- Redirects followed: **5 hops**. robots.txt is per origin (scheme + host + port): the www and non-www files are separate.
- **Group selection is longest-match on the user-agent token**, case-insensitive, and only
  **one** group applies to a given crawler. A bot matching a specific group **ignores `*`
  entirely.** This is the single most common robots.txt misreading: adding `User-agent: GPTBot
  / Disallow: /` while `User-agent: * / Allow: /` sits above changes nothing for other bots
  and everything for GPTBot.
- **Path matching**: longest matching rule wins; on an exact tie, **least restrictive
  (`Allow`) wins.** `*` = any sequence, `$` = end of URL. Case-sensitive paths.
- **Unsupported by Google**: `Noindex:`, `Crawl-delay`, `Host`. Do not write them.
  `Sitemap:` is supported and is absolute-URL only.
- **`Disallow` is not `noindex`.** A disallowed URL can still be indexed from external links,
  and because Google cannot fetch it, it cannot see a `noindex` on it either. To remove a page
  from the index you must **allow the crawl** and serve `noindex`.
- Never use robots.txt for canonicalization. Google says so explicitly.

### robots.txt review checklist
- Does the site actually intend every `Disallow`? Staging-era rules survive launches.
- Any wildcard blocking `/*?` that also blocks legitimate paginated or filtered URLs?
- Are CSS/JS assets blocked? Google needs them to render.
- Is the `Sitemap:` line present and pointing at a 200?
- AI crawler tokens: see `geo.md` for the purpose-classified table.

---

## 3. Indexation directives

| Mechanism | Where | Use it for |
|---|---|---|
| `<meta name="robots" content="noindex">` | `<head>`, HTML only | Keep out of the index |
| `X-Robots-Tag: noindex` | HTTP header | Non-HTML (PDF, images) and bulk rules |
| `nosnippet` / `max-snippet:N` | meta or header | Snippet control — **also removes AI Overview/AI Mode eligibility** |
| `data-nosnippet` | HTML attribute | Element-level snippet exclusion; the scalpel |
| Search generative AI control | Search Console setting (not a tag or directive) | Inclusion in AI Overviews and AI Mode; separate from `nosnippet` |
| `noarchive`, `notranslate`, `noimageindex`, `unavailable_after` | meta or header | Narrow cases |

- **Check the header.** `X-Robots-Tag` is the most-missed cause of "why isn't this indexed."
  A CDN or middleware can add it without anyone knowing.
- `noindex` + `Disallow` together is self-defeating (see above).
- **Search generative AI control** (2026-10-21, https://developers.google.com/search/docs/crawling-indexing/control-what-you-share, confidence medium): Google's control-what-you-share page lists it in Search Console as the site-wide setting for inclusion in AI Overviews and AI Mode, next to `noindex`, `data-nosnippet`, `X-Robots-Tag` and property opt-outs. List it in the control checklist; verify its scope (site vs property) in the live control before stating it to a client.
- **Default-noindex for share, collaboration and utility pages** (2026-10-26, https://developers.google.com/search/docs/monitor-debug/prevent-abuse): pages built for direct sharing, collaboration or utility (link-share, UGC-style URLs) should be blocked from indexing by default via `noindex` (meta or `X-Robots-Tag`) or robots.txt. Monitor Search Console for unexpected indexed-page spikes. Keep the crawl-then-`noindex` rule above when removal matters.
- The Removals tool is **temporary (~6 months)** and is not canonicalization.

---

## 4. Canonicalization

Google's own signal strength order:

**301/308 redirect (strong) > `rel="canonical"` (strong) > sitemap inclusion (weak)**
plus internal linking consistency and hreflang as supporting signals.

`rel="canonical"` is a **hint, not a directive.** Google can and does pick a different
canonical. The job is to remove ambiguity, not to issue orders. After fixing duplicate content, Google may hold pages in a duplicate cluster for up to two weeks, so do not expect instant re-evaluation; Request Indexing is quota-limited, so spend it on the key URLs (source: https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting, 2026-07-10).

Rules:
- Self-referencing, **absolute** URL, in `<head>`, exactly one per page.
- **Server-render it; do not rely on JavaScript.** Google *can* pick up a JS-injected canonical
  after rendering, so "Google ignores JS canonicals" is false and you will be corrected if you
  say it. The reason to server-render anyway is that the value only counts once the render queue
  gets to the page, and a JS canonical that rewrites a server-rendered one is a common way to
  hand a site's canonicals to a bug. A canonical injected into `<body>` **is** ignored regardless
  (the auditor flags it) — `<head>` only.
- Must not point to a `noindex`, redirecting, or 404 URL.
- Canonical clusters must agree: if A→B, B must self-canonical.
- Clicks on duplicates are credited to the canonical in GSC. This is why a page can "have no
  data" while getting traffic.

### The host split
www and non-www both returning 200 without consolidating is a **high** finding: signals split,
duplicate content, and doubled crawl. Pick one and 301 the other. Same for
`http://` → `https://` and trailing-slash variants.

---

## 5. Redirects

- **301 or 308** for permanent. 302/307 for genuinely temporary only.
- **Google follows up to 10 hops** for a page. Chains still waste crawl budget and slow users.
- **One hop, always.** Then update internal links to point at the final URL — a redirect that
  only Googlebot ever resolves is a self-inflicted latency tax.
- **"301s lose 15% of link equity" is folklore** and Google explicitly denies it.
- Do not redirect to an irrelevant page (never removed pages to the home page). An off-topic redirect is treated as a soft 404; 301 only to an equivalent.
- robots.txt is checked at each redirect hop: a redirect to a robots-blocked URL is treated as blocked.
- Host and trailing-slash redirects must preserve query strings: `googsrc=ai-uk` (UK clicks from AI Overviews / AI Mode / Discover gen AI) and campaign tags are lost otherwise.
- JS redirects and meta refresh work but are slower and weaker. Server-side or nothing.

---

## 6. Status codes that matter

| Code | Google's treatment | Action |
|---|---|---|
| 200 | Index candidate | — |
| 301/308 | Signal consolidation | Keep to one hop |
| 302/307 | Keeps original URL indexed | Only if truly temporary |
| 304 | Uses cached copy | Return it for unchanged content |
| 404/410 | Treated the same for indexing; 410 is just recrawled less. Known 404s do not hurt crawl budget | Fix internal links; do not robots-block 404 URLs; remove from sitemaps; custom 404 page must return 404 with navigation/search/popular links |
| **429** | **Treated like 5xx — Google backs off, does not drop** | Rate-limit config, not a link problem |
| 5xx | Backs off crawling the **whole site** | Highest-priority fix |
| Soft 404 | 200 with empty/error content | Return a real 404 or add real content |

The auditor separates 429 from 4xx and gives TLS failures their own `TECH.HTTPS.CERT`
finding, because "server error" sends the client to the wrong team.

---

## 7. HTTPS and certificates

- HTTPS is a lightweight ranking signal and a hard user requirement.
- A chain that does not validate blocks both browsers and Googlebot. Missing intermediate
  certificate is the usual cause. Verify with an **external** checker (SSL Labs) before
  reporting it — a local trust-store problem has produced a false blocker from this script before.
- No mixed content. HSTS is good practice.
- `Change of Address` in GSC is **not** for HTTP→HTTPS.

---

## 8. Sitemaps

- 50,000 URLs / 50 MB uncompressed per file; use a sitemap index above that. Indexes must be flat (nested index files are not supported); HTML sitemaps cannot be submitted. UTF-8, entity-escaped, absolute canonical URLs; avoid curly quotes in hand-written sitemaps (changelog 2026-12-07).
- **Only canonical, indexable, 200-status URLs.** A sitemap full of redirects and noindexed
  pages actively misleads.
- `<lastmod>` must reflect real content change. A build timestamp on every URL makes the
  field worthless and Google will discount it. Format is W3C Datetime (date-only = midnight UTC; with a time it needs a timezone offset); a copyright-year change is not a significant change.
- `<priority>` and `<changefreq>` are ignored. Do not bother.
- Reference it in robots.txt **and** submit in GSC.
- **Generate it from the same source of truth the router uses**, or it drifts silently.
  Drift between crawl-discovered pages and sitemap contents is a real finding both ways:
  missing pages (discoverability) and phantom pages (wasted crawl).
- The auditor guesses `/sitemap.xml`, `/sitemap_index.xml`, `/sitemap-index.xml`,
  `/sitemap.xml.gz`. 404s on the guesses it did not find are **not** findings unless
  robots.txt referenced them — check the evidence before reporting.

---

## 9. Crawl budget

Google scopes its own crawl budget guide to **large sites (1M+ unique pages) whose content
changes about weekly**, or **medium-and-larger sites (10,000+ unique pages) with very rapidly
changing content (daily)** — and calls those "a rough estimate to help you classify your site.
These are not exact thresholds." DOCUMENTED.

Both halves of each threshold matter. Page count alone does not put a site in scope: a static
30k-page catalogue that changes twice a year is not a crawl budget problem. Google's own
disqualifier is the useful test — "if your pages seem to be crawled the same day that they are
published, you don't need to read this guide."

Below that bar, crawl budget is almost never the real problem and claiming it is padding.
Quoting a bare "10,000 URLs" with the change-frequency qualifier stripped off is itself a
fabricated threshold.

Where it does matter:
- Infinite spaces: faceted navigation, calendars, session IDs, sort/filter params. Block the
  parameter patterns in robots.txt rather than relying on canonicals — Google has to fetch a
  page to see a canonical, but not to obey a `Disallow`.
- 5xx and slow responses shrink the crawl rate for the whole host.
- Use GSC **Crawl stats** (Settings → Crawl stats) to see actual behaviour by response,
  file type, and purpose, rather than guessing.
- Verified log analysis is the ground truth. See `measurement.md` §Log analysis, and
  **verify Googlebot by DNS or CIDR before counting a single request.**

---

## 10. Architecture (P3)

- **Click depth from the homepage** for every commercially important page. Depth ≥4 on a
  money page needs a link from higher up — usually navigation, a hub page, or a related-links
  module, in that order of strength.
- **Orphans**: reachable in the sitemap, no internal link. The auditor reports these.
- **Anchor text**: descriptive, varied. The same exact anchor pointing at 30 URLs is a
  self-inflicted ambiguity signal.
- **Nofollow for internal PageRank sculpting has been dead since 2009.** Use robots.txt or
  remove the link.
- **Pagination**: real `<a href>` links (not JS-only), self-canonical on page 2+, never
  canonical page 2 to page 1, never `noindex` deep pages that are the only path to products.
  `rel="next"/"prev"` is unsupported by Google — harmless, not useful.
- **URL structure**: lowercase, hyphens, shallow, human-readable, stable. Hyphens, never underscores or unseparated words (`summer-clothing`, not `summer_clothing` or `summerclothing`; Google URL-structure doc, 2026-10-23, https://developers.google.com/search/docs/crawling-indexing/url-structure); same for file names. **Do not rewrite
  URLs for cosmetics.** The redirect and equity risk exceeds any gain. Only rewrite as part
  of a migration that is happening anyway.
- There is **no site-wide authority score** and **no topical authority score.** Ranking is
  page-level with some site-wide signals. The real reason architecture matters is
  discoverability, one canonical page per intent, and users finding things.
- Google runs **deduplication** and a **site-diversity system**. Dedup is what actually
  punishes near-identical cluster pages; site diversity is why a 40-page cluster cannot own
  a SERP. Both are documented in the ranking systems guide.

---

## 11. Core Web Vitals (P8)

### Thresholds (p75 of real users)
| Metric | Good | Needs work | Poor |
|---|---|---|---|
| LCP | ≤ 2.5s | ≤ 4.0s | > 4.0s |
| INP | ≤ 200ms | ≤ 500ms | > 500ms |
| CLS | ≤ 0.1 (Google's 'good' threshold; website builds target ≤0.05, MN §7 / TF §9.7) | ≤ 0.25 | > 0.25 |

**INP became a Core Web Vital on 2024-03-12; FID was retired entirely on 2024-09-09.** These are
two separate events, so "INP replaced FID in September 2024" is wrong on both counts. Any material
still discussing FID is out of date.

### Lab vs field — get this right in the deliverable
- **Lab** (Lighthouse, PageSpeed "Diagnose performance issues", DevTools): synthetic, one
  run, one device. Use it to **find and iterate on causes.** A Lighthouse score is not a
  ranking input. Lighthouse 13.7.0 (2026-12-02) changed simulated LCP again (see FIELD-UPDATES-2026-12-05.md); Lighthouse 13.6.0 (2026-10-27, https://github.com/GoogleChrome/lighthouse/releases/tag/v13.6.0) fixed simulated LCP breakdowns and now fills `numericValue` on performance insights, so lab LCP breakdowns and insight savings from 13.5 or earlier may differ: re-baseline before comparing runs.
- **CI gate** (adapted from sickn33/agentic-awesome-skills frontend-lighthouse, 2026-10-31): for a client codebase, one `lighthouserc` with named budgets (LCP, CLS, and TBT as the lab proxy for INP) plus category floors, run against the production build (never dev), median of 3+ runs, reports uploaded as CI artifacts. It blocks PRs only if made a required check in branch protection. Lab budgets do not certify field Core Web Vitals.
- **Field** (CrUX, and therefore GSC's Core Web Vitals report): real users, **28-day rolling
  p75**. This is what Search uses and the only thing worth reporting.
- **CrUX is origin-level or URL-level only.** No arbitrary page groups. URL-level records
  exist only for sufficiently-trafficked URLs, so a low-traffic page will simply have no data.
- BigQuery CrUX releases the **second Tuesday of the following month.**
- CrUX API: **150 queries/minute** per Cloud project, free, not purchasable higher.
- **Say this in the report, before being asked:** a fix shipped this week cannot show in this
  month's field data. Expect 4+ weeks for the p75 window to turn over.

### The fixes that actually move it
**LCP**
- Identify the LCP element in DevTools first. Guessing wastes the whole phase.
- The hero image must be **eager** with `fetchpriority="high"`. `loading="lazy"` on the LCP
  element directly delays it — the auditor flags this as high severity.
- Preload the LCP image; do not lazy-load anything above the fold.
- Serve modern formats (WebP/AVIF) at correct dimensions with `srcset`.
- Cut server response time (TTFB): caching, CDN, edge rendering.
- Eliminate render-blocking CSS/JS in the critical path; inline critical CSS.

**INP**
- Break long tasks (>50ms). `scheduler.yield()` or chunking.
- Defer non-essential third-party JS. Analytics and chat widgets are the usual culprits.
- Avoid heavy work in input handlers; yield before rendering updates.
- Hydration cost is the standard React/Next INP problem: reduce client bundles, prefer server
  components, and stop shipping JS for static content.

**CLS**
- `width`/`height` or `aspect-ratio` on **every** image and video. This is the most common
  single cause and it is trivially fixable — the auditor counts them per page.
- Reserve space for ads, embeds, and injected banners.
- `font-display: swap` + preloaded fonts + a metric-matched fallback to avoid FOUT shift.
- Never insert content above existing content after load.

### Honest framing
CWV is a **small** ranking signal and a **large** conversion and UX one. Sell it on the
second. A site with poor CWV and the best answer still outranks a fast thin page.


---

## Google crawl details

Unique rows from the retired google-seo reference; DOCUMENTED (Search Central) unless marked. Merged only where sections 1-11 are silent.

### Verify Googlebot before believing a log line
Reverse-DNS the IP to `googlebot.com` / `google.com` / `googleusercontent.com` and forward-resolve it back to the same IP, or match the published ranges at `developers.google.com/static/crawling/ipranges/`. User-agent strings are trivially spoofed. A WAF or CDN can 403 Googlebot while robots.txt looks perfect, so fetch with the real UA and read the status.

### More indexation values (extends section 3)
| Value | Effect |
|---|---|
| `none` | `noindex, nofollow` |
| `max-snippet:N` | Character cap; `-1` unlimited, `0` = `nosnippet` |
| `max-image-preview:none`, `standard`, `large` | Image preview size |
| `max-video-preview:N` | Seconds of video preview |
| `indexifembedded` | Allow indexing when embedded in an iframe, alongside `noindex` |

Conflicting directives resolve to the most restrictive. `X-Robots-Tag` takes the same values and is the only control for non-HTML files.

### Sitemap extras (extends section 8)
- Image extension `xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"`: max 1,000 images per `<url>`, CDN URLs allowed. News sitemaps: last 2 days, max 1,000 URLs.
- A sitemap is a discovery aid, not an indexing instruction. "Submitted but not indexed" in GSC points at quality or duplication, not at the sitemap.

### Redirect mechanisms (extends section 5)
| Mechanism | Strength |
|---|---|
| 301/308, 302/307 | Pass signals. 301/308 state permanence, which drives canonical consolidation |
| Meta refresh, 0 s | Weaker; prefer a server redirect |
| Meta refresh, delayed | Weakest; avoid |
| JS redirect | Works only after render; last resort |

All redirect types pass PageRank. Redirect retention: keep redirects indefinitely and never under 1 year (resolved 2026-10-16: international-migration.md).

### JavaScript (extends section 1)
- Googlebot handles evergreen-Chromium JS, SPAs, `history.pushState()`, `loading="lazy"` and Intersection Observer.
- It does not reliably handle content needing a click, scroll or hover; content behind login; non-`<a href>` links (`onclick` is not followed); `document.write()`; anything relying on a robots-blocked JS/CSS resource.
- Put in the initial HTML: title, meta description, canonical, hreflang, robots meta, structured data, OG tags.
- Dynamic rendering is a deprecated workaround; if used, bot and user content must match or it is cloaking. SSR or SSG is the answer. Verify in URL Inspection's rendered HTML, not view-source.

### Extra status rows (extends section 6)
403 is an error and repeated 403s drop the URL; 503 + `Retry-After` is the correct maintenance response (crawling pauses, index retained); sustained 429/5xx cut crawl rate and eventually deindex. Use 503/429 for emergencies only: longer than 1-2 days risks URLs being dropped (https://developers.google.com/search/docs/crawling-indexing/reduce-crawl-rate). Do not rotate robots.txt rules to steer crawl budget. A soft 404 is worse than a real 404 because Google must guess.

---

## Google crawler tokens (2026-10)

Sources: common-crawlers doc 2026-10-15, user-triggered-fetchers 2026-08-19, special-case-crawlers 2026-09-17. DOCUMENTED unless marked.

| Token | Purpose and robots behaviour |
|---|---|
| `Googlebot` | Web Search; also governs AI Overviews and AI Mode |
| `Googlebot-Image`, `Googlebot-Video`, `Googlebot-News` | Vertical indexes |
| `Storebot-Google` | Shopping and product crawling |
| `Google-InspectionTool` | URL Inspection and Rich Results Test |
| `GoogleOther` | Non-Search internal use and R&D |
| `AdsBot-Google` (+ `-Mobile`) | Ads landing-page quality. Ignores `*`; must be named explicitly to be blocked |
| `Google-Extended` | "Limits how your content is used to train and ground certain commercially available generative AI products and services"; "not used as a ranking signal in Search and doesn't affect a site's inclusion in Search" |
| `Google-CloudVertexBot` | Vertex AI Agents, on a site owner's request |
| `Google-Agent` | User-triggered; generally ignores robots.txt. Appeared ~2026-03-20 (INFERRED date, 2nd-hand). Signs with Web Bot Auth (`agent.bot.goog`); IPs in `user-triggered-agents.json` |
| `Gemini Notebook` | Renamed from `Google-NotebookLM`; the old name is honoured until Aug 2026 |
| `Google Pinpoint` | User-triggered fetcher |
| `Google Read Aloud` | User-triggered; `google-speakr` is deprecated |
| `Google-Safety`, `APIs-Google` | Special-case crawlers; ignore robots.txt |

Non-Google AI crawlers (purpose-classified, per-vendor robots behaviour, IP lists including Anthropic's `claude.com/crawling/bots.json`) are in `geo.md`. Anthropic's three bots all honour robots.txt; IP-blocking a vendor can also block its robots.txt reads.

---

## Googlebot fetch limits

Googlebot indexes the first 2 MB (uncompressed) of HTML and supported text files; each CSS/JS resource is fetched separately up to 2 MB; PDFs up to 64 MB; content beyond the limit is not indexed (developers.google.com/search/docs/crawling-indexing/googlebot, 2026-02-03; DOCUMENTED). Fixes: move inline data, SVG and scripts to external files, trim or paginate, and keep critical content and JSON-LD early in the document. `scripts/seo_audit.py` now flags oversize HTML as `TECH.HTML.OVER_FETCH_LIMIT` (threshold 2,000,000 bytes, deliberately conservative).

---

## Image SEO

DOCUMENTED (Google image-best-practices doc, fetched 2026-10-16, "Last updated 2026-03-02"; formats apply to images in `<img src>`; the favicon list below was fetched 2026-10-16).
- **Use `<img src>`**, optionally inside `<picture>` / `srcset` with a `src` fallback. CSS `background-image` is not indexed.
- **Formats**: The doc lists BMP, GIF, JPEG, PNG, WebP, SVG and AVIF (2026-03-02). Serve WebP/AVIF at the displayed size via `srcset`.
- **LCP image**: `fetchpriority="high"`, eager, preloaded. Never `loading="lazy"` on the LCP or any above-the-fold image (the auditor flags `PERF.LCP.LAZY_HERO`). Lazy-load the rest with `loading="lazy"`.
- **File-size budgets** (adapted from sickn33/agentic-awesome-skills seo-images, 2026-10-31; a proxy, not a Google rule): thumbnails target <50KB, warn >100KB, critical >200KB; content images <100KB, warn >200KB, critical >500KB; hero/banner <200KB, warn >300KB, critical >700KB.
- **CLS**: explicit `width`/`height` or `aspect-ratio` (`PERF.IMG.NO_DIMS`).
- **alt text**: describe the image in page context, not keywords (`ONPAGE.IMG.NO_ALT`). Descriptive filenames; place images near relevant text.
- **Image sitemap** for image-heavy or JS-loaded galleries (CDN URLs allowed). Do not block `Googlebot-Image` from images you want indexed; `noimageindex` excludes.
- **Favicon**: Google Search supports BMP, GIF, ICO, PNG, JPEG, PPM and TIFF (doc updated 2026-08-28). SVG is not listed, so ship a raster. Square, one per hostname; checklist in `references/google-compliance.md`.
