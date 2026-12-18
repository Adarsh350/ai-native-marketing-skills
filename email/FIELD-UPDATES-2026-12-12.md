# Field updates 2026-12-12

Dated additions to the vendored guides. Grouped by mode. Does not replace `FIELD-UPDATES.md`, `FIELD-UPDATES-2026-11-14.md` or `FIELD-UPDATES-2026-11-28.md`.

## email-template-builder
- **react-email 6.11.20 `<Tailwind>`**: fixes text-shadow colours, gradient colour stops, and `*:`, `**:`, `in-*`, `space-*`, `divide-*` classes and variant styles in the style block being dropped; Gmail also dropped inline shadows with opacity or variants. Require 6.11.20+ for templates using those classes, and re-check them in Gmail after rendering. (source: https://github.com/resend/react-email/releases, 2026-12-10)
- **react-email 6.11.20 `<Hr>`**: a custom `borderColor` was ignored (default colour rendered). Divider examples using `<Hr borderColor=...>` need 6.11.20+; on older versions set the colour through `style`. (source: same release, 2026-12-10)
- **@react-email/render 2.3.2**: no longer emits the title element as plain text, so Preview text stops leading the plain-text version on React 18. Plain text should open with body copy; upgrade to 2.3.2+ and verify plain-text output on React 18 projects. (source: https://github.com/resend/react-email/releases, 2026-12-10)

## emails
- **Shopify store email (technique from sibling `nitrosend-shopify-email-marketing`, https://github.com/sickn33/agentic-awesome-skills, plugins/agentic-awesome-skills/skills/nitrosend-shopify-email-marketing, 2026-12-12)**: import only customers with marketing consent and treat Shopify opt-outs as suppressions (same order as the consent-safe list migration in `FIELD-UPDATES-2026-11-28.md`). Segment on order activity (recent buyers, lapsed customers). Draft abandoned-cart and post-purchase flows as drafts, never auto-activated. Re-apply Shopify opt-outs before each campaign while Shopify stays the source of truth.
