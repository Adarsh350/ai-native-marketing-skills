# Field updates

Dated additions from the weekly skill-currency runs. Additive only; the older guidance in SKILL.md still stands unless an entry says "previously".

## 2026-11-28 run

### PostHog (server, browser, mobile)

- **Server SDKs on Capture v1 (2026-11-19).** Node 6, Python 8, Go v2 and Rust 1.0 moved to the Capture v1 pipeline, with separate analytics and AI capture lanes, per-event publish results and partial batch retries. These are breaking changes with migration guides: pin SDK versions and read the guide before upgrading. Server-side examples should check per-event publish results and rely on partial batch retries; keep AI events in their own capture lane. Source: https://posthog.com/changelog?id=3168 and https://posthog.com/changelog
- **Browser SDK remote config is JSON, CSP impact (2026-11-20).** With site apps off, the browser SDK fetches remote config as JSON instead of executing generated JavaScript. Under a strict CSP that loads PostHog directly, allow the PostHog assets host in `connect-src`. Source: https://posthog.com/changelog?id=3169
- **Mobile SDK majors (2026-11-27).** Android 4.0, iOS 4.0, Flutter 6.0 and Kotlin Multiplatform 1.0 ship with Capture v1, per-event options and AI capture. Target Capture v1 and use per-event options; treat AI capture as a separate lane when the app sends LLM events. Re-verify the flag-exposure and replay-masking notes against these versions (not yet checked). Source: https://posthog.com/changelog?id=3178

### Google Analytics for Firebase (GA4F)

- **Firebase agent skills (2026-11-18).** GA4F SDK agent skills let coding agents modify behavioral and conversion tracking in iOS and Android apps. Initial integration and screen view logging are supported, more tasks are coming. Point coding agents at them for app tracking. Web gtag and GTM guidance is unchanged. Source: https://support.google.com/analytics/answer/9164320

### Sibling techniques folded in (new upstream skills, read 2026-11-28)

- **Reconciling one metric across two systems** (from sickn33/agentic-awesome-skills, `cross-source-metric-reconciliation`, added upstream 2026-11-25). When GA4, a CRM, a payment processor or an ad platform report different values for the same metric:
  1. Define the metric operationally first (entity, population, inclusion rules, exact period and timezone, currency, amount basis, as-of time).
  2. Assign a system of record per metric family: payments, fees and refunds from the processor; orders and product revenue from the commerce platform; leads and closed-won from the CRM; sessions, conversions and channel attribution from the analytics platform; spend, clicks and platform ROAS from the ad platform; invoices and recognized revenue from accounting.
  3. Classify every gap as exactly one of: within tolerance, composition difference (prove it with a query), period boundary (timezone, trailing window), or unexplained (carry both values, do not pick by preference). State the tolerance up front (default 0.5 percent on money, one record on counts, ten percent on sampled analytics).
  4. Never average two sources. Report the system of record as primary, the other as a labelled comparison, with source and as-of time.
  5. Verify by recomputing a second query shape and checking one adjacent day for double-counted boundary records.
  Source: https://github.com/sickn33/agentic-awesome-skills/tree/main/plugins/agentic-awesome-skills/skills/cross-source-metric-reconciliation
- **Cookieless Microsoft Clarity setup** (from sickn33/agentic-awesome-skills, `product-analytics`, adapted from phuryn/product-engineering, added upstream 2026-11-21). SKILL.md covers GA4 consent mode only; for Clarity without analytics cookies:
  1. Owner switches the Clarity project's cookies off in the dashboard (Settings, Setup, Advanced Settings, Cookies) and screenshots it.
  2. In the page, define Clarity's queue and queue the denial before the tag script runs: `window.clarity = window.clarity \|\| function () { (window.clarity.q = window.clarity.q \|\| []).push(arguments) }; window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' })`. Called before the queue exists, the denial throws silently.
  3. Tag only the landing page, as a standalone document, with empty query and fragment and a safe referrer; open exits as full document loads.
  4. Test it: a unit test fails if `granted` appears or denial is not queued before the tag; a browser test with a separate test project id reads cookies, `localStorage`, `sessionStorage` and IndexedDB with the tag running and expects no stored id.
  5. Without cookies each page view is its own session and every visitor counts as new: read pages, flows and stopping points, not visitors or pages per session. Whether the tag needs consent (ePrivacy Art. 5(3)) is the owner's decision with counsel, not something to state as settled.
  6. Agent read-back via Microsoft's `@microsoft/clarity-mcp-server` with the owner-generated `CLARITY_API_TOKEN` in an environment variable at user or local scope, never a committed MCP config. Clarity's export allows ten requests per project per day.
  Source: https://github.com/sickn33/agentic-awesome-skills/tree/main/plugins/agentic-awesome-skills/skills/product-analytics (vendor facts there read 2026-10-29)
