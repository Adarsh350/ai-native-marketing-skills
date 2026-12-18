# Field Updates (2026-11-28 run) - stripe-integration-expert

Additive to SKILL.md "Field Updates" sections. Previously the current API version was `2026-10-28.endive`.

## Endive 2026-11-18

- **Current API version is `2026-11-18.endive`** (previously `2026-10-28.endive`; 22 endive entries and a `2026-11-18.preview` track are dated that day). Pin it per request or in the SDK client, and bump stripe-node to a release typed for it. In examples, read `apiVersion: "2026-11-18.endive"` wherever SKILL.md shows an older pin (source: https://docs.stripe.com/upgrades, 2026-11-18).
- **Breaking, `2026-11-18.preview`: `arrival_date` can be null.** On PaymentIntent and SetupIntent `next_action.verify_with_microdeposits.arrival_date` is now nullable; null means an instant rail with no arrival date. For ACH microdeposit verification, render no date when it is null instead of crashing or showing an invalid date (source: https://docs.stripe.com/changelog/endive/2026-11-18/makes-microdeposit-arrival-dates-nullable.md, 2026-11-18).
- **Connect, Accounts v2 capabilities**: adds PayPay, Pix, Billie, MB WAY and NZ BECS Direct Debit capabilities, and Express accounts can use Stripe pricing and negative balance liability in v1 and v2. Request them on the 2026-11-18 version pin (source: https://docs.stripe.com/changelog/endive/2026-11-18/adds-pix-payments-capability-to-the-accounts-api.md, 2026-11-18).
- **Claimable Sandboxes API for platforms** was added to the changelog on the 2026-11-18 endive release. Mention it when advising platforms on test environments for their customers; confirm endpoint details in its docs before quoting them (medium confidence) (source: https://docs.stripe.com/changelog/endive/2026-11-18/adds-the-claimable-sandboxes-api-for-platforms.md, 2026-11-18).

## Treasury for agents (public preview, 2026-11-19)

- Agents can move money (transfers, currency conversion, vendor payments) through agent API keys or OAuth authorized users, with approval rules and an MCP server. Give agent keys explicit permissions, expiry and rotation. Default to human approval for refunds, payouts and outbound transfers, and set custom thresholds only for what may auto-approve. It is a preview, so confirm availability before quoting (source: https://stripe.com/blog/give-your-agents-controlled-access-to-analyze-your-data-and-move-funds, 2026-11-19).
