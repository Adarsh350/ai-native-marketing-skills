# Archetype: ecommerce

Sells physical or digital goods. Pick the lowest tier that meets the brief; move up only on a stated need.

## Pick when / not when
- Pick when the brief says shop, store, products, buy, checkout, merch, catalogue with prices.
- Not when it is one service sold by quote (use `booking.md` or `marketing.md`) or a subscription product (use `saas-pricing.md`; recurring billing is `membership.md`).
- Tier A: under ~20 products, no cart needed, one item per order.
- Tier B: multi-item baskets, shipping rates, tax handled by the processor.
- Tier C: thousands of SKUs, inventory sync, multi-currency, staff roles. Paid, opt-in only.

## Stack ladder
1. Tier A (free to build): products in repo data; each Buy button is a Stripe Payment Link. No cart, no site-side keys. Fees are the processor's only (verify at use).
2. Tier B: Stripe Checkout (hosted page) plus a localStorage cart; a Server Action creates the session. Keys are opt-in: ask the owner, store them in env vars only, never in git. Webhook marks orders paid (verify at use).
3. Tier C: headless commerce backend (Shopify Storefront API, Medusa, or similar). Paid, opt-in; state the monthly cost to the owner before wiring (verify at use).
- Prefer hosted checkout over custom card forms at every tier; the site never touches card data.

## Data model
- `Product`: slug, name, summary, description, images[] (each with alt), price (minor units) and currency, availability, sku, category, variants[] (option, price delta), related[].
- `Collection`: slug, title, intro, productSlugs[].
- Tier A adds `paymentLinkUrl` per product. Tier B adds `stripePriceId` and a cart item `{slug, variant, qty}`.
- Order state lives in the processor, not in the site.

## Pages & routes
| Route | Schema type | Indexable |
|---|---|---|
| `/` | Organization, WebSite | yes |
| `/shop` and `/shop/[collection]` | CollectionPage, ItemList | yes, paginated by URL |
| `/shop/[collection]/[slug]` | Product with Offer | yes |
| `/cart` (B) | none | noindex |
| `/checkout/success`, `/checkout/cancel` | none | noindex |
| `/shipping`, `/returns`, `/privacy`, `/terms` | WebPage | yes |
- Product page JSON-LD: `Product` with `name`, `image`, `description`, `sku`, `brand`, and `offers` as `Offer` (`price`, `priceCurrency`, `availability` as an ItemAvailability URL, `url`). Add `shippingDetails` and `hasMerchantReturnPolicy` when the owner supplies the terms. Include `aggregateRating` only with real reviews.
- Price in markup must equal the price shown on the page.

## Features
- Product grid with filter by collection. Done when: every product is reachable by a plain link and the grid works with JS off.
- Buy button (A: Payment Link; B: add to cart). Done when: A opens the hosted page in one tap; B updates the cart count without a reload.
- Cart (B): localStorage, validated server-side at checkout. Done when: tampering with stored prices changes nothing charged.
- Sold-out state. Done when: Offer `availability` flips to out of stock and the button is replaced by a notify-me mailto or form.
- Shipping and returns page. Done when: linked from the footer and from every product page.
- Order confirmation page. Done when: it shows no personal data from the URL.

## Next 16 notes
- Product and collection pages are Server Components; the cart is the only client island.
- Checkout session creation is a Server Action; verify webhook signatures on the raw body.
- Cache product pages; revalidate by tag when data changes. Check Cache Components behaviour against the installed Next version (verify at use).
- Keep prices in one data module so markup, UI and checkout read the same value.

## Indexability delta
Apply `../indexability.md` §7 per product. Product URLs are stable slugs; variants share one URL unless they differ in content. Out-of-stock products stay live (state shown), discontinued ones 301 to the collection. Filter and sort parameters canonicalise to the clean collection URL. Cart, checkout and account routes are `noindex` and absent from the sitemap. Both trees emit the same Product JSON-LD.

## Mobile delta
Per `../mobile-native.md` §1 and §4: separate `ui/mobile` and `ui/desktop` trees over shared data and checkout logic. Phone gets a sticky add-to-cart or Buy bar in the thumb zone, a swipeable gallery with the first image eager, a bottom-sheet variant picker, and a cart as a sheet. Hosted checkout must open in the same tab with a clear back path. Content parity: same specs, same price, same policies (§2).

## Free-tier budget
- Tier A: hosting free tier, no database. Payment Links need no site keys.
- Tier B: hosting free tier plus one Server Action route; no database if orders live in Stripe (verify at use).
- Images through the platform optimiser; cap per-product gallery at the count the brief needs.
- Tier C is never free; present the cost and wait for approval.

## Quality bar
- A buyer sees price, availability and shipping cost before any click commits them.
- Product pages pass the Rich Results test for Product and Offer.
- Real product photography only; if absent, request it, do not fabricate.
- Checkout success and cancel paths each tested end to end in test mode.
- No dark patterns: no fake scarcity, countdowns or invented reviews.

## Content to request
Product list with prices, currency, stock rules; photos with alt text; shipping zones, costs and times; returns policy; tax and legal entity details; processor account owner; contact email for orders; brand story paragraph.

## Handoff
Tell the owner: which tier shipped and why; where to edit products; how to swap a Payment Link; how to move to test and live mode (Tier B); which env vars exist and who holds them; refund and dispute handling lives in the processor dashboard; what upgrade to Tier B or C would cost and require.
