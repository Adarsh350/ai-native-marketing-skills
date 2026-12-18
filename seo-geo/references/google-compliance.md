# Google compliance — Search Central checklist

A compliance checklist against Google Search Central, nothing more. Scope: does the site comply with what Google documents? Used by google-compliance mode, and by the website build skill at Phase 5 (on-page) and Phase 9 (technical + structured data).

Evidence tiers follow `references/evidence.md` (DOCUMENTED / MEASURED / INFERRED), and evidence.md wins any conflict. Every claim below is DOCUMENTED in Google's own docs unless marked. Do not add a claim that is not in Google's documentation.

---

## How to use

Sub-modes: **on-page**, **technical**, **structured-data**, or **full audit** (all three). Mark every check:

- ✓ pass
- ⚠ warning (fix recommended)
- ✗ fail (fix required before ship)
- "not checked" when you did not check it. An unverifiable row is a finding in itself; never guess a ✓.

Out-of-scope blockers (off-site authority, keyword/intent strategy, non-Google AI surfaces, measurement) are reported as findings with a recommendation to run full mode. Do not silently expand.

For the report layout see `## Audit report template`.

---

## On-page checklist

### Titles
- [ ] Every page has a unique `<title>`
- [ ] Describes the page accurately; no vague titles ("Home", "New Page")
- [ ] Same language and script as the page body
- [ ] No keyword stuffing; no boilerplate title shared across pages
- [ ] Brand concise, at start or end, separated by ` - `, `:` or `|`
- [ ] Key information first (truncation is acceptable)
- [ ] One visually dominant H1 (Google uses it when `<title>` is ambiguous)

**Triggers that make Google rewrite a title** (DOCUMENTED, title-links doc):
1. Half-empty `<title>` (`| Site Name` with a blank first part)
2. Obsolete date in the title (says 2020, page says 2024)
3. Title does not match the page content
4. Identical boilerplate title on many pages
5. No visually dominant heading on the page
6. `<title>` in a different language or script than the body

### Meta descriptions
- [ ] Unique per page, at least on high-traffic pages
- [ ] 1-2 sentences summarising the specific page, not the site
- [ ] Not a keyword list; not one site-wide description copied everywhere
- [ ] Large sites: generate from page-specific data
- Google picks the most relevant passage for the snippet, so on-page copy matters as much as the tag.

### Headings and content
- [ ] One H1 per page matching the main topic
- [ ] Headings break up long content
- [ ] Original, organised, free of spelling errors; stale content updated or removed
- [ ] No keyword stuffing
- Heading order (H1→H2→H3) does not affect rankings (Google's own statement).

### URLs
- [ ] Descriptive words in paths (`/pets/cats`, not `/2/6772756D70`)
- [ ] No `#` fragments to differentiate content: Google ignores fragments
- [ ] No session IDs or timestamps in internal links
- [ ] Consistent lowercase
- [ ] Faceted and filter URLs (`?sort=price`, `?color=red`): if crawl budget matters, block the patterns in robots.txt. `noindex` does not save crawl budget, because Google must still fetch the page to see it (resolved 2026-10-16: local-ecommerce.md rule; the old "noindex or robots.txt" wording is dropped).

### Images
- [ ] Descriptive `alt` text, not stuffed
- [ ] CSS `background-image` is not indexed: use `<img src>` for indexable images
- [ ] `src` fallback present with `srcset` / `<picture>`
- [ ] Descriptive filenames (`black-kitten-playing.jpg`, not `img00023.jpg`)
- [ ] Placed near relevant text
- [ ] Inline SVG: `<title id>` + `aria-labelledby`
- Formats, `fetchpriority` and image sitemaps: `references/technical.md` → `## Image SEO`.

### Internal links
- [ ] Navigation uses `<a href>`; `onclick` handlers are not followed
- [ ] Descriptive anchor text (not "click here")
- [ ] Important pages linked from the homepage or other strong pages
- [ ] Links point at canonical URLs, not redirect chains

### Content quality and spam
- [ ] No hidden text, cloaking or content shown only to Googlebot
- [ ] No doorway pages
- [ ] UGC links auto-annotated `rel="nofollow"` or `rel="ugc"` by the CMS
- [ ] No paid link schemes or link exchanges
- [ ] No back-button hijacking: scripts or redirects that stop the Back button returning the user to the previous page. Added to the malicious-practices spam policy 2026-04-13, enforcement from 2026-06-15, with Search Console warnings (second-hand: ppc.land; Google's spam-policies page is the primary). INFERRED for exact enforcement mechanics. Check ad/interstitial scripts that push history entries. Per Google's FAQ (2026-11-23): Google acts on the page whatever script inserts the hijack, ad-platform code included, so audit third-party scripts; it applies in Discover and to in-browser visits from social; it does not cover app or "open in app" navigation.
- [ ] Link-spam benefit lost in a spam update cannot be regained (https://developers.google.com/search/docs/appearance/spam-updates)
- [ ] Explicit content (changelog 2026-12-09): sites with lots of explicit video Googlebot cannot fetch may see explicit pages demoted across web and video results

---

## Technical checklist

### Crawlability (highest priority)
- [ ] No 5xx and no auth walls on indexable pages
- [ ] CSS, JS, images and fonts reachable by Googlebot (blocking breaks rendering)
- [ ] robots.txt blocks nothing meant to be indexed
- [ ] `noindex` only works if the page is crawlable: a robots.txt block hides the tag
- [ ] **Not just robots.txt.** Check the WAF/CDN and IP blocking too: bot management can 403 Googlebot while robots.txt looks perfect. Fetch with the real user-agent and read the status code.

### robots.txt
- [ ] `https://example.com/robots.txt` returns 200
- [ ] 4xx: Google treats the whole site as unblocked (document it)
- [ ] 5xx or 429: Google stops crawling for the first 12 h while retrying; for the next 30 days it uses the last cached robots.txt; after 30 days it crawls as if there were no robots.txt if the site is generally available, otherwise it stops (robots_txt doc, 2026-08-31). A rate-limiter returning 429 on robots.txt halts crawling.
- [ ] File under 500 KiB: content past it is ignored
- [ ] No `Crawl-delay` (Googlebot ignores it), no `Noindex:`, no `Host:`
- [ ] CSS/JS not blocked; Sitemap URL not blocked
- [ ] **Group selection understood before editing.** A crawler obeys exactly one group: the longest user-agent match. It ignores `*` once a specific group matches, so adding one bot group can strip it of every `*` rule. Within the group the longest matching path wins; on a tie the least restrictive (`Allow`) wins (RFC 9309).
- [ ] `X-Robots-Tag` header checked, not just meta tags
- Full detail: `references/technical.md` → `## Google crawl details`.

### Googlebot fetch limits
- [ ] Critical content, links and JSON-LD sit within the first 2 MB of uncompressed HTML. Googlebot indexes the first 2 MB (uncompressed) of HTML and supported text files; each CSS/JS resource is fetched separately up to 2 MB; PDFs up to 64 MB; content beyond the limit is not indexed (googlebot doc, 2026-02-03). `scripts/seo_audit.py` flags this as `TECH.HTML.OVER_FETCH_LIMIT`.

### Sitemap
- [ ] Exists and is submitted in Search Console
- [ ] Canonical URLs only: no redirects, no blocked URLs
- [ ] Max 50,000 URLs and 50 MB uncompressed per file; sitemap index above that. Indexes must be flat (nested index files are not supported); HTML sitemaps cannot be submitted
- [ ] No `<priority>` / `<changefreq>` (ignored)
- [ ] Accurate `<lastmod>` in W3C Datetime (date-only = midnight UTC; with a time it needs a timezone offset), only if consistently accurate and tied to significant changes (a copyright-year change does not count). Inflated values make Google trust the file less
- [ ] UTF-8, entity-escaped, absolute canonical URLs; avoid curly quotes in hand-written sitemaps (changelog 2026-12-07)
- [ ] `Sitemap:` line in robots.txt
- [ ] Image sitemap for image-heavy sites (may reference CDN URLs on other domains)

### Canonical tags
- [ ] Self-referencing `rel="canonical"` in `<head>`, never `<body>`
- [ ] Absolute URL; consistent protocol, www and trailing slash
- [ ] Not pointing at a `noindex` page or at a URL that redirects
- [ ] One per page (multiple are all ignored)
- [ ] Paginated pages canonical to themselves, not page 1
- [ ] It is a hint, not a directive; reduce conflicting signals

### Redirects
- [ ] 301/308 for permanent moves; 302/307 only for genuinely temporary ones
- [ ] One hop. Googlebot follows up to 10 hops, but chains waste crawl budget
- [ ] Redirect to equivalent content, never blanket to the homepage (soft 404); 301 only to an equivalent
- [ ] 404 and 410 are treated the same for indexing (410 is just recrawled less); known 404s do not hurt crawl budget, 5xx/429 do. Do not robots-block 404 URLs; remove them from sitemaps. Custom 404 page returns a real 404 status with navigation, search or popular links
- [ ] Internal links and sitemap updated to final URLs
- [ ] Keep redirects indefinitely; never under 1 year (resolved 2026-10-16: international-migration.md)

### HTTPS
- [ ] HTTPS served; HTTP 301s to HTTPS
- [ ] Valid certificate matching the hostname
- [ ] No mixed content
- [ ] HTTP URLs absent from sitemaps and hreflang

### Core Web Vitals
Thresholds at the 75th percentile, assessed mobile and desktop separately (web.dev/articles/vitals, DOCUMENTED):

| Metric | Good ✓ | Needs work ⚠ | Poor ✗ |
|---|---|---|---|
| LCP | ≤ 2.5 s | 2.5-4.0 s | > 4.0 s |
| INP | ≤ 200 ms | 200-500 ms | > 500 ms |
| CLS | ≤ 0.1 (Google's 'good' threshold; website builds target ≤0.05, MN §7 / TF §9.7) | 0.1-0.25 | > 0.25 |

INP became a Core Web Vital on 2024-03-12; FID was retired on 2024-09-09. Any report still showing FID is out of date. No 2026 threshold change exists; "INP tightening" claims are false (web.dev, checked 2026-10-16).

**Field data decides.** The assessment uses CrUX at p75 over a rolling 28-day window (what GSC's report shows). PageSpeed Insights lab scores are for diagnosis only. A fix shipped this week cannot show in field data this week; say so before being asked. Low-traffic URLs have no CrUX record, which is not a finding.

- [ ] PageSpeed Insights run on mobile: LCP, INP, CLS in "Good" (or "not checked")
- [ ] LCP element identified, preloaded, not lazy-loaded
- [ ] Explicit `width`/`height` or `aspect-ratio` on images
- [ ] `font-display: swap` or `optional`
- [ ] Nothing injected above existing content

### Favicon
Fetched 2026-10-16 from developers.google.com/search/docs/appearance/favicon-in-search (doc "Last updated 2026-08-28 UTC"): "Google Search supports the following favicon file formats: BMP, GIF, ICO, PNG, JPEG, PPM, and TIFF." SVG is not in that list, so ship a raster ICO or PNG.
- [ ] Defined in the home page `<head>`: `<link rel="icon" href="/favicon.ico">`
- [ ] Square (1:1), minimum 8×8 px; Google recommends larger than 48×48 px
- [ ] Favicon file and home page both crawlable
- [ ] One favicon per hostname: a subdirectory cannot have its own
- [ ] Stable URL; appropriate content (no hate symbols or explicit content)

### JavaScript SEO
- [ ] Initial HTML contains `<title>`, meta description, canonical, structured data, OG tags, hreflang, robots meta
- [ ] `<a href>` navigation only
- [ ] No `document.write()`
- [ ] Lazy loading via `loading="lazy"` or Intersection Observer, never scroll events
- [ ] Above-the-fold content not lazy-loaded
- [ ] SSR or SSG for critical pages; SPA frameworks with server rendering on
- [ ] URL Inspection's rendered HTML contains the critical content
- Pipeline, 200-only rendering and the render-queue nuance: `references/technical.md` → `## Google crawl details`.

### Page experience
- [ ] Mobile-friendly, responsive
- [ ] No intrusive interstitials on mobile: a full-screen popup covering the main content, a standalone interstitial the user must dismiss, or an above-the-fold layout that looks like one
- [ ] Allowed: cookie consent, age verification, login for paywalled content, small banners
- [ ] Main content distinguishable from ads

---

## Structured-data checklist

- [ ] JSON-LD only: `<script type="application/ld+json">`, with `"@context": "https://schema.org"`
- [ ] Describes visible page content only, never hidden or off-page data
- [ ] Validated in the Rich Results Test before deploy
- [ ] No `data-vocabulary.org` (fully deprecated)
- [ ] `og:title`, `og:description`, `og:image` (representative, not a logo, no embedded text, not extreme aspect ratio), `og:url` on key pages
- [ ] `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`

Required/recommended property tables, the retired-types list with dates, and review-snippet rules live in `references/structured-data.md`. Do not duplicate them here. FAQ rich results are retired for all sites (notice 2026-05-08, docs removed 2026-06-15); the markup is harmless, so do not rip it out. Iyara exception: `FAQPage` is kept deliberately on iyaralabs.com (logged policy); do not flag or remove it there.

---

## JSON-LD templates

Starting points; confirm required properties in `references/structured-data.md`.

**WebSite** (home page; supports the site name in results)
```json
{ "@context": "https://schema.org", "@type": "WebSite",
  "url": "https://www.example.com", "name": "Site Name" }
```

**Organization** (home or About page only, not every page)
```json
{ "@context": "https://schema.org", "@type": "Organization",
  "url": "https://www.example.com", "name": "Organization Name",
  "logo": "https://www.example.com/logo.png",
  "email": "contact@example.com", "telephone": "+1-800-555-0100",
  "sameAs": ["https://x.com/...", "https://linkedin.com/company/..."] }
```
- [ ] `logo` at least 112×112 px, crawlable, legible on white
- [ ] `url` matches the canonical site URL
- [ ] Most specific subtype where one fits (`OnlineStore`, `LocalBusiness`)

**BreadcrumbList** (all inner pages)
```json
{ "@context": "https://schema.org", "@type": "BreadcrumbList",
  "itemListElement": [
    {"@type": "ListItem", "position": 1, "name": "Category", "item": "https://example.com/category"},
    {"@type": "ListItem", "position": 2, "name": "Page Title"} ] }
```
- [ ] `position` is a 1-based sequential integer; `name` and `item` on every item but the last (the last may omit `item`)

**Article / NewsArticle**
```json
{ "@context": "https://schema.org", "@type": "NewsArticle",
  "headline": "Article Title",
  "image": ["https://example.com/photos/1x1/photo.jpg",
            "https://example.com/photos/4x3/photo.jpg",
            "https://example.com/photos/16x9/photo.jpg"],
  "datePublished": "2024-01-05T08:00:00+08:00",
  "dateModified": "2024-02-05T09:20:00+08:00",
  "author": [{"@type": "Person", "name": "Jane Doe", "url": "https://example.com/profile/jane"}] }
```
- [ ] Images at least 50,000 pixels, in 16:9, 4:3 and 1:1
- [ ] `author.name` is the name only: no titles, honorifics or "Posted by"
- [ ] Multiple authors as separate array objects
- [ ] Dates in ISO 8601 with timezone

**VideoObject** (watch pages)
- [ ] `name`, `description`, `thumbnailUrl`, plus `contentUrl` or `embedUrl`
- [ ] Thumbnail at least 60×30 px, stable URL, 80%+ of pixels with alpha > 250
- [ ] Same thumbnail URL in structured data, sitemap, OGP and `<video poster>`
- [ ] Watch page indexed; no `#` fragments in video URLs
- `creator` was added to the VideoObject docs on 2026-09-24 (Google updates log).

**Open Graph** (head)
```html
<meta property="og:title" content="Page title" />
<meta property="og:description" content="One-sentence summary" />
<meta property="og:image" content="https://example.com/og/page.png" />
<meta property="og:url" content="https://example.com/page" />
<meta name="twitter:card" content="summary_large_image" />
```

---

## Search Console setup

- [ ] Property verified and active (domain property preferred)
- [ ] Sitemap submitted in the Sitemaps report
- [ ] Page indexing report reviewed; no unexplained errors
- [ ] Rich result status reports checked if structured data is used
- [ ] Core Web Vitals report checked for mobile and desktop
- [ ] Manual actions and Security issues reports clean
- [ ] Generative-AI opt-out not enabled unintentionally (Settings → "Search generative AI"). Announced 2026-06-03, enforced from 2026-06-17, available to all sites worldwide 2026-08-31; some properties may still lack access. Set per Search Console property; removes the site from Search and Discover gen-AI features (exact scope wording unconfirmed). It is an eligibility requirement for supporting links in AI Overviews / AI Mode (page indexed + snippet-eligible + site included via this setting), not only an opt-out; it does not control training (Google-Extended does). Detail: `references/geo.md`.
- Page indexing reports and the GSC API: `references/measurement.md`.

---

## Google myths

Google-specific rows only. Generic myths stay in the evidence.md kill-list.

| Myth or bad practice | Reality |
|---|---|
| Meta keywords tag | Ignored completely |
| `<priority>` / `<changefreq>` in sitemaps | Ignored |
| FAQ rich results | Removed (notice 2026-05-08, docs removed 2026-06-15). Markup is harmless; stop adding it for the feature |
| CSS `background-image` for SEO images | Not indexed |
| `noindex` on a robots.txt-blocked page | Never seen: allow the crawl |
| `Crawl-delay` in robots.txt | Googlebot ignores it |
| Heading order H1→H2→H3 | Google does not depend on it |
| Word count targets | No word count affects ranking |
| Subdomain vs subdirectory | No SEO preference |
| E-E-A-T as a direct ranking factor | Not one (Google's statement); it is a rater concept. Use it as a content standard |
| Special AI markup or `llms.txt` for AI Overviews | Not needed. Google Search ignores `llms.txt` (Google, 2026-06-15: won't harm nor help visibility) |
| Blocking `Google-Extended` to leave AI Overviews | Wrong control. It "limits how your content is used to train and ground certain commercially available generative AI products and services" and "doesn't affect a site's inclusion in Search". Use the GSC opt-out |
| 301s lose 15% of link equity | Folklore Google denies; all redirect types pass PageRank |
| Disavowing links preemptively | Only for paid or manipulative links you built, with an existing or expected manual action |
| "SEO takes 4 months to a year" attributed to Google | Not in current docs. Quote what is: "Some changes might take effect in a few hours, others could take several months" |
| Domain authority as a Google signal | Not a Google metric; DA/DR are vendor scores |

Timelines: do not invent a number and attach Google's name. Technical fixes can register in days, content and authority changes take months, and a core-update-aligned decline has no fix date.

---

## Audit report template

```
GOOGLE COMPLIANCE AUDIT — [Site Name] — [run date YYYY-MM-DD]
Skill: seo-geo, google-compliance mode (Google Search Central docs as of [run date YYYY-MM-DD])

── ON-PAGE ──────────────────────────────────────────────────
✓/⚠/✗  Titles: unique, descriptive, correct language
✓/⚠/✗  Meta descriptions: unique per page
✓/⚠/✗  Images: [N] missing alt text / CSS backgrounds replaced
✓/⚠/✗  URLs: descriptive, no fragments, no session IDs
✓/⚠/✗  Internal links: <a href> only, descriptive anchors

── TECHNICAL ────────────────────────────────────────────────
✓/⚠/✗  Crawlability: pages reachable, resources unblocked, WAF checked
✓/⚠/✗  robots.txt: 200, nothing important blocked
✓/⚠/✗  Fetch limit: HTML under 2 MB uncompressed
✓/⚠/✗  Sitemap: submitted, canonical URLs, accurate <lastmod>
✓/⚠/✗  Canonical: self-referencing, in <head>, no conflicts
✓/⚠/✗  HTTPS: enforced, valid cert, no mixed content
✓/⚠/✗  Core Web Vitals (p75): LCP [Xs] | INP [Xms] | CLS [X]
✓/⚠/✗  Favicon: square, raster format, accessible, stable URL
✓/⚠/✗  JS SEO: critical content in initial HTML

── STRUCTURED DATA ──────────────────────────────────────────
✓/⚠/✗  WebSite + Organization on home page
✓/⚠/✗  BreadcrumbList on inner pages
✓/⚠/✗  Article: three image ratios, clean author.name
✓/⚠/✗  JSON-LD validated in the Rich Results Test
✓/⚠/✗  OG tags present

── AI FEATURES (Google) ─────────────────────────────────────
✓/⚠/✗  Indexed, snippet-eligible, Googlebot not blocked
✓/⚠/✗  GSC generative-AI opt-out not enabled unintentionally
✓/⚠/✗  Text content present, not only images or video

── SUMMARY ──────────────────────────────────────────────────
PASS (minor warnings): [list]
ACTION REQUIRED: [list blockers]

Scope: Google Search Central compliance only. Off-site authority, keyword
strategy, non-Google AI surfaces and measurement need full mode.
```

Report only what was checked. If PageSpeed was not run, the CWV line reads "not checked".

Google AI feature eligibility (indexed + snippet-eligible, no special markup) is covered once, in `references/geo.md`; this file only audits the gate in the template above.
