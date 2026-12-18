# Stripe integration expert field updates (2026-12-05 run)

Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Security

- **Post-quantum key exchange**: Stripe will support post-quantum key exchange for compatible clients across the dashboard and API by 2026-12-31. Most integrations need no code change. Keep SDKs, runtimes, OS and TLS dependencies current, inventory where your own code does crypto (NIST guidance), and upgrade old software that cannot negotiate PQC (source: https://stripe.com/blog/pqc, 2026-12-03).

## Payments and issuing

- **Tron is a supported stablecoin network** alongside the existing ones. Confirm the current network list in docs before quoting it to a client (medium confidence) (source: https://docs.stripe.com/changelog/endive/2026-11-18/adds-tron-as-a-supported-network-for-stablecoin-payments.md, 2026-11-18).
- **Managed stablecoin card program**: businesses can offer branded virtual cards linked to customers' stablecoin balances. Mention it for global card issuing, and confirm region and availability in docs before quoting (medium confidence) (source: https://stripe.com/blog/launch-global-cards-faster-with-stripes-managed-stablecoin-card-program, 2026-12-02).

## Billing and portal

- **Product loss messages in the customer portal**: configure lost-benefit messages on products so customers see what they lose before the cancel step. Use it alongside the existing cancellation-flow setup (source: https://docs.stripe.com/changelog/endive/2026-11-18/product-loss-messages-customer-portal-cancellation.md, 2026-11-18).

## Connect and audit

- **Refund `application` property (Connect)**: Refund objects now carry an `application` property. Read it when reconciling platform refunds, and check its semantics in the API reference first (source: https://docs.stripe.com/changelog/endive/2026-11-18/adds-application-property-to-refund-object-for-connect.md, 2026-11-18).
- **Activity Logs, organization level (preview)**: List Activity Logs can be queried at organization level, with broader action coverage. Use it for audit trails and admin monitoring across accounts (source: https://docs.stripe.com/changelog/endive/2026-11-18/organization-level-support-list-activity-logs-endpoint.md, 2026-11-18).

## API version in examples

- **Example pins in SKILL.md are stale**: SKILL.md still shows `2026-09-30.endive` and `2026-10-28.endive`. The current version is `2026-11-18.endive` (already noted in FIELD-UPDATES-2026-11-28.md). Read any older pin in examples as `2026-11-18.endive` (source: https://docs.stripe.com/upgrades, 2026-11-18).

## Billing ledger guards (from sickn33/agentic-awesome-skills, stripe-supabase-billing-guard)

Restated, not copied. Applies when credits or balances live in Postgres/Supabase next to Stripe webhooks, which SKILL.md covers only as idempotent webhook handling.

- **Constraints without downtime**: add a non-negative balance check as `NOT VALID`, then `VALIDATE CONSTRAINT` separately so the migration does not lock the table on existing rows.
- **Stripe event dedupe**: back the processed-event record with a unique index on the Stripe event ID, built `CONCURRENTLY` on a live table.
- **RLS and `SECURITY DEFINER`**: review row-level security on every billing table, and audit each `SECURITY DEFINER` function for search_path and caller checks, since it bypasses RLS.
- **Credit races on streaming LLM usage**: test concurrent requests against one balance. Place a hold before the stream starts and settle the actual cost afterwards, so parallel streams cannot overdraw.

Source: https://github.com/sickn33/agentic-awesome-skills/tree/main/plugins/agentic-awesome-skills/skills/stripe-supabase-billing-guard
