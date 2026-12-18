# Stripe integration expert field updates

Additive notes from the weekly currency run. They do not replace anything in SKILL.md. Medium confidence: confirm exact parameter names and availability in docs before quoting.

## 2026-12-05 run (changelog 2026-11-18)

### Tax and payment links
- **Stripe Tax address collection precision**: automatic tax gains address collection precision settings. Check the docs for the exact options before recommending one (source: https://docs.stripe.com/changelog/endive/2026-11-18/automatic-tax-address-collection-precision.md, 2026-11-18).
- **Payment links capture method**: a payment link's capture method can now be updated after creation. Confirm the update parameter in the API reference before quoting it (source: https://docs.stripe.com/changelog/endive/2026-11-18/payment-links-update-capture-method.md, 2026-11-18).

### Billing and reporting
- **Manual customer balance on open invoices** (preview, 2026-11-18.preview track): customer credit balance can be applied manually to open invoices. Confirm availability before relying on it (source: https://docs.stripe.com/changelog/endive/2026-11-18/manually-apply-customer-balance-to-open-invoices.md, 2026-11-18).
- **Invoice Filtered All Fees report**: new report in the Reporting API. Consider it for invoice fee reconciliation (source: https://docs.stripe.com/changelog/endive/2026-11-18/invoice-filtered-all-fees-report.md, 2026-11-18).

### Treasury, Link, payouts, Konbini
- **Treasury Received Debits**: now expose originating bank account and network details, and the Money Management list gains date filters. Read them when reconciling and use the created date filter when listing (source: https://docs.stripe.com/changelog/endive/2026-11-18/adds-originating-bank-account-and-network-details-to-received-debits.md, 2026-11-18).
- **Link payments on Charge**: the Charge object now exposes funding source card details for Link payments. Check field names in the API reference first (source: https://docs.stripe.com/changelog/endive/2026-11-18/adds-card-details-for-link-payments-to-the-charge-object.md, 2026-11-18).
- **Global Payouts**: Apple Pay is a supported payout method. Confirm country availability before quoting (source: https://docs.stripe.com/changelog/endive/2026-11-18/apple-pay-global-payouts.md, 2026-11-18).
- **Konbini on Accounts v2**: new `material` parameter. Check its accepted values in the API reference before using it (source: https://docs.stripe.com/changelog/endive/2026-11-18/additional-material-parameter-for-konbini-payments-accounts-v2-api.md, 2026-11-18).
