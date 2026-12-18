# Iyara Labs — Services & Sales Ladder

Canonical source is the **live site** (iyaralabs.com). Pricing, package names and scope come from `src/lib/pricing.ts` in the website repo; if the site and this file disagree, the site wins and this file gets updated. Company facts (delivery model, case studies, contact) are in `company.md`.

> **Ladder rebuild, 2026-11-04 (Adarsh, conscious, current direction).** Iyara sells **one service, the AI Visibility Engine**, delivered through four packages. The chatbot became the **Capture** add-on and dashboards became the **Scorecard**. Reason: of the first closed deals, two were Presence (now Website) and one was Engine, and both live prospects want Engine. Nobody bought a chatbot or a dashboard on its own, and as standalone services they diluted the AI-visibility brand. Do not reintroduce chatbots or dashboards as separate service lines or packages.

## Names (use exactly; services and pricing share them)

| Use | Retired name (never use in copy) | Pricing page |
|---|---|---|
| **AI Visibility Engine** (the service and the entry package; "the Engine" after first mention) | Answer Engine, Engine (as the package name) | `/pricing/engine` |
| **Website** | Presence, Next-Generation AI Websites | `/pricing/website` |
| **Capture** (chatbot add-on) | Engage, Conversational AI & Customer Engagement | `/pricing/engine#capture` |
| **Scorecard** (monthly report; Autopilot's live dashboard is the "Extended Scorecard") | Data Analytics & Dashboarding | none, part of every package |
| **Autopilot** | (unchanged) | `/pricing/autopilot` |
| **AI Implementation** | Transform, AI Consulting & Implementation | `/pricing/ai-implementation` |

Never write "formerly Presence" or any old-name bridge; clients were never invoiced under the old names. The old URLs (`/pricing/presence`, `/pricing/engage`, `/pricing/transform`, `/plans/*`) 308-redirect to the new ones, and the service-page URLs (`/services/ai-visibility-engine`, `/services/websites-landing-pages`, `/services/conversational-ai`, `/services/data-analytics`, `/services/ai-consulting`) are kept as-is to protect search equity.

## The service: AI Visibility Engine
**Renamed 2026-10-06 (PR #91):** "The Answer Engine" became the AI Visibility Engine, URL `/services/ai-visibility-engine` (old `/services/answer-engine` 308-redirects). It is Iyara's own engine and asks agreed buyer questions **every day** on ChatGPT, Gemini, Perplexity, Google AI Overviews, Google AI Mode and Claude (Claude listed on the page but not yet in production ACTIVE_ENGINES as of 2026-10-06). It adds prompt, competitor and source tracking, fact checks, fix verification and AI-referred visit counts. The quoted site copy below is the pre-rename Answer Engine page.

*"Be the answer AI gives."* Headline: "When customers ask AI who to hire, the answer should be you." This is Iyara's GEO / AI-visibility service: get a business named, cited, and recommended when buyers ask ChatGPT, Gemini, or Google AI who to hire. **Sold as a methodology/service, not a proprietary tool** — no tooling or productised-platform claims, no case-study claims specific to the engine.
- **Anchor line:** "AI gives two or three names. There is no page two."
- **What it is (site copy):** (pre-rename; never reuse verbatim) "Open ChatGPT. Ask it to recommend a business like yours, in your city. Two or three names come back. That short list is where buying decisions start now, and most businesses have never checked whether they're on it. The Answer Engine is our service for getting you there: we find what AI says about you today, fix what it reads, build the pages it cites, and keep tuning as the answers shift."
- **The four-step process (verbatim from the site):**
  1. **See what AI says about you today** — run the business through real customer questions on ChatGPT, Gemini, and Google AI; identify gaps and the competitors named instead.
  2. **Fix what AI reads** — restructure the site so machines can locate and cite services, service area, track record, and contact details.
  3. **Build the pages AI cites** — service pages, comparisons, and answers to specific customer questions.
  4. **Re-check and tune, monthly** — adjust visibility as AI models update and competitors publish.
- **Lead magnet:** the free AI audit ("Check your AI visibility, free"), no login required. This is the top-of-funnel offer across the site.
- **The methodology, when a prospect asks "how does this actually work" (site FAQ, verbatim — use this to answer the vendor-vetting question directly instead of hand-waving):** four checks — **Retrieval** (can an assistant fetch and index your pages at all), **Identity** (can it state who you are and how to reach you without guessing), **Extractability** (is there a self-contained passage worth quoting), **Trust** (are there dates, sources, and verifiable facts). Tracked assistants: ChatGPT, Gemini, Perplexity, Google AI Overviews, Google AI Mode and Claude — "because buyers use more than one."

**GEO best-practice playbook (2026, web-verified — keep the AI Visibility Engine honest to current practice):** put a self-contained 40–60 word answer to the question the page targets in the first section after the hero; FAQ entries phrased as buyer questions; every other heading states the claim and its first sentence answers the question; ship JSON-LD / schema (FAQPage kept on purpose, see `brand.md`); server-render key content and keep AI crawlers unblocked (robots.txt / llms.txt); refresh on a cycle (citation priority decays after ~14 days); publish proprietary data / original research (it earns citations over lookalikes); measure three KPIs — **Mention Rate, Citation Rate, Position**. Market context worth knowing for the pitch: ~77% of brands are currently invisible to AI answers, and LLM referral traffic converts far above organic (ChatGPT ~15.9% vs ~1.76% organic in cited 2026 data). Reddit and Wikipedia are the top citation sources across engines. (Never quote these third-party stats as Iyara's own results.)

## What each package adds around the Engine

### Website
*"A website built to win leads and get cited by AI."* A new marketing site with the Engine built in from the start. The service page (`/services/websites-landing-pages`) still describes the build range: a conversion-focused starter site, a full-stack build (sign-up flows, backend logic, authentication, integrations) quoted separately, architecture that ranks in search and AI answers, and fast pages with clear CTAs and analytics.
- **Never use page speed, PageSpeed scores or load time as a proof point in any content (Adarsh, 2026-10-20: nobody boasts about it).** Proof point (brochure websites page): 35% more organic traffic in 30 days. (Do not confuse with the case studies in `company.md`: the 35% organic lift was the Healthcare/US rebuild.)

### Capture (add-on)
A website chatbot that answers from the same approved facts the Engine publishes, captures the enquiry, and hands it to the team. Pitch it as **catching the demand AI sends you**, never as a standalone chatbot product. Larger conversational builds (WhatsApp Business API, voice agents, multilingual, booking, payments) are still possible but are quoted separately before work starts; they are not a public package.

### Scorecard
The monthly report in every package: what AI assistants said about you, what we changed, and the next priorities. Capture adds questions and handoffs to it; AI Implementation adds workflow runs and exceptions. Autopilot's **Extended Scorecard** is a live business dashboard (up to three standard data sources, eight agreed metrics). Executive dashboards beyond that are quoted separately.

### AI Implementation
*"We tell you what's worth building. Then we build it."* Autopilot plus internal workflow automation. Never the opener (trust-gated). Starts with a paid systems assessment, then: operations audit, opportunity ranking (top 3–5, costed to the real operation), tool and vendor recommendations, hands-on implementation of the highest-impact item, and team training so the client owns it.

## Plans, tiers & pricing

> Pricing lives on **`/pricing` (an overview of all four packages) plus four per-package detail pages: `/pricing/engine`, `/pricing/website`, `/pricing/autopilot`, `/pricing/ai-implementation`.** Each detail page shows only its own package (no comparison table, no "not included" rows); Capture sits as a section (`#capture`) on the Engine and Website pages. The overview shows the three core packages in one row and AI Implementation below. The multi-page structure (brand decision 2026-09-25) is deliberate; do not argue for a single page again or treat it as drift.

**Every package = one-time setup + a managed monthly service. Quote both together, never setup alone. All prices USD.**

| Package | Setup (one-time) | Managed, monthly | Initial term | Setup payment |
|---|---|---|---|---|
| **AI Visibility Engine** | $1,500 | Essentials $300 · Growth $800 · Pro $1,500 · Ultra $3,000 | 3 months | 100% before work begins |
| **Website** | $3,500 | Essentials $350 · Growth $900 · Pro $1,600 · Ultra $3,200 | 3 months | 70% before work, 30% before launch |
| **Autopilot** | from $7,500 | from $1,500 | 6 months | 60% before work, 40% before launch |
| **AI Implementation** | from $12,000 | from $2,500 | 6 months | each phase paid before it begins |
| **Capture** (add-on to Engine or Website) | +$2,200 | +$100 | the package's term | same terms as the package it joins |

**Who each package is for (site copy):**
- **AI Visibility Engine:** keep the current website, improve how AI assistants understand and describe the business. Scope at the price: one website, five priority pages (the ten public FAQ questions sit inside those five), one language, one market.
- **Website:** new marketing website with the Engine built in. Scope at the price: one site, six pages, one language, one form, standard analytics. No ecommerce, portals, auth, custom apps, migrations, new identity.
- **Capture:** one web chatbot and FAQ section, 30 knowledge entries in total (the ten public FAQ questions count), one lead flow, one handoff. Managed: review of up to 100 conversations a month, ten knowledge changes, one flow adjustment. WhatsApp, social messaging, voice, booking, payments and multilingual are quoted separately. Added at setup or any time after launch.
- **Autopilot:** website + AI visibility + Capture + Extended Scorecard as one platform. Scope: eight pages, web chatbot, 40 entries, three data sources, eight metrics. Capture is included, not an add-on.
- **AI Implementation:** Autopilot plus up to two initial workflows, team training, governance. Scope fixed by the signed statement of work.

**Managed tiers (AI Visibility Engine, Website):** Essentials is the base managed service. **Growth** adds the citation-measurement and backlink analysis engines (Website Growth also gives up to 10 hours a month of site redevelopment, against 5 at Essentials). **Pro** (Growth + $700) adds one marketing channel, chosen at signing and fixed for the 3-month term: social media at 20 posts a month across three platforms plus a monthly strategy call, or email at four campaigns a month to one opted-in list plus a three-email nurture sequence. **Ultra** runs both channels (social at Pro's 20 posts a month across three platforms, so Ultra adds the second channel, not more posts; eight campaigns a month across two list segments plus a new automated sequence each quarter), digital PR pitched to up to 15 trade publications a month, and priority support (Website Ultra adds 20 hours a month and a quarterly page redesign). Channel work covers strategy, writing, design and scheduling; video production, community management, paid boosting and tool fees sit outside every tier.

**Starting prices (Adarsh, 2026-11-04):** Every tier price is a starting price: it buys exactly the scope on its card, and more posts, campaigns or a second channel get a fixed quote in writing before work starts. We can run any number of posts or campaigns a month on one channel or both; the monthly price rises with the volume and channels chosen. Volumes are set one step above published market tiers (US social median 15-20 posts, max 30; UAE mid tiers 12-16; entry email retainers 2-8 campaigns). Autopilot and AI Implementation have a single managed service priced "from".

**Iyara Care (Website add-on):** **$1,200/yr, one-time and non-recurring**, bought once at the start of setup or at final delivery. Keeps the website and the Engine running (uptime, health checks, fixes). No optimization work. Not part of the monthly managed service.

**AI Implementation assessment:** a **$1,500 paid systems assessment** comes first. It is credited in full if implementation is signed within **30 calendar days** of assessment delivery; otherwise it stands alone and is not refunded. AI Implementation starts at $12,000 **in total**, not $12,000 plus the assessment.

**Commercial terms (all packages):** after the initial term, month to month with **30 days' written notice**. Managed service is billed monthly in advance from launch. Hosting, software, messaging, data tools, model usage and taxes are **separate**.

**Limits framing (site rule):** every limit is "the scope at this price, not a ceiling"; larger scope is quoted the same way. Never imply a guaranteed ranking or citation.

**Site rules for pricing pages:** no FAQPage JSON-LD on `/pricing` or any `/pricing/{id}` page. The pricing FAQ lives only on the overview. Each service page links to its package: AI Visibility Engine → `/pricing/engine`, Websites → `/pricing/website`, Conversational AI → `/pricing/engine` (it sells Capture), Data Analytics → `/pricing/autopilot`, AI Consulting → `/pricing/ai-implementation`.

> **Retired, do not use:** the packages **Presence**, **Engage** and **Transform** (renamed or folded in 2026-11-04, see the names table), including Engage's standalone $3,700 setup and its managed tiers. The five-service-line architecture (01–05 with chatbots and dashboards as their own lines). The retainer tier **Eclipse**. The old retainer named Pro is gone; today's Pro is the marketing-channel tier above. The three-tier ladder with Growth at $1,000/$1,200/$1,250 (superseded 2026-11-04). Autopilot "$750/mo" (now from $1,500/mo). The single-page pricing layout with a comparison table (2026-07-17 spec, superseded 2026-09-24/25). The three-bundle Engine → Presence *(Most Popular)* → Autopilot lineup, "pricing is custom / fixed quote after one scoping call", the "USD 1,500–7,500 band", and the "$999 Launch" rate (ended 31 May 2026).

**One-time builds** outside the four packages are scoped to a fixed quote and named for what they are (e.g. full-stack website, WhatsApp or voice agent, executive dashboard, strategy and roadmap engagement). They are not on the public pricing pages.

**Pricing model:** public and fixed per package. No hourly billing, no surprise line items. Cite setup + monthly together.

**Iyara Rewards** loyalty programme (tiers, points, referral earn-back, discounts) is a separate system — see `rewards.md`. It governs repeat/referral economics, not list pricing.

**No-guarantee disclaimer (site FAQ, verbatim — never write copy that implies otherwise):** "No provider controls an independent answer engine's final response." Iyara measures and improves the signals answer engines can verify; it does not guarantee a ranking, citation, recommendation, or sales outcome. Frame ROI language around *measured signal movement*, not promised results — this is also a UAE Media Law / ad-truthfulness guardrail, not just a hedge.

**Technical stack note (site FAQ — useful for the "can you actually do this" objection):** works across OpenAI, Anthropic Claude, Google Gemini, Mistral, and open-source models, choosing per task; integrates with tools already in place (HubSpot, Shopify, Mixpanel, Stripe, WhatsApp Business API) before building custom; data handling follows SOC 2 controls and GDPR.

## The sales ladder (enter → prove → expand → retain)
The public ladder is the package path: **AI Visibility Engine → Website → Autopilot → AI Implementation**, with Capture as the add-on that turns AI-sent visitors into enquiries. Every step is the same service at more depth, so the pitch never changes subject.

1. **Enter on the AI Visibility Engine** (or the free AI audit). Lowest-risk yes: keep the current site, see what AI says, fix it. The audit is the hook.
2. **Prove with the Scorecard.** The monthly Scorecard shows what AI said, what changed and what's next. That is where the client sees the movement.
3. **Expand to Website or Capture.** If the current site is what holds the Engine back, Website rebuilds it with the Engine built in. If AI is already sending visitors, Capture catches the enquiry. Growth, Pro or Ultra raise the managed depth.
4. **Retain on Autopilot and AI Implementation.** Autopilot connects website, visibility, Capture and the Extended Scorecard; AI Implementation adds internal automation. Never the opener: it's trust-gated. The **Iyara Rewards** programme rewards staying and referring (see `rewards.md`).

**Cold-outreach implication:** lead the *hook* with the **AI-visibility gap** (the free audit: "here's what ChatGPT says about [category] in [city], and who it names instead of you"), offer the *scoping call + a first working version in week one* as the easy first step. AI Implementation is never the opener. Prices are public, so don't lead a cold email with a number; when price comes up, link the matching `/pricing/{id}` page and quote setup + monthly together. Full motion in `gtm.md` + `icp.md`.

## Per-vertical angle
The Engine leads every vertical; what changes is which add-on carries the vertical's sharpest pain (full detail in each `verticals/` file):
- **Real Estate** → Engine leads; Capture is the speed-to-lead follow-on.
- **Home & Field Services** → Engine leads; missed-call economics make Capture (and a quoted voice agent) the natural expansion.
- **E-commerce / DTC** → Engine leads; Autopilot's Extended Scorecard answers the attribution black hole.
- **Hospitality & F&B** → Engine leads; Website co-leads (direct-booking margin recapture vs aggregators).
- **Logistics** → Engine leads; AI Implementation is the expansion (document automation).
- **Professional Services** → Engine leads; Capture for intake, AI Implementation for internal non-billable automation.

## Coverage rule
Every pain Iyara names in outreach must map to a package or add-on Iyara actually ships. Never promise what isn't built.
