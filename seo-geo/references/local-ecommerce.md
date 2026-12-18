# Local and e-commerce modules

Conditional. Turn on only when P0 detects the triggers. Sources in `evidence.md` §2 and §6.

---

# LOCAL

Trigger: an address, phone number, opening hours, "near me" copy, `LocalBusiness` markup, or
a locations page.

## 1. What actually drives the local pack

Google does not publish local ranking weights. What it does document is the three broad
factors: **relevance, distance, prominence.** Everything more specific than that is
practitioner inference, and this file labels it as such.

**Distance** is not optimisable. Say so early; it saves an argument later.

## 2. Google Business Profile — the highest-leverage local work

This is where local results are actually won, and it is mostly not on the website.

- **Categories.** Primary category is the single most consequential field. Choose the most
  specific one that is accurate; add secondary categories for genuine service lines. Wrong
  primary category is the most common local failure and it is a five-minute fix.
- **Verified, complete, accurate.** Name exactly as it appears on signage — **no keyword
  stuffing in the name**, which is an explicit GBP guideline violation and gets reported by
  competitors.
- Hours, including special hours. Wrong holiday hours are a trust and conversion problem.
- Services and products populated. Attributes set.
- Photos: real, current, geotagged where natural, added regularly.
- Q&A: seed the real questions and answer them. Unanswered Q&A is visible to buyers.
- Posts: low ceiling but free.
- **Service-area businesses** hide the address and set service areas. Getting this wrong
  (showing a residential address) is a suspension risk.
- Multi-location: one profile per real physical location, each with its own landing page.

Suspension risks worth naming: keyword-stuffed names, virtual offices, an address that does
not match reality, and ownership changes without updating the profile.

## 3. Reviews

- Volume, recency, and rating all matter to buyers regardless of whether they are ranking
  factors. Sell them on conversion, which is unambiguous.
- **Respond to all of them**, especially the negative ones. That is the part buyers read.
- **No review gating.** Do not sell it, do not build it. Note precisely: **"Google prohibits
  review gating" is not provable from Google's docs** — the ban here is on ethical and FTC
  grounds, and on it being a platform-policy risk. Do not cite a Google policy you cannot
  produce.
- Never buy reviews, never incentivise them.
- Ask everyone, at the right moment, with a direct link.

## 4. On-site local

- **One page per location**, each with unique content: the actual address, embedded map,
  local phone, local staff, local photos, local service details, and directions. Ten location
  pages differing only by a swapped city name is the scaled-content gate from
  `onpage-content.md` §4.
- **NAP consistency** across the site, GBP, and major directories. Note the honest framing:
  **NAP-citation count as a ranking factor is practitioner opinion, not Google
  documentation.** Consistency is defensible as a trust and data-quality argument; a citation
  volume target is not.
- `LocalBusiness` markup (most specific subtype) with `address`, `geo`, `telephone`,
  `openingHoursSpecification`, and `sameAs`. One node per location, matching the page.
- Local landing pages linked from the main navigation or a locations hub, not orphaned.
- Embedded map, and the address in crawlable HTML text, not only in an image.

## 5. Local + GEO

**No credible study isolates how LLMs source local businesses.** Do not invent tactics here.

What is defensible: the same fundamentals that help everywhere — accurate structured data, a
consistent entity across the web, real reviews on platforms that are themselves crawled, and
being mentioned in local publications. Frame it as "the same signals, no local-specific
mechanism is documented," and move on.

---

# E-COMMERCE

Trigger: a cart, `Product` markup, prices, `/products/` routes, or faceted URLs with query
parameters.

## 1. Faceted navigation — the crawl-budget problem

Filters multiply combinatorially. A shop with 8 filters can generate millions of URLs from a
few hundred products, and Google will happily crawl all of them instead of your products.

Handling, in order of preference:

1. **Block the parameter patterns in robots.txt.** Google has to *fetch* a page to see a
   canonical but not to obey a `Disallow`. This is the only method that saves crawl budget.
2. **Canonical filtered URLs to the unfiltered category** where the filtered version has no
   independent search demand.
3. **Let a small, chosen set be indexable** where real demand exists ("red running shoes
   size 10" is a query; "sort=price-asc&view=grid" is not). Give those a static, clean URL and
   unique copy, and treat them as landing pages.
4. `noindex, follow` for the middle ground — indexable-worthless but link-carrying.

Never: infinite calendars, session IDs in URLs, or tracking parameters generating crawlable
variants.

## 2. Product pages

- **Unique descriptions.** Manufacturer boilerplate copied across every retailer is the single
  biggest e-commerce content problem and it is exactly what deduplication targets.
- Real product images, multiple angles, correct dimensions and formats.
- Reviews on the page (and therefore markup-able).
- Specifications as structured, extractable data — a table with explicit values is both a UX
  win and the highest-value GEO pattern (`geo.md` §3).
- Stock status, delivery expectations, returns policy. Trust signals and conversion drivers.

### Out-of-stock and discontinued
- Temporarily out of stock: **keep the page live and indexed**, mark
  `availability: OutOfStock`, and show alternatives.
- Permanently discontinued: 301 to the closest replacement or to the parent category. **Only**
  410 if nothing relevant exists and the page has no links or traffic.
- Never mass-404 a seasonal catalogue.

## 3. Variants

- **`ProductGroup` + `hasVariant` + `variesBy`** is the documented model.
- Decide deliberately: one URL with variant selection (simpler, consolidates signals) or a URL
  per variant (better for variant-level queries like a specific colour or size, more to
  maintain). Pick one and canonical consistently.
- Do not generate a URL per variant and then canonical them all to the parent — that is the
  worst of both: crawl cost with no benefit.

## 4. Category pages

Usually the highest-value pages on an e-commerce site and usually the thinnest.

- Unique intro copy that answers the buying question, above or below the grid.
- Internal links to subcategories and to the genuinely relevant filtered landing pages.
- Real pagination (crawlable `<a href>`, self-canonicals on page 2+, never canonical to page 1).
- `BreadcrumbList` markup matching visible breadcrumbs.
- Do not put 1,500 words of keyword filler beneath the products. Answer the question the
  category name implies, and stop.

## 5. Merchant listings — the requirements people miss

- `Product` + `Offer` with **`price` > 0** and `priceCurrency`.
- **Purchasable pages only.** Category and comparison pages are excluded.
- **A distinct URL per currency.** One URL serving multiple currencies is not eligible.
- **The markup must be in the initial HTML.** Client-side injected price markup does not
  qualify.
- `availability`, `shippingDetails`, and `hasMerchantReturnPolicy` materially improve
  eligibility and are worth the effort.
- `AggregateRating` only if reviews are actually displayed on the page.

## 6. Technical patterns specific to e-commerce

- **Internal search result pages should not be indexable.** They are the classic infinite
  low-value space.
- Sort orders, view toggles, and pagination parameters: block or canonical, never index.
- Filter URLs that survive into the sitemap are a common and silent bug — generate the sitemap
  from the canonical product/category list, not from the router's URL space.
- CWV on product and category pages is a direct revenue lever, not just a ranking one. The
  image grid is almost always the LCP and CLS culprit; see `technical.md` §11.
- Watch for the same product reachable at multiple paths (by category, by brand, by search).
  One canonical, consistently linked.

## Merchant Center and product feeds

Source: Google Merchant Center Help (DOCUMENTED). Free product listings need a Merchant Center
account and a product feed (file upload, scheduled fetch or Content API).

- Required attributes: `id`, `title`, `description`, `link`, `image_link`, `price`,
  `availability`; identifiers (`gtin`, `brand`, `mpn`) where they exist.
- The feed must match the landing page on price and availability; mismatches cause disapprovals.
- Keep feed and on-page `Product` markup consistent (section 5).
- Check Merchant Center Diagnostics before blaming rankings for missing listings.

**ChatGPT commerce:** Instant Checkout was wound down ~2026-03-20 (press, multi-outlet;
second-hand). Product-feed ads were reported for ~May 2026 (second-hand); advertisers would need
to allow OAI-AdsBot. A "feeds mandatory in September 2026" claim is **unconfirmed; do not
state it.** See `geo.md` for AI-surface commerce.
