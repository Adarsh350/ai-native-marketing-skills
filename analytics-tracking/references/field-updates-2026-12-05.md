# Field updates, 2026-12-05 run

Additive to `FIELD-UPDATES.md` (2026-11-28 run covers PostHog Capture v1 server and mobile SDKs; not repeated here).

## PostHog

- **Server error capture is consent-gated (2026-11-26).** React Router server error capture in the Node SDK records server errors with request and session context and respects the visitor's capture consent. Gate it on the consent state, and verify in a test session that declined visitors send no errors. Check it before enabling in EU markets. Source: https://posthog.com/changelog?id=3172
- **React Native Plugin 3.0 (2026-12-03).** Moves to the latest native SDKs and adds native event filtering. It needs a migration: pin the plugin and native SDK versions, and use native event filtering to drop noisy events before they are sent. Source: https://posthog.com/changelog
- **Remote mobile replay masking (2026-12-04).** Mobile replay masking can be enabled from server settings, including for already-released apps, without overriding local masking. Recording is gated by version 2 trigger groups. After enabling, verify masks on a released app version and confirm remote settings did not change local masking. Source: https://posthog.com/changelog

## Privacy and consent

- **Device and user-content access needs a lawful basis too (2026-11-18).** The Italian DPA (Garante) fined Meta EUR 805 million for unlawful access to Facebook users' photo galleries. Cookies are not the only trigger: access to device data or user content needs a lawful basis and consent before a tag or SDK runs. Read from the EDPB headline listing only; verify against the decision text before citing amounts. Source: https://www.edpb.europa.eu/news/news_en
