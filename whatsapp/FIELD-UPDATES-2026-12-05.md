# WhatsApp field updates (2026-12-05 run)
Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Pricing policy field
- **`service_pricing_policy` is deprecated (2026-12-02).** Meta replaced the account field with `service_pricing_policy_info`, which adds the policy start and scheduled end dates. SKILL.md's government/non-profit free service-message note still names the old field. Read `service_pricing_policy_info` instead, and subscribe to the `account_update` webhook event `SERVICE_PRICING_POLICY_UPDATE` (new) so eligibility changes and end dates reach you without polling. Source: https://developers.facebook.com/docs/whatsapp/pricing (2026-12-02)

## Rate card, effective 2027-01-01
- **Rate card changes land on the Jan 2027 quarter boundary.** USD card rates fall for India and Indonesia; INR and IDR cards rise for most markets; Colombia utility, authentication and service rates rise. Re-run any send-volume cost plan after 2027-01-01 and use the per-currency rate card files linked from Meta's pricing page, not hardcoded numbers. Source: https://developers.facebook.com/docs/whatsapp/pricing (effective 2027-01-01)
