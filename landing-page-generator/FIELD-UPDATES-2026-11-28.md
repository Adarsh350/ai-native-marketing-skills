# Field updates, 2026-11-28 run

Additive notes. Read alongside SKILL.md and references/. Each item carries its source and date.

## Ecommerce and product-page trust (Baymard return-reduction guide)
Source: https://baymard.com/blog/ux-tips-reduce-ecommerce-return-rates (2026-11-27, confidence med)
- **Real product photography.** Use real photos, multiple angles, real scale. Treat AI-generated product imagery as a trust risk: Baymard cites a survey where 60% of shoppers say knowing an image is AI-generated would hurt purchase confidence.
- **Product-specific size and fit guidance** (apparel and similar). Include model height and worn size, measured diagrams, and put return-relevant details (size notes) first.
- **Delivery estimates on the product page**, not only at checkout. Give a specific cutoff and delivery day, and separate dispatch time from delivery time.

## Next.js 16.5 canary (watch item, not stable)
Source: https://github.com/vercel/next.js/releases/tag/v16.5.0-canary.67 (2026-11-26, confidence med)
- `'use cache'` entries are durable by default (`durableUseCacheEntries`, #101922); the flag can be turned off.
- `experimental_prepare()` is dropped from the client bundle when its flag is off (#102423).
- Canary only. Re-check when 16.5 stable ships before relying on either.

## Generating UI from research (NN/g)
Source: https://www.nngroup.com/articles/raw-data-vs-synthesized-data/ (2026-11-20, confidence high)
- When using AI to generate UI from user research, have a researcher synthesize findings and recommendations first and pass those as context, not raw user comments. AI designs met 77.9% of scorecard criteria with synthesized input versus 69.5% with raw comments (p<0.001); the gap was 11.4 points for flight rebooking and 5.5 for checkout.

## Copy: feeling-first trigger sequence (technique from upstream blitz-copy)
Source: https://github.com/sickn33/agentic-awesome-skills/tree/main/plugins/agentic-awesome-skills/skills/blitz-copy (upstream credit: Illyism/seo-skills; listed 2026-11-21). Complements the headline formulas in references/copy-frameworks.md.
- Write the hero in this order: identity trigger (make them feel recognized), emotional hook (name an unspoken frustration or desire), cliffhanger (tension to keep reading), specific outcome (concrete payoff). If copy explains features before triggering a feeling, rewrite it.
- Use 2-3 triggers per piece (curiosity, FOMO, surprise, relief, urgency, validation, belonging, power/advantage, unique secret, exclusivity).
- Lead with the reader's identity or pain, not the product name. Attach an emotional payoff to every feature. End on a concrete outcome.
- Deliver 2-3 hero variants and label which triggers each uses.
