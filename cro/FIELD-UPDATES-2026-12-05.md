# CRO field updates (2026-12-05 run)
Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Paywalls
- **Multi-step paywalls (2026-11-24).** RevenueCat measured a median 5.2% of multi-page paywall views converting to trial or purchase versus 2.7% for single-page, and 77% of mixed-format apps saw lift. This is correlational, not a guaranteed lift. Test multi-step against single-page, track per-step drop-off, and keep a fallback single-page paywall for older SDK versions, which show only the final screen. Source: https://www.revenuecat.com/blog/growth/multi-step-paywall
- **Judge paywall tests on net revenue (2026-11-24).** Set the primary metric to ARPU after refunds or realized LTV per customer, not initial trial conversion alone. In one test refunds fell from 6% to about 1%, so a lower-converting variant could win on net revenue. Source: https://www.revenuecat.com/blog/growth/multi-step-paywall
- **RevenueCat CLI (2026-11-24).** `@revenuecat/cli` (162 commands) sets up products, generates paywalls from a prompt (`rc paywalls generate`), manages customers, and installs agent skills for Claude Code and Codex. Install with `npm install -g @revenuecat/cli`. Treat it as a terminal and coding-agent route alongside the dashboard, and review any generated paywall or product change before it ships. Source: https://www.revenuecat.com/blog/company/introducing-the-revenuecat-cli

## Onboarding
- **Onboarding length vs trial starts (2026-11-19).** In Everlove's 24,000-user test, shorter onboarding raised completion but lowered trial starts, while longer onboarding did better at the paywall. Judge onboarding-length variants by trial starts at the paywall, not completion rate alone. Source: https://www.revenuecat.com/blog/growth/everlove-onboarding-experiment
