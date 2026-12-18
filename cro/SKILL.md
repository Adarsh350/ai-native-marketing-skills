---
name: cro
argument-hint: "[mode] ..."
description: Conversion-rate optimization for pages, forms, popups, signup, onboarding and paywalls. Modes - cro (landing/homepage/pricing page not converting, form abandonment, lead/contact/demo forms, "CRO") / popups (exit intent, modals, banners, sticky bars) / signup (registration friction, trial signup) / onboarding (activation, aha moment, first-run, empty states) / paywalls (upgrade screens, upsell, feature gates, freemium-to-paid).
---
# CRO

One master for every conversion surface, from the public marketing page and its forms, through popups and the signup flow, to post-signup activation and in-app upgrade moments. Each mode is an upstream guide (coreyhaines31/marketingskills) read in full before acting.

> **Website precedence:** on website and landing-page jobs, website `references/taste-floor.md` (TF) wins over every mode guide. TF also wins on headings, proof order, features, labels, offer placement and decoration. Badges, "Most Popular" pills, guarantee strips, countdowns and banners become the button label (offers) or the heading or first sentence (other points), never styling.

## How to use
1. Pick the mode from the table (first matching row wins; combine modes when the ask spans them).
2. Read `modes/<mode>/GUIDE.md` in full with the Read tool before acting. The router is an index, not the instructions. Paths inside a GUIDE.md (references/, scripts/, evals/) are relative to `$HOME/.claude/skills/cro/modes/<mode>/`.
3. Apply the Local overrides below on top of whatever the guide says; they win on conflict.
4. If `$ARGUMENTS` starts with a mode name, that picks the mode; pass the rest to the guide as its arguments.
5. Wherever a guide says `<skill-base-dir>`, `${CLAUDE_SKILL_DIR}`, `{baseDir}` or a relative `.claude/skills/<x>/` path, use that mode's Base dir from the table.

## Modes
| Ask looks like | Mode | Read | Base dir |
|---|---|---|---|
| Landing page, homepage, pricing page, feature page not converting; "CRO"; lead/contact/demo/quote form, form abandonment, too many fields | cro | `modes/cro/GUIDE.md` (+ `references/form.md`, `references/experiments.md`) | `~/.claude/skills/cro/modes/cro` |
| Popups, modals, overlays, slide-ins, exit intent, sticky bars, announcement banners | popups | `modes/popups/GUIDE.md` | `~/.claude/skills/cro/modes/popups` |
| Signup, registration, account creation, trial signup flow, signup drop-off | signup | `modes/signup/GUIDE.md` | `~/.claude/skills/cro/modes/signup` |
| Post-signup activation, onboarding flow, aha moment, first-run, empty states, time to value | onboarding | `modes/onboarding/GUIDE.md` (+ `references/`) | `~/.claude/skills/cro/modes/onboarding` |
| In-app paywall, upgrade screen, upsell modal, feature gate, trial-expiry, free-to-paid | paywalls | `modes/paywalls/GUIDE.md` (+ `references/experiments.md`) | `~/.claude/skills/cro/modes/paywalls` |

(Base dir = `~/.claude/skills/cro/modes/<mode>`)

Field updates newer than the vendored guides (checkout UX, experiment stats, paywall tooling): read `FIELD-UPDATES.md` alongside the guide.
Newer field updates (2026-11-14: research-in-the-loop testing cadence, Apple bundles and suites): `FIELD-UPDATES-2026-11-14.md`.
Newer field updates (2026-11-28: Baymard imagery, size and delivery guidance; store price-change rules; web checkout; Android foldables): `FIELD-UPDATES-2026-11-28.md`.

## Shared rules
- Product context: read `.agents/product-marketing.md` (or the `.claude/` equivalents the guide names) only if it exists; otherwise ask the guide's intake questions.
- Recommendations first, copy second: when a CRO finding needs final words, hand off to the copy skills in the Alias table rather than writing long copy inside the mode.
- Test design and measurement go to `analytics-tracking`; pricing decisions go to `pricing-strategy`.

## Local overrides
### Alias table
| Guide says | Use |
|---|---|
| **ab-testing**, **ab-test-setup** | `analytics-tracking` (instrument variants and measure impact); no dedicated A/B skill installed |
| **copywriting** | `iyara-voice` + `human-writing` for Iyara copy (voice from `iyara-voice`, anti-slop pass from `human-writing`); `adarsh-voice` for Adarsh's own writing. There is no `copywriting` skill |
| **ai-seo** | `seo-geo` |
| **pricing**, **pricing-strategy** | `pricing-strategy` |
| **emails**, **email-sequence** | `email` skill, emails mode |
| **signup**, **onboarding**, **popups**, **paywalls**, **cro** | the sibling modes of this master (table above) |
| **churn-prevention** | `pricing-strategy` (cancel flows, save offers, dunning); not otherwise installed |
| **analytics** | `analytics-tracking` |
| **revops**, **lead-magnets**, `product-marketing-context.md` / `product-marketing.md` | not installed: skip (if the context file is absent, ask the intake questions) |
### cro
- Page work that needs final copy: invoke `human-writing` (and `iyara-voice` for Iyara) for the words; no em dashes in any website copy (website TF §6).
- When recommendations are ready and need a structured experiment plan, use `analytics-tracking` (the guide's "ab-testing").
- Local carry-over: `scripts/conversion_audit.py` (from the retired alirezarezvani `page-cro`, identical to upstream rev 1851c8f) is a stdlib HTML audit with `--file`, `--url`, `--json` and a demo mode. Run it from the Base dir only on user-supplied files or URLs; `--url` makes one network fetch, so flag it first.
- Proactive trigger kept from the old `page-cro`: when a writing or implementation skill is building a marketing page, offer a CRO review before launch.
### popups
- Post-conversion email follow-up goes to the `email` skill, emails mode; measurement to `analytics-tracking`.
### signup
- Measurement of signup variants goes to `analytics-tracking`.
### onboarding
- Onboarding email series go to the `email` skill, emails mode; align email triggers with in-app activation so emails reinforce, not duplicate, in-app steps.
### paywalls
- Pricing and packaging questions go to `pricing-strategy`; cancel flows and save offers per the churn-prevention alias.
