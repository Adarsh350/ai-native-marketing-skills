# Indexability floor

Read this with `taste-floor.md` and `mobile-native.md` on every website job. Standing rule from the operator (2026-12-02): **every site is built so Google, Bing, Brave and every other crawler can discover, render and index every public page easily and quickly, on both the mobile and desktop trees.** These are architecture rules, set at scaffold time, not an SEO pass at the end. `seo-geo` covers on-page content, structured-data detail and AI answer engines; this file covers what lets a crawler read the site at all.

## 1. Rendering: the full page is in the first HTML response

- Every indexable route is static (SSG) or ISR. Add `export const ensureStatic = 'navigation'` to marketing and blog routes so the build fails if dynamic code slips in. SSR is only for pages that truly need per-request data. Never ship a client-only page shell.
- Primary content (copy, headings, images with `alt`, internal links, JSON-LD) is in the server HTML. Nothing important is fetched only after hydration, a tap or a scroll. Content in accordions, tabs or sheets stays in the DOM. Infinite lists still get real paginated URLs (`/blog/page/2`).
- Navigation uses real `<a href="/path">` links (`next/link`). Never use `onClick` routing, `#fragment` routes or links that only exist after a JavaScript event.
- **The page must read correctly with JavaScript disabled.** That is the test. Bing and Brave render JavaScript less well than Google; Google renders it later.
- Decorative media and visuals sit over a complete static page. The no-JS state shows the poster `<img>` and a real `<h1>`: never canvas text, never darkness hiding content.
- Images are `<img>`/`next/image` with real `src`, `alt`, `width` and `height`, never meaning carried by CSS backgrounds. Lazy-load only below the fold, and natively.

## 2. One canonical URL per page

- HTTPS only. Pick one host (apex or `www`) and 308-redirect the other. Use one trailing-slash policy (`trailingSlash` in config) and lowercase hyphenated slugs.
- Every indexable page has a self-referencing absolute `canonical` built from one `SITE_URL` constant (`metadataBase`). The canonical is the public URL on both trees; it never contains `/m`.
- Status codes are honest:
  - missing → `notFound()` (404), called in the page itself. `NextResponse.rewrite(url, { status: 404 })` from `proxy.ts` is ignored on prerendered pages and serves 200.
  - permanently removed → 404 or 410 (Google treats them the same for indexing; 410 only slows recrawl). Drop it from the sitemap, never `Disallow` it
  - moved → 308 (or 301) in a single hop, with no redirect chains, only to an **equivalent** page. Redirecting removed pages to the home page or an unrelated page is a soft 404
  - never a soft 404 that serves a 200 "not found" page. `not-found.tsx` returns 404 and carries navigation, search where the site has it, popular links and a home link
  - 503/429 only for a real emergency (maintenance, overload), never for more than 1-2 days: URLs that keep returning them may be dropped. 5xx and 429 slow crawling; known 404s do not
  - robots.txt is checked at every redirect hop: a redirect whose target is disallowed counts as blocked
- Redirects (host, trailing slash, `/m`) **preserve the query string.** UK clicks from Google AI Overviews, AI Mode and generative AI features in Discover arrive with `googsrc=ai-uk`, and stripping it loses the attribution.
- Query parameters for tracking, sort or filter state do not create indexable variants: canonical to the clean URL, and nothing links to parameter URLs internally.

## 3. Discovery: sitemap, robots, links

- **`app/sitemap.ts`** lists every indexable URL with **truthful `lastModified`** taken from the content's own updated date, never the build time (a fake `lastmod` teaches engines to ignore it). Change it only for a significant content change, never for a footer, copyright year or rebuild. Format is W3C Datetime: a date (`2026-12-11`, read as midnight UTC) or a full timestamp **with a timezone offset** (a string `lastModified` is emitted exactly as written; a `Date` becomes `toISOString()` with `Z`; a time without an offset is invalid). Google ignores `priority` and `changefreq`, so leave them out. Over 50k URLs or 50MB uncompressed → split it with `generateSitemaps`; Next writes no index file for those (children live at `/sitemap/[id].xml`), so either add an `app/sitemap.xml/route.ts` that returns a `<sitemapindex>` or list every child as its own `Sitemap:` line in `robots.ts`; children sit in the index's directory or below it. The index stays **flat** (Google does not support a sitemap index that lists other indexes, and HTML sitemaps cannot be submitted). Sitemaps are UTF-8 with absolute canonical URLs and escaped entities; never hand-write one with curly quotes. Multilingual sites add `alternates.languages` per entry. Never list noindex, redirected or 404 URLs. `a11y.mjs` and `motion-qa.mjs` read it (a sitemap index is followed one level) and fall back to `/` when there is none; `check-indexability.ts` reports IX01 and checks `/`.
- **`app/robots.ts`** allows `*` and links the absolute sitemap URL. It never blocks `/_next/`, CSS, JavaScript, fonts or images, because crawlers need them to render. Use `noindex` (meta or `X-Robots-Tag`), not `Disallow`, to keep a page out of the index, since a disallowed page cannot be crawled to see the noindex. Search bots (OAI-SearchBot, Claude-SearchBot, PerplexityBot) stay allowed (IX19); only training-bot choices follow `seo-geo` geo-only.
- **Internal links:** every indexable page is within 3 clicks of home and linked from at least one other page (no orphans). Add breadcrumbs plus `BreadcrumbList` JSON-LD on anything deeper than one level. The footer links every key page. The mobile tree keeps every link the desktop has (sheet menu and footer), as IX09 checks (`mobile-native.md` §9).
- Multilingual: one language per page on its own URL (subdirectory, never a cookie or `?lang=`), `hreflang` alternates on each page plus `x-default`, reciprocal, on the same canonical URLs. Never auto-redirect by `Accept-Language` or IP: Googlebot sends no `Accept-Language` and crawls mostly from US IPs, so it would only ever see one locale. Offer visible language links instead. Google ignores `<html lang>` and geo meta tags for targeting (keep `lang` for accessibility).
- Don't change `robots.txt` rules to steer crawl budget. A new page not yet indexed a few days after launch is not by itself a fault.

## 4. Push, don't wait: notify engines on every deploy

| Engine | Mechanism | Setup |
|---|---|---|
| Bing, Yandex, Naver, Seznam (shared between them) | **IndexNow** | Key file at `public/{key}.txt`. A post-deploy step POSTs **only the changed URLs** to `https://api.indexnow.org/indexnow`. Key from an env var, generated once per site; the protocol is free |
| Bing (also feeds DuckDuckGo, Ecosia and Bing-grounded AI search) | Bing Webmaster Tools | Import the site from Search Console, submit the sitemap |
| Google | Search Console | Domain property via DNS TXT, submit the sitemap, URL Inspection → Request indexing for launch pages. Google does not use IndexNow. The Indexing API is only for `JobPosting`/`BroadcastEvent` pages; never use it for anything else |
| Brave | Its own crawler, plus Web Discovery Project signals; there is no webmaster console | Stay crawlable to unknown but polite bots (§5) and get real inbound links. Nothing to submit |

- The deploy step diffs the content's `lastModified` against the previous deploy and pings IndexNow with those URLs. Run it in production deploys only, never previews.
- At launch, the operator owns the Search Console and Bing Webmaster Tools logins on its own sites; on a client site the client owns the property and grants access. Prepare the DNS TXT record and the steps, and ask before adding DNS records.

## 5. Make crawling fast and never block a crawler

- Static HTML from the CDN gives a TTFB under 200ms for bots too. Send `ETag`/`Last-Modified` and answer conditional requests with 304 for unchanged pages, so recrawls spend less crawl budget.
- **Bot protection must not block search crawlers.** For Vercel Firewall, BotID, attack challenge mode, Cloudflare bot fight mode and AWS WAF:
  - verified search bots are allowed;
  - challenges never apply to HTML page routes for verified bots;
  - rate limits leave room for crawler bursts.
  Check after any firewall change.
- Preview and staging deployments send `X-Robots-Tag: noindex` (verify on the host; Vercel previews do this by default) and are never linked publicly. Production never ships a leftover `noindex`; the verify step greps for it.
- Never vary content by bot. Crawlers get exactly what a human on the same device gets, or it is cloaking.

## 6. Both trees (mobile-native architecture)

- Googlebot Smartphone indexes the **mobile** tree, while Bingbot and many others mostly crawl as desktop. Both trees therefore have to be complete. The IX09 parity check (`mobile-native.md` §9) is part of this floor, not optional.
- `proxy.ts` sets `Vary: User-Agent, Sec-CH-UA-Mobile, Cookie` as a hint. Next 16 replaces it on prerendered pages, so the real guarantee is the cache keyed by rewrite destination (`mobile-native.md` §1); IX07 is a warning on Vercel; any other shared cache must key on the device signal, recorded as `cache: device-keyed` in BRIEF.md, or IX07 is an error. Bots are routed by the same `userAgent()` device rule as people, with no bot special-casing. Googlebot Smartphone's UA contains `Mobile` and reaches the mobile tree.
- The client safety-net reload never triggers for crawlers (it needs `pointer: coarse/fine` media matches plus `sessionStorage`), and it must never change content, only the tree.
- `/m/*` is never in the sitemap, never canonical, never linked, and 308s to the public URL. Both trees render identical `<head>` metadata from shared `content/` builders.
- CSS-switch fallback: only the visible tree's heading is `h1`, and there are no duplicate IDs. The hidden tree's copy is the same text, so no hidden-text problem.

## 7. Per-page metadata (from shared builders, identical in both trees)

Every page has:
- a unique `title` (≤60 chars) and `description` (≤155 chars)
- a self-canonical URL
- `robots` set to index,follow unless deliberately otherwise
- Open Graph and Twitter tags with a 1200×630 image
- JSON-LD: `Organization` + `WebSite` sitewide, plus page types (`Article`, `Product`, `FAQPage` only where FAQs are visible (it no longer earns a Google rich result, since 2026-06-15; keep it only for other engines), `LocalBusiness`, `BreadcrumbList`)
- visible published and updated dates on articles that match `datePublished`/`dateModified`; bump the updated date only when the content changed substantially
- Decorative loops: no `VideoObject`. Content video: one canonical `VideoObject` from `content/`, identical in both trees (`media.md` §7).

Detail and validation follow `seo-geo` google-compliance structured-data.

## 8. Verify (runnable, part of P12 and any edit that touches routing, metadata or the firewall)

`scripts/check-indexability.ts` ships in this skill and is copied into the site at P8. A crawl of the built site (`next start`) runs in CI and fails the build on any miss. It does the following:
1. Fetches `/robots.txt`: it allows `*`, names the sitemap, and blocks no assets. The sitemap index must be flat and every `lastmod` W3C Datetime: a bare date, or a time with a timezone offset (IX20, error). It also must not `Disallow: /` for the search bots OAI-SearchBot, Claude-SearchBot or PerplexityBot (IX19, error).
2. Fetches every sitemap URL **twice**, with a Googlebot Smartphone UA and with a desktop Bingbot UA. Each must:
   - return a 200 in one hop
   - have no `noindex` in meta or headers
   - have a canonical equal to its own URL
   - have an `h1`, title and description in the raw HTML (parse without running JS)
   - have valid JSON-LD that parses
   - carry the `Vary` header (IX07: warning on `hosting: vercel` or `cache: device-keyed`, error otherwise; §6)
   - for the two UAs, have `data-tree` match mobile/desktop and pass parity (IX09: title, description, canonical, `h1`, every `h2`, site link paths and JSON-LD equal)
3. Collects every internal `<a href>` from the raw HTML: each one resolves to 200 or a single redirect, and every sitemap URL is linked from at least one page (no orphans). An absolute link to the sitemap's host counts as internal, so a local crawl of a site that writes production URLs still checks them. A link to a gated exempt route (§10) may also end at 401 or 403.
4. Confirms `/m/...` returns 308 and an unknown path returns 404.
5. **JS-off test (IX14, run by `check-indexability.ts` through Playwright).** Playwright with `javaScriptEnabled: false` on `/`, in two contexts (mobile UA with `isMobile`, and desktop UA), asserting the `h1` is visible and every above-the-fold `img` is complete. Never `/m/`, which 308s.

`--preview` is for a Vercel preview: IX03 inverts (the preview must be `noindex`) and the run sends the `x-vercel-protection-bypass` header from `VERCEL_AUTOMATION_BYPASS_SECRET`.

**Non-Next path** (`phases/ship.md`): a client-only-rendering SPA (Vite, for example) records IX §1 and IX13 (its fallback answers 200 for an unknown path) as baseline items in `.website/baseline-checks.md`, with a recommendation to prerender, never silently passed.

After launch:
- Google Rich Results Test on one URL per template.
- Search Console URL Inspection with a live test, checking that the rendered HTML has the full content.
- Bing URL Inspection.
- Confirm the IndexNow ping returned 200/202.
- Search Console → Settings: the site is **included** in Search generative AI features. Google only shows a page as a supporting link in AI Overviews and AI Mode when it is indexed, snippet-eligible (no `nosnippet`, no tight `max-snippet`) and the site is included. Opt out only on the operator's or client's explicit instruction.
- Point the owner at the Search Console generative AI report (impressions, clicks and CTR from AI Overviews, AI Mode and Discover) and the Insights query groups card (impression share per group). Measurement detail lives in `seo-geo` measurement.
- Report what ran. If credentials blocked the console steps, say so and hand the property owner (the operator on its own sites, the client otherwise) the exact steps.

## 9. Bans

- **Ban:** client-only rendering of indexable content, or links that aren't `<a href>`.
- **Ban:** `Disallow` on rendering assets; `noindex` in production by accident; a build-time `lastmod`.
- **Ban:** soft 404s, redirect chains, or `/m` URLs reachable or listed anywhere.
- **Ban:** bot-specific content, or bot protection that challenges verified search crawlers.
- **Ban:** the Google Indexing API for anything other than job and livestream pages.
- **Ban:** back-button hijacking: fake history entries, popstate traps or redirects that stop a visitor returning to the page they came from (Google spam policy; it covers Discover and in-browser visits from social apps too). Google acts on the page whatever inserted the behaviour, ad and third-party scripts included, so audit them.
- **Ban:** redirecting by guessed language or location; redirecting removed pages to the home page; query-string-stripping redirects.
- **Ban:** selling `llms.txt`, Markdown twins, chunked rewrites or extra schema as Google AI levers. Google says optimizing for AI Overviews and AI Mode is still SEO and needs none of them (a docs site may still ship `llms.txt` for other tools; `seo-geo` geo covers other engines). Pages spun up per query variation to sway AI answers are scaled content abuse.

## 10. Declared exemptions

Only gated routes may be exempt (members-only or paid pages that show a public teaser page), plus share or utility pages (print views, shared links, thank-you pages), which are `noindex`. Declare each in `.website/indexability-exempt.json` as `[{route, reason, noindex:true}]`; `check-indexability.ts` skips the indexable checks for those routes only; they still require `noindex` and absence from the sitemap, and links to them may end in 401/403. Never exempt a marketing page. Both trees stay mandatory, so no route is exempt from the second tree; the only single-tree case is a whole site under an edit-mode small edit (`trees: single`, `phases/edit.md`).
