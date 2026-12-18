# CRO field updates, 2026-11-28

Dated additions newer than the vendored guides, grouped by mode. Read alongside the mode GUIDE.md, FIELD-UPDATES.md and FIELD-UPDATES-2026-11-14.md. All medium confidence.

## cro
- Product imagery (Baymard return-reduction guide, 2026-11-27): use real product photography, show multiple angles and real scale, and avoid AI-generated product images. Baymard cites a survey where 60% of shoppers say knowing an image is AI-generated would hurt purchase confidence, so treat it as a trust risk on product and landing pages. (source: https://baymard.com/blog/ux-tips-reduce-ecommerce-return-rates)
- Size and fit guidance (Baymard, 2026-11-27): make size guides specific to each product, include model height and worn size, add measured diagrams, and put return-relevant details such as size notes first. (source: https://baymard.com/blog/ux-tips-reduce-ecommerce-return-rates)
- Delivery estimates (Baymard, 2026-11-27): show the estimate on the product page, not only at checkout, with a specific order cutoff and delivery day, and keep dispatch time separate from delivery time. (source: https://baymard.com/blog/ux-tips-reduce-ecommerce-return-rates)

## paywalls
- Store price-change rules (RevenueCat, 2026-11-26): Apple needs subscriber opt-in for increases over 50% or over $5 per period; Google needs opt-in with 37 days notice; price decreases reach all existing subscribers permanently. Frame grandfathering decisions within these limits and hand the pricing call to `pricing-strategy`. (source: https://www.revenuecat.com/blog/growth/app-store-vs-web-pricing)
- Web checkout as the offset to store fees (RevenueCat, 2026-11-26): web checkout allows any trial length, any first-period price, paid trials, money-back guarantees and local methods such as Pix, UPI and iDEAL. Weigh that against dispute costs of about $15 each plus challenge fees. (source: https://www.revenuecat.com/blog/growth/app-store-vs-web-pricing)
- Foldable layout, Android (RevenueCat, 2026-11-25): extends the iPhone Duo note in FIELD-UPDATES.md. Paywalls must adapt to fold, split and resize events on Android foldables, not only open and closed states. (source: https://www.revenuecat.com/blog/engineering/paywall-foldable)
