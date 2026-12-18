---
name: email
argument-hint: "[mode] ..."
description: Master orchestrator for owned-audience email - newsletters, nurture, lifecycle, onboarding, and transactional emails to people who opted in. Use when the user says "write a newsletter", "build a nurture sequence", "welcome email series", "lifecycle emails", "build an email template", "transactional email", "drip campaign for our list", or invokes /email. Runs brand -> sequence strategy -> copy -> HTML build -> deliverability -> wire/deploy. NOT for cold outreach to strangers (use /outreach). Modes - emails (email sequence, drip, welcome/re-engagement flow, cadence) / email-template-builder (HTML email, React Email, MJML, dark mode, spam score).
---

# Owned-Audience Email Skill

For email to people who already opted in: newsletters, nurture, lifecycle, onboarding, transactional. (Cold strangers go to `/outreach`, which runs on Origami; this chain runs on the owned ESP.) Orchestrates brand -> strategy -> copy -> HTML -> deliverability -> wire.

---

## How to use
1. Pick the mode from the table (first matching row wins; the 7-phase chain below combines both).
2. Read `modes/<mode>/GUIDE.md` in full with the Read tool before acting. Paths inside a GUIDE.md (references/, evals/) are relative to `$HOME/.claude/skills/email/modes/<mode>/`.
3. Apply the Local overrides at the bottom on top of the guide; they win on conflict.
4. If `$ARGUMENTS` starts with a mode name, that picks the mode; pass the rest to the guide.
5. Wherever a guide says `<skill-base-dir>`, `${CLAUDE_SKILL_DIR}`, `{baseDir}` or a relative `.claude/skills/<x>/` path, use that mode's Base dir.

## Modes
| Ask looks like | Mode | Read | Base dir |
|---|---|---|---|
| Email sequence, drip campaign, nurture/welcome/re-engagement/lifecycle flow, cadence, what emails to send (Phase 2 strategy) | emails | `modes/emails/GUIDE.md` (+ `references/`) | `~/.claude/skills/email/modes/emails` |
| HTML email / React Email / MJML template, transactional email system, dark mode, spam score, provider wiring (Phases 5-7, code ESPs) | email-template-builder | `modes/email-template-builder/GUIDE.md` | `~/.claude/skills/email/modes/email-template-builder` |
| Full owned-audience email job, newsletter, any other ask | (this router) | the phases below, calling the modes at P2 and P5-P7 | n/a |

(Base dir = `~/.claude/skills/email/modes/<mode>`)

Dated corrections to the vendored guides (DMARC RFC 9989, MJML, react-email): `FIELD-UPDATES.md` in this folder. Newer (2026-11-14, react-email 6.11.12/6.11.13 Tailwind + pixelBasedPreset, render 2.3.1): `FIELD-UPDATES-2026-11-14.md`. Newest (2026-11-28, react-email 6.11.17, per-client rendering check, outbox/idempotency/one-click unsubscribe, consent-safe list migration): `FIELD-UPDATES-2026-11-28.md`.

## Before Starting

Ask these in a single message. Wait for answers:

1. **Iyara or client?** Is this Iyara's own list or a client's?
2. **Type** — welcome, nurture, re-engagement, onboarding, transactional, or one-off newsletter?
3. **Trigger + goal + stage** — what fires it, what is the goal, and what stage is the audience at?
4. **Provider** — SendPulse for Iyara (per the startup grant; NOT its website builder); Resend/Postmark for transactional.
5. **Scope** — do you need HTML templates built, or just the copy?

---

## Phase 1: Brand & Audience Anchor

**Goal:** `EMAIL_BRIEF.md`.

- **Iyara list:** invoke `iyara-labs` for voice + audience context.
- **Client list:** capture client brand context from intake.

**Gate:** `EMAIL_BRIEF.md` exists (voice, audience stage, goal); **consent confirmed** — the list is genuinely opted-in (the premise of /email; if it's cold, route to /outreach), and every email will carry a working unsubscribe link (CAN-SPAM / GDPR).

---

## Phase 2: Sequence Strategy

- **Use the emails mode** — produce `SEQUENCE_PLAN.md`: the emails, timing, subject angles, and exit conditions. (Strategy/cadence only - not the final words.)

**Gate:** plan defined.

---

## Phase 3: Onboarding Alignment *(lifecycle only)*

- **Invoke `cro` (onboarding mode)** — align email triggers with in-app activation so emails REINFORCE in-app steps rather than duplicating them. Skip for newsletter/transactional.

**Gate:** aligned, or phase skipped.

---

## Phase 4: Copy

- **Invoke `human-writing`** — write `EMAIL_COPY.md`: every email, full body, subject + preheader.

**Gate:** anti-slop pass; **em-dash ban** on Iyara copy.

---

## Phase 5: HTML Templates *(build only)*

- **Provider branch** (email-template-builder mode outputs React-Email/MJML for code-first ESPs and does NOT target SendPulse):
  - **SendPulse (Iyara default):** build SendPulse-importable HTML, or load `EMAIL_COPY.md` directly into a SendPulse automation/template using its editor. Do NOT use React-Email here.
  - **Resend / Postmark / SendGrid / SES:** **use the email-template-builder mode** — React-Email / MJML templates, dark-mode support, spam checklist. The builder's stock copy is REPLACED by `EMAIL_COPY.md`; it never re-writes copy.

**Gate:** renders in preview (Gmail + Outlook); **Mail-Tester spam score ≥ 9/10, run on the actual output of whichever branch was used** (SendPulse-imported HTML included, not just the code-ESP build).

---

## Phase 6: Deliverability + UTM *(build only)*

- **Use the email-template-builder mode** (spam + tracking helpers) + **`analytics-tracking`** (UTM taxonomy). `analytics-tracking` defines the UTM NAMING; the builder applies the per-link mechanics.

**Gate:** links UTM-tagged consistently; SPF/DKIM checklist complete.

---

## Phase 7: Wire / Deploy

- **SendPulse:** load the templates + sequence into a SendPulse automation (per the startup grant; NOT its website builder).
- **Resend / Postmark / SES:** wire the email-template-builder mode output via the provider SDK (transactional route or broadcast). ESP keys via env only.

**Gate:** a test send succeeds, renders correctly in Gmail + Outlook, and the unsubscribe link works (one-click).

---

## Overlap / Ordering Guarantees

- emails mode (P2) = strategy/cadence; email-template-builder mode (P5) = the HTML/code build. Plan -> write -> build, no overlap.
- **emails mode (P2) vs `human-writing` (P4):** emails mode provides STRUCTURE only (which emails, timing, subjects, a copy skeleton); `human-writing` (P4) owns ALL final words. Any sample body copy from emails mode is a skeleton to be replaced, never the deliverable — no double authorship.
- **email-template-builder mode across P5/P6:** P6 is ADDITIVE to the P5 template (UTM/tracking + deliverability); it never regenerates the template or re-maps the copy.
- emails mode (P2) vs `cro` onboarding mode (P3): emails owns the email flow; `cro` onboarding owns in-app activation it should support, not duplicate. P3 only adjusts triggers.
- `human-writing` (P4) = words; email-template-builder mode (P5) = layout. Builder never re-writes copy.
- `analytics-tracking` (P6) = UTM taxonomy; builder = per-link mechanics. Taxonomy leads, mechanics follow.
- `/email` (opt-in) vs `/outreach` (cold) — never both; a cold request is routed to `/outreach` at intake.

## Iyara Compliance

`iyara-labs` first for Iyara list. `human-writing` master writer; **em-dash ban** on Iyara copy. SendPulse used per the startup grant (NOT its website builder). No secrets in code (ESP keys via env).

## Phase Order Summary

| Phase | Skill | Artifact | Gate |
|---|---|---|---|
| 1. Brand/audience | `iyara-labs` / client context | EMAIL_BRIEF.md | exists; consent + unsubscribe confirmed |
| 2. Strategy | emails mode | SEQUENCE_PLAN.md | plan defined |
| 3. Onboarding align *(lifecycle)* | `cro` (onboarding mode) | aligned triggers | aligned/skipped |
| 4. Copy | `human-writing` | EMAIL_COPY.md | anti-slop + em-dash ban |
| 5. HTML *(build)* | SendPulse HTML/automation (Iyara) OR email-template-builder mode (Resend/Postmark/SES) | templates | renders Gmail+Outlook; spam ≥9/10 |
| 6. Deliverability *(build)* | email-template-builder mode + `analytics-tracking` | UTM + SPF/DKIM | tagged + checklist |
| 7. Wire/deploy | SendPulse automation (Iyara) OR provider SDK (Resend/Postmark/SES) | live sequence/route | test send renders Gmail+Outlook; unsubscribe works |

## Local overrides
### Alias table
| Guide says | Use |
|---|---|
| **copywriting**, **human-writing** (emails mode "Related Skills") | `human-writing` for all final words, plus `iyara-voice` for Iyara copy. There is no `copywriting` skill |
| **ab-testing**, **ab-test-setup** | `analytics-tracking` (instrument and measure variants); no dedicated A/B skill installed |
| **churn-prevention**, **pricing-strategy** (trial conversion, upgrade, dunning) | `pricing-strategy` |
| **onboarding**, **onboarding-cro** | `cro` skill, onboarding mode |
| **popups**, **popup-cro**, **cro** | `cro` skill, popups / cro modes |
| **cold-email** | `outreach` (cold strangers; never this skill) |
| **revops**, **lead-magnets**, `product-marketing-context.md` | not installed: skip (if the context file is absent, ask the intake questions) |
### emails
- Treat the guide as STRUCTURE only (which emails, timing, subjects, exit conditions, a copy skeleton). Sample body copy in it is a skeleton, never the deliverable: final words come from `human-writing` (+ `iyara-voice` for Iyara). No em dashes in Iyara copy.
- The guide's "Related Skills" list should be read through the Alias table above (the local copy previously pointed at `human-writing`, `pricing-strategy`, `onboarding-cro`, `popup-cro` instead of corey's copywriting/churn-prevention/ab-testing/revops/lead-magnets).
- Trigger phrases carried from the old `email-sequence` description: email sequence, drip campaign, nurture sequence, onboarding emails, welcome sequence, re-engagement emails, email automation, lifecycle emails, trigger-based emails, email funnel, email workflow, welcome series, email cadence.
- Now upstream (dropped): the Nitrosend row and tools-registry pointer in the email-tools table.
### email-template-builder
- Output is React Email / MJML for code-first ESPs only (Resend, Postmark, SendGrid, SES). For Iyara on SendPulse, do not use this mode; build SendPulse-importable HTML per Phase 5. The mode's stock copy is replaced by `EMAIL_COPY.md`; it never rewrites copy.
- Trigger phrases carried from the old local frontmatter: email template, HTML email, email design, build email, email layout, mjml, email campaign template. Path hints that used to route here: `*.mjml`, `**/emails/**`, `**/templates/email*`, `**/email-templates/**`.
- ESP keys via env only; never inline a key from the guide's examples.
- Local `references/templates/*.tsx` split of the code samples was a cosmetic token-saving refactor; upstream HEAD keeps the samples inline in the guide, so nothing is lost.
