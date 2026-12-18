# CRO field updates, 2026-11-14

Dated additions newer than the vendored guides, grouped by mode. Read alongside the mode GUIDE.md and FIELD-UPDATES.md.

## cro
- Testing cadence at AI-speed shipping (NN/g Research-In-The-Loop, 2026-11-13; medium confidence): before each release, define the metric and the research question it must answer, and run measurement inside the release loop rather than after it. (source: https://www.nngroup.com/articles/research-in-the-loop/)

## paywalls
- Multi-app subscription packaging (Apple Bundles and Suites, 2026-11-12; early access, needs iOS 27): one in-app purchase unlocks several auto-renewable subscriptions. A bundle holds up to 5 subscriptions of the same duration across apps; a suite covers up to 15 apps from one developer, and suite items are not sold individually. Treat combined pricing as a packaging decision (hand to `pricing-strategy`), and check revenue split and eligibility with Apple before recommending it. (source: https://developer.apple.com/app-store/subscriptions/bundles-and-suites/)
