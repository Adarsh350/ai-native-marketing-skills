# International and migration modules

Conditional. Sources in `evidence.md` §2.

---

# INTERNATIONAL

Trigger: `hreflang` tags, language path prefixes, ccTLDs, or a language switcher.

## 1. Pick the URL structure once

| Structure | Geo-targeting | Cost | Use when |
|---|---|---|---|
| **ccTLD** (`example.de`) | Strongest, automatic | Highest — separate domains, separate authority | Real legal entities per market, budget for it |
| **Subdirectory** (`example.com/de/`) | Settable | Lowest — one domain, shared authority | **The default for almost everyone** |
| **Subdomain** (`de.example.com`) | Settable | Medium | Genuinely separate infrastructure per market |
| **Parameter** (`?lang=de`) | — | — | **Never.** Google recommends against it. |

Subdirectory unless there is a specific reason otherwise. It shares domain signals, it is
cheapest to maintain, and it is the easiest to get hreflang right on.

Note: **GSC's international targeting setting was removed around September 2022.** Geo-targeting
is now inferred from ccTLD, hreflang, and content signals. Do not tell a client to "set the
country in Search Console" — the setting is gone.

## 2. hreflang

Three valid implementations, **pick exactly one**:
1. `<link rel="alternate" hreflang="x" href="...">` in `<head>` — most common, must be
   server-rendered.
2. HTTP `Link` header — for non-HTML (PDFs).
3. XML sitemap — best for large sites; keeps the HTML clean and is easier to generate
   correctly from one source.

### The rules that break implementations
- **Bidirectionality is required.** If A points to B, B must point back to A. A one-way
  hreflang is ignored entirely. This is the number-one hreflang bug.
- **Self-referencing** hreflang required on every page in the set.
- **Absolute URLs**, including protocol.
- `hreflang="x-default"` for the fallback/selector page. Optional but almost always right.
- Language = **ISO 639-1**, region = **ISO 3166-1 alpha-2**, in that order: `en-GB`, not `GB-en`.
- Every URL in the set must be **indexable and canonical**. hreflang pointing at a noindexed,
  redirecting, or non-canonical URL is discarded.
- hreflang and canonical must agree. A page canonicalising to a different-language URL kills
  the set.

### Invalid codes that appear constantly
| Wrong | Why | Right |
|---|---|---|
| `en-UK` | UK is not an ISO country code | `en-GB` |
| `en-EU`, `en-UN` | Not countries | Use `x-default` or list real countries |
| `de-DE-formal` | Not a valid tag | `de-DE` |
| `uk` alone meaning United Kingdom | `uk` is the Ukrainian **language** | `en-GB` |
| `es-419` | Google ignores it | List the individual countries |
| A region with no language | Invalid | Always language first |

### Validation
**No first-party hreflang validator exists.** The GSC International Targeting report was
removed around September 2022. Every check is third-party (Merkle's tool, Screaming Frog,
Ahrefs) or your own script. State that in the deliverable rather than implying Google confirms
your setup.

## hreflang methods and URL structures

Additions from the retired google-seo reference; DOCUMENTED (Search Central localized-versions docs).

**The three methods, with syntax (pick exactly ONE; two at once drift apart the moment someone edits only one):**
```html
<!-- 1. <head> tags: every variant, including the page itself -->
<link rel="alternate" hreflang="en-gb" href="https://example.com/en-gb/page" />
<link rel="alternate" hreflang="en-us" href="https://example.com/en-us/page" />
<link rel="alternate" hreflang="x-default" href="https://example.com/page" />
```
```
# 2. HTTP header (PDFs and other non-HTML)
Link: <https://example.com/file.pdf>; rel="alternate"; hreflang="en",
      <https://example.com/de/file.pdf>; rel="alternate"; hreflang="de"
```
```xml
<!-- 3. XML sitemap (needs xmlns:xhtml="http://www.w3.org/1999/xhtml") -->
<url>
  <loc>https://example.com/en/page</loc>
  <xhtml:link rel="alternate" hreflang="de" href="https://example.com/de/page"/>
  <xhtml:link rel="alternate" hreflang="en" href="https://example.com/en/page"/>
</url>
```
- `x-default` is optional but almost always right (resolved 2026-10-16: this file wins over the "include x-default" wording of the old checklist).

**What Google does NOT use for language/region:** the `lang` attribute, `Accept-Language`, `geo.position`/`distribution` meta tags, IP-based detection (Googlebot mostly crawls from US IPs).

**Geotargeting signals Google does use, strongest first:** ccTLD (the only automatic one); hreflang; on-page locale (local address, phone format, currency, language, inbound links from that market); server/CDN location (weak, a latency choice rather than a geo signal).

**Structure choice.** The URL-structure table in section 1 stands. Google publishes no formula for how signals divide across separate domains, so do not quantify it ("four sites with a quarter of the authority each" is invented). The honest statement: signals do not accumulate across ccTLDs the way they do on one host.

**Canonical discipline.** Never canonicalise one locale to another: a `rel="canonical"` from `/de/` to `/en/` tells Google the German page should not exist and discards the set. If two properties serve the same German content (`example.de` and `example.com/de/`), consolidate to one with a redirect instead.

**Redirects after a move:** keep them indefinitely, never under 1 year (resolved 2026-10-16: this file wins over the checklist's "at least 1 year").

## 3. Content and technical

- **Translate, do not machine-dump.** Machine translation published unreviewed is the
  textbook example in Google's own spam guidance.
- **Localise, do not just translate**: currency, units, date formats, phone formats, legal
  requirements, payment methods, and the actual buying process differ per market.
- **Keyword research per market, from scratch.** The literal translation of a head term is
  frequently not what that market searches for. This is the step most international projects
  skip and the one that costs the most.
- **Never auto-redirect by IP.** Google explicitly discourages it: Googlebot crawls mostly from
  US IPs and will only ever see one version. Offer a **suggestion banner** with a dismissible
  choice instead, and let the user pick.
- Same-language variants (`en-US` / `en-GB` / `en-AU`) with near-identical content are fine
  **as long as hreflang is correct** — that is exactly the problem hreflang exists to solve.
  Without it, they are duplicates.
- Server location and CDN: use a CDN with local edges. Server geography is a weak signal at
  most; latency is a real one.

---

# MIGRATION

Trigger: a domain change, HTTP→HTTPS, a replatform, a URL-structure change, or a site redesign
that moves content. **Run this before P2** — a migration in flight makes every other finding
provisional.

Migrations are the highest-risk work in SEO. Traffic loss from a botched migration is
recoverable but takes months, and the cause is almost always something that was skipped in the
pre-launch list below.

## 1. Before launch

1. **Full crawl of the current site.** Every URL, status, title, meta, canonical, and word
   count. This is your ground truth and you cannot reconstruct it afterwards. Save it.
2. **Export everything from GSC and GA4** — 16 months of clicks by page and query, top landing
   pages, and the full index coverage report. **GSC retention is 16 months and there is no
   backfill**; if BigQuery export is not already running, turn it on now (`measurement.md`).
3. **Export the backlink profile.** You need to know which URLs carry links before you decide
   which ones to redirect.
4. **Build the redirect map: old URL → new URL, one row per URL, 1:1 where possible.**
   - Map to the **closest equivalent page.** Redirecting everything to the homepage is
     treated as a soft 404 and throws away the signals you were trying to preserve.
   - Prioritise by traffic, then by links, then by conversions.
   - Include the long tail. It is a third of the traffic on most sites.
5. **Preserve on-page**: titles, metas, headings, structured data, and canonical logic must
   survive the template rebuild. Diff them against the pre-launch crawl.
6. **Staging must be `noindex` or password-protected** — and the `noindex` must be **removed at
   launch.** A launched-with-noindex site is the single most common catastrophic migration bug
   and it is entirely preventable with one check.
7. Prepare the new `robots.txt` and sitemaps. Compare them line by line against the old ones.

## 2. Launch

- Deploy the redirects **at the same moment** as the new site. A gap means 404s to users and
  to Googlebot.
- **301 or 308.** One hop. No chains — a chain built from "old → interim → new" over two
  migrations is how sites end up 5 hops deep.
- Update **internal** links to point at the new URLs directly. Do not rely on the redirects for
  internal navigation.
- Submit the new sitemaps in GSC.
- **Domain change only:** use **Change of Address** in GSC. It forwards signals for **180 days**,
  is **domain- or subdomain-level only (not path moves)**, and is **not for HTTP→HTTPS**. Keep the old domain's redirects live
  well beyond the 180 days — indefinitely if you can. Google's site-move guide now says to submit a Change of Address request for every verified variant of the old host (subdomains, `www` and non-`www`) to the new domain, with every variant verified in Search Console (source: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes, 2026-06-17).
- Keep the old sitemap available briefly so Google re-crawls the old URLs and discovers the
  redirects faster.

## 3. After launch — the first 48 hours

Check, in this order:
1. **`robots.txt` on the live site.** Is it the intended file?
2. **`noindex` — meta and `X-Robots-Tag` header.** Check the header. This is where the staging
   directive hides.
3. **Spot-check redirects from the map** — a sample across traffic tiers, confirming one hop
   and a 200 at the end.
4. **Canonicals** point at the new URLs and are self-referencing.
5. **Analytics and GSC** are still recording (a rebuilt site frequently drops the tags).
6. **Structured data** survived the template change.
7. **CWV** on the new templates — a replatform often regresses LCP badly.

Then monitor for 4-8 weeks: GSC index coverage, crawl stats, 404 report, clicks by page against
the pre-migration baseline, and rankings for the top queries.

## 4. Expectations, stated up front

- A **temporary dip is normal.** Recovery typically takes weeks; a large or structural
  migration can take longer. Quote Google's own language rather than inventing a timeline:
  "Some changes might take effect in a few hours, others could take several months."
- **Do not attribute "4 months to a year" to Google.** It is not in current documentation
  (`evidence.md` kill-list item 51).
- **"301s lose 15% of link equity" is folklore** Google explicitly denies. Do not use it to
  pad expectations downward either.

## 5. Rollback

Have one, and decide the trigger before launch.

- Keep the old site deployable for at least 30 days.
- Define the threshold in advance: e.g. ">30% organic clicks lost, sustained 7 days, with no
  identified fixable cause."
- Redirects are the hardest thing to unwind — reverting them creates a second migration. Which
  is exactly why the redirect map is the artifact you build most carefully, before anything ships.
