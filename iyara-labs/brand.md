# Iyara Labs — Brand (visual system "Gold Authority")

Source of truth: Brand Guidelines v10.0 (Nov 2026, Notion and the shared Drive); its visual system is unchanged since v7.3. This file is the operational summary.

## Positioning and voice
- **AI visibility company.** Site definition: "Iyara Labs is an AI visibility company. We help your business get found, named, and recommended when people ask AI who to hire." Dubai headquarters, technical team based in the United States (site wording, 2026-11-16). Personality: **Precise. Premium. Future-first.**
- **Receipts Voice: a calm engineer with receipts.** All TEXT rules live in the `iyara-voice` skill; v9.0 §8 agrees with it. Hard rules: no em dashes anywhere; no superlatives (UAE Media Law, fines up to AED 1M); no agency-hype words; no SERP or unglossed jargon to prospects (GEO, AEO, LLM SEO, structured data (schema markup) and AI share of voice are wanted search terms: use them, glossed once in plain words; "best" only inside a quoted buyer search, never as a claim); no outcome guarantees; no exclamation marks in body copy; no emoji in site/proposal/email copy (max one on LinkedIn); every claim has a number, timeline or mechanism; never neg a prospect; no fabricated proof. Spell American English on the site.
- **Five principles:** Show the work · Ship, then explain · Calm over loud · Taste in the details · Say who it is not for.
- **Anti-generic test:** could a competitor put their logo on this? If yes, it is not finished.
- **Cultural guardrails:** Ramadan = soften tone, drop hard sell, no daytime food imagery. No religion, ruling families, national symbols or alcohol as content or decoration.

## Approved lines (use as written)
| Use | Line |
|---|---|
| Promise / home H1 | When customers ask AI who to trust, we make you the answer. |
| Section line | AI is the new front door. |
| Footer signature | Iyara means fast. Speed with taste. |
| Differentiator | First working version in week one, live in **about** three weeks. (Keep "about"; "three weeks" alone is retired.) |
| Disqualifier | If you only need a strategy report, we are not the right fit. |
| /about contrast | "Most AI firms send proposals, while we send the people doing the work." / "Large consulting firms often end with a report. Every Iyara Labs project ends with a live system." |
| Primary CTA | Book a call (form button: Book my discovery call) |
| Audit CTA | **Get your free AI visibility audit** (confirmed by Adarsh and in `src/data/aiVisibility.ts`, 2026-11-05). v9.0 §7 says "Check your AI visibility"; that is stale, the site wins. Audit route is `/ai-visibility-audit`. |

Mission: make every client findable, nameable and recommendable inside AI answers, and keep the system running after launch. Vision: a market where the businesses that do good work are the ones AI recommends. Name origin: Yoruba *iyara* = fast; site gloss "clear decisions and careful work without wasted steps". Ready-made elevator pitch, 54-word description and boilerplate: v9.0 §7. Three working personas (owner-operator, marketing lead, technical buyer; unvalidated sketches): v9.0 §4.

## Naming
- "Iyara Labs" first mention, "Iyara" after. Never "IYARA LABS" in body (wordmark only).
- One service, shared names with pricing (exact, 2026-11-04): **AI Visibility Engine** ("the Engine" after first mention) · **Website** · **Capture** (chatbot add-on) · **Scorecard** (monthly report) · **Autopilot** · **AI Implementation**. Retired: Presence, Engage, Transform, The Answer Engine, and the old service-line names (Next-Generation AI Websites, Conversational AI & Customer Engagement, Data Analytics & Dashboarding, AI Consulting & Implementation). Never bridge with "formerly Presence".
- Packages (always capitalised, ladder order): **AI Visibility Engine · Website · Autopilot · AI Implementation**, each priced setup + managed monthly and published on its own page (`/pricing/{engine,website,autopilot,ai-implementation}`), with a `/pricing` overview. **Capture** is an add-on on Engine and Website (Autopilot includes it). Managed tiers (always capitalised): **Essentials · Growth · Pro · Ultra** on Engine and Website, each a starting price. Website add-on: **Iyara Care**. One-time builds outside the packages are named for what they are and quoted separately. **Brand decision 2026-09-25:** multi-page public pricing is the current direction, chosen deliberately over the earlier single-page layout. Retired: Eclipse, the "Launch" tier and "$999 Launch" rate, "pricing is custom", and the USD 1,500–7,500 band. Full structure in `services.md`.
- Internal project codenames: chess openings (Sicilian, King's Indian, Nimzo).

## Messaging anchors
- **Primary hero line (current, re-verified live 2026-12-08):** "When customers ask AI who to trust, we make you the answer." Hero eyebrow on the live site: "AI visibility company." (new builds, redesigns and any edit that touches the hero: no label above the h1; work "AI visibility company" into the single supporting sentence under it, wording through `iyara-voice`; website taste floor §1). Section line: "AI is the new front door." (set as a heading, not a label)
  - *Retired 2026-08-11 — do not use:* "We build what gets your business recommended by AI" and the eyebrow "AI search is the new front door."
- **RETIRED — positioning triad.** "Speed without direction is chaos…" **Confirmed removed from live /about (Playwright render, 2026-08-11).** Do not use.
- **Name origin:** in Yoruba, *iyara* means **fast** — current /about gloss: "clear decisions and careful work without wasted steps."
- **Brand signature (footer):** "Iyara means fast. Speed with taste."
- **Proof-of-difference (/about, live wording 2026-08-11):** "Most AI firms send proposals, while we send the people doing the work." *(Reworded, not removed; the clipped "We send people." form is retired.)*
- **The one differentiator (live wording 2026-08-11):** "a first working version in week one, live in **about** three weeks." Keep the hedge; the older absolute "Production in 3 weeks" is retired.
- Variants (secondary — the primary hero is the "make you the answer" line) — SMB: "Your AI team — without hiring one." Startup: "AI infrastructure at founder speed." Enterprise: "Production-grade AI. Delivered, not promised." (each carries an em dash and a stock cadence; rewrite through `iyara-voice` before use)
- **Live differentiators (site):** a first working version in week one, live in about three weeks. Do NOT use project counts, retention rates, on-time percentages, or delivery-speed averages as claims. The old "18 projects shipped · 100% on-time · 94% retention · 9-day delivery" dashboard figures were fabricated, were removed from the site (DashboardMock deleted 2026-07-17), and must never be reintroduced. Never state a self-reported metric that is not independently verifiable.
- **Retired — brand history, do NOT use as current:** "We build the intelligence layer" / "…for businesses ready to move faster." Old signature: "Iyara means speed."

## Color
- Surface `#FAF7F2` · Ink `#110F0D` · Dim `#655F5A` · Obsidian/Deep `#0A0908`.
- Accent Gold `#D4A94E` (dark mode) → hover `#C49A44`, active `#B48B3A`.
- Light-mode accent Burnt Orange `#C05828` → hover `#A84820`.
- Semantic: error `#C0392B` · success `#27864A` · warning `#D4A94E` · info `#4A7FA5`.
- **Accent = three roles plus the focus ring:** CTA fill (Ink text on accent), active nav indicator, single most-important data point in a chart or product-UI fragment. Max 2 instances per viewport. Never in italic/borders/gradients/icon fills.

## Type
- Display: **Playfair Display** (300 primary, 400, 500) — H1–H3, hero, pull quotes. Never below 22px, never bold.
- Body/UI + wordmark: **Plus Jakarta Sans** (300/400/500/600). Body 400, 1.7 line-height. Wordmark = SemiBold 600, uppercase, 0.22em tracking.
- Mono: **JetBrains Mono** (400/500): code and figures in tables or charts (website TF §2). Never for labels, never decorative.
- Packages (verified on npm): `@fontsource-variable/playfair-display` (weights 300-500, italic for pull quotes), `@fontsource-variable/plus-jakarta-sans`, `@fontsource-variable/jetbrains-mono`. Self-host through `next/font/local` per website build.md P8; no Google Fonts import.
- Cream surface, serif display and accent are brand-mandated: light theme cream + Burnt Orange, dark (default) Obsidian + Gold. Record the demand in `BRIEF.md` and the values in `DESIGN.md ## Tokens` so critique J01 passes.

## Design tokens (CSS — source of truth for digital)
```css
:root{
  --color-surface:#FAF7F2; --color-ink:#110F0D; --color-dim:#655F5A; --color-deep:#0A0908;
  --color-accent:#D4A94E; --color-accent-hover:#C49A44; --color-accent-active:#B48B3A;
  --color-error:#C0392B; --color-success:#27864A; --color-warning:#D4A94E; --color-info:#4A7FA5;
  --font-display:'Playfair Display',Georgia,serif;
  --font-body:'Plus Jakarta Sans',system-ui,sans-serif;
  --font-mono:'JetBrains Mono',monospace;
  --space-xs:4px; --space-sm:8px; --space-md:16px; --space-lg:24px; --space-xl:40px; --space-2xl:64px; --space-section:120px;
  --max-content:1200px; --max-prose:680px; --gutter:24px;
  --radius-sm:4px; --radius-md:8px; --radius-lg:12px;
}
[data-theme="light"]{ --color-accent:#C05828; --color-accent-hover:#A84820; }
```
`--space-section` (120px, per side) is the live site's value; new builds, redesigns and any edit that touches section spacing take it from `DESIGN.md ## Tokens` within website TF §1 (64-112px top and bottom; one hero or signature section up to 160px).

## Logo + layout (quick rules)
- **Current hero art direction (2026-07 site — verified live):** the core Gold Authority system is unchanged (Playfair Display serif, warm cream `#FAF7F2`, gold accent, obsidian dark sections). What's new is the homepage hero: a warm **editorial illustrated collage** — hand-drawn storefront line-art, speech bubbles, a gold celestial orb (drawn in the artwork, not a CSS glow), birds/foliage — layered on the cream surface. Match that hand-drawn, warm, editorial register for new hero/section art; don't drift to flat corporate stock or hard tech-gradient imagery.
- Mark: three interlocking octagonal rings, outline only, no fills/gradients. Gold-on-Obsidian is the primary expression.
- File convention: `IyaraLabs_[Horizontal|Vertical|Icon|Wordmark]_[Gold|Ink|Surface|Black|White]_[RGB|Mono].[svg|png]`.
- Sections alternate Surface (light/detail) and Obsidian (dark/new beat). Dark ≤ 40% of page height. Footer always Obsidian.
- Grid 12-col desktop / 8 tablet / 4 mobile, 24px gutters. Max content 1200px, prose 680px. Motion: ease-out 200–280ms, nothing bounces/loops.
- Accessibility: WCAG AA min (AAA for body). Never remove focus indicators (2px gold, 2px offset). Alt text on all images. Wrap animation in `prefers-reduced-motion`.

## Site practice
- **GEO (Generative Engine Optimisation):** copy written to be cited by AI answer engines. Structured factual prose; FAQ as Q&A pairs; server-rendered text always present (never JS-only for key info). This is a service we sell (the AI Visibility Engine) and practise on our own site. 2026 best-practice levers to hold ourselves to (inferred from 2026 GEO studies; full playbook in `services.md` under The service: AI Visibility Engine): 40–60 word self-contained answer blocks in the first section after the hero; FAQ entries phrased as buyer questions, other headings state the claim; JSON-LD / schema (FAQPage kept on purpose: Adarsh confirmed 2026-06-14 that it still helps AI engines extract Q&A, which outweighs Google's deprecated rich result); AI crawlers unblocked (robots.txt / llms.txt); freshness cycles (~14-day citation decay); proprietary data earns citations; track Mention Rate / Citation Rate / Position.
- Theme: Dark default + Light. Stored in `localStorage` key `iyara-theme`; inline head script sets `data-theme` before first paint (anti-flash).
