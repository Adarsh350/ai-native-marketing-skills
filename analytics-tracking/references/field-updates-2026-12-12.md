# Field updates, 2026-12-12 run

Additive to `../FIELD-UPDATES.md` and `field-updates-2026-12-05.md`.

## GA4

- **transaction_id reconciles purchases across sources (2026-12-11).** GA4 uses `transaction_id` to reconcile purchase events from data imports or server-to-server sources with website tag or SDK events, so a sale is not double-counted. Send an identical `transaction_id` from every source (web, server, import), and verify duplicate handling in a test purchase before trusting revenue totals. Source: https://support.google.com/analytics/answer/9164320
- **Suggested conversions (2026-11-18).** For properties with key events but no conversions, GA4 suggests conversions. Accepting one automatically creates a secondary conversion in a linked Google Ads account. Accept or reject each suggestion deliberately, and confirm the underlying event fires with the expected parameters first. Source: https://support.google.com/analytics/answer/9164320
- **"Unassigned imported" channel (2026-12-07).** Imported key events that cannot be tied to an active online session land in an "Unassigned imported" bucket in Acquisition reports. Read it as imported traffic matching no channel rule; fix UTMs or channel mapping rather than ignoring it. Source: https://support.google.com/analytics/answer/9164320

## PostHog

- **Next.js SDK v1 (2026-12-10).** Changed pageview defaults, consent behavior and privacy controls (medium confidence, changelog headline only). Check the release notes before upgrading, then re-check pageview capture defaults, consent gating and privacy settings against the event taxonomy before launch, and verify declined visitors send nothing. Source: https://posthog.com/changelog
