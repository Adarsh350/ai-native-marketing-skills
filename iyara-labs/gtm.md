# Iyara Labs — Go-To-Market (2026-07-13 rewrite)

Rebuilt for the AI-visibility repositioning: the wedge is the **AI Visibility Engine**, the lead magnet is the **free AI-visibility audit**, and the geography split changed. Target lineup + firmographics live in `icp.md`; ready-to-send copy in `cold-email-sequences.md`; per-vertical proof in `verticals/`.

## The two-lane model (this is the big change)
- **US = the outbound engine.** All cold email and scaled outreach are US-focused (Origami lists + email, LinkedIn in parallel). Highest AI-search adoption, biggest deal sizes, most provable pain.
- **UAE = Adarsh's in-person / relationship lane.** No cold-email campaigns. Adarsh works the UAE face-to-face: events, warm intros, founder-to-founder meetings, coffee. Same Answer-Engine pitch, different motion. (UAE builds still carry the Arabic/English + local-context edge.)

Everything below about cold email = **US**. The UAE relationship play is at the bottom.

## The wedge and the offer
Sell AI visibility, not "a website" or "a chatbot." The hook is the same everywhere: **"When someone asks ChatGPT for a [category] in [city], you're not one of the two or three names it gives. Your competitor is."** The proof of that claim is the **free AI-visibility audit** — we actually run their category through ChatGPT/Gemini/Google AI and show them the answer (and who got named instead).

**Offer ladder in outreach:** lead with the audit (or the visibility gap it exposes) → scoping call → first build (the AI Visibility Engine, or Website). Expand up the four-package ladder **AI Visibility Engine → Website → Autopilot → AI Implementation**, with the Capture add-on when AI is already sending visitors (updated 2026-11-04). Prices are public per package, each on its own `/pricing/{id}` page (brand decision 2026-09-25): Engine $1,500 setup + $300/mo at entry; quote setup and monthly together, from the table in `services.md`, and link the matching package page rather than the overview when one package fits. The old "never quote a fixed price / custom quote / USD 1,500–7,500 band" guidance is retired. Never open with AI Consulting & Implementation (trust-gated). Full service/plan detail in `services.md`.

## Month-one focus: TWO lead verticals (US) — set by the 42-industry sweep (2026-07-13)
Outbound dies on spread. Run tight. Month one:
1. **Accounting & Boutique Consulting** *(best-fit lead — the sharpened "Professional Services")* — 40% of business owners under 45 research pro services via AI; 67% of consulting buyers shortlist via AI while 74% of firms are invisible for their own specialty; NO entrenched accounting-GEO incumbent. Managing/founding partner decides; best LinkedIn+email reach. **Law and RIAs are explicitly bench (inbound only)** — law is the most saturated GEO vertical alive; RIAs carry SEC-review friction.
2. **Real Estate** *(flagship case-study target)* — 67% of buyers research with AI before contacting an agent (was 17% eighteen months ago); 91% of agents invisible. Most reachable population; land the first public case study here.

**Fast-follow rotation (one activated per quarter, in this order — full rationale in `icp.md`; re-ordered 2026-07-13 on inbox conditions + proof-adjacency):** ① Manufacturing/job shops (68% of procurement engineers used AI last vendor search; widest whitespace, cleanest inboxes, adjacent GCC petrochemical proof — can start early if capacity allows, one won RFQ justifies the build) ② Healthcare practices (dental/med-spa — patient AI use doubled to 36% in 9 months; strongest visible case-study proof; audit-artifact emails mandatory, most-spammed inboxes) ③ Senior & home care (5x ChatGPT referral growth measured; $4–6k/mo client LTV) ④ Home & Field Services (87% invisible but the most saturated GEO pitch alive — differentiate on the audit) ⑤ E-commerce/DTC (Shopify: AI orders ~13x YoY).
**Channel-specific (not the email rotation):** B2B SaaS = LinkedIn/content/warm ONLY (2–4% reply inboxes); **EdTech = cold email VIABLE (7.8% replies — best of any vertical)**; Fintech = email + LinkedIn; hotels/hospitality groups opportunistic. See `verticals/saas-startups.md`.
**UAE in-person portfolio:** business setup (anchor), RE/CRE brokers, DMCs/travel, hotels, construction/fit-out, schools, med-spas — `verticals/dubai-inperson.md`.

The complete 42-industry decision matrix (keeps, benches, cuts, scores, evidence) is in `icp.md`.

## The free AI-visibility audit (the core acquisition asset)
This is the lead magnet and the reason the cold email works — it's a genuine, specific gift, not a "free consultation."
- **What it is:** we run the prospect's real category + city through ChatGPT, Gemini, and Google AI (e.g. "best real estate agent in [Austin]," "top accounting firm for startups in [Denver]"), capture what the AI says, note who it names, and show the prospect where they stand and why.
- **Why it converts:** it's provable, personalized, and slightly alarming — most prospects have never looked. It demonstrates the Engine methodology on their own name before they pay anything.
- **In the sequence:** the audit is the soft CTA ("want me to send you what ChatGPT says about [category] in [city]?") or the Loom deliverable. Lower friction than "book a call."
- **JD/async:** audit templating + Loom recording is batchable US-timezone work.

**Methodology discipline (added 2026-07-13 — AI answers are not stable rankings):** 2026 research found only ~41.6% cross-model agreement on the top-recommended brand ([arXiv 2606.23057](https://arxiv.org/abs/2606.23057)). So never sell "you rank #2 in ChatGPT," a single screenshot, one prompt run once, or a guaranteed citation. Sell **share of recommendation across a defined test set**. Paid baseline: 15–30 commercially real prompts × ChatGPT/Gemini/Perplexity/Google AI × multiple repetitions × 3–5 named competitors → mention share, citation share, fact accuracy, source quality, plus conversion/lead-response readiness. The free audit stays a readiness scan — label its checks as "signals associated with AI discoverability," not a definitive platform checklist, and never promise a precise "customers lost per week" number without the prospect's own demand + conversion inputs. Why the category is worth selling at all: an AI recommendation measurably lifts branded search +4.3pp and brand-site visits +2.4pp among previously unengaged users ([arXiv 2606.10907](https://arxiv.org/abs/2606.10907)) — that's the citable causal-lift stat.

## Cold-email mechanics (US, web-verified 2026)
**Deliverability is pass/fail.** Google/Yahoo bulk-sender rules reject mail from domains without correct **SPF, DKIM, and DMARC** (not spam-foldered — rejected). Before any campaign:
- Separate sending domains (not iyaralabs.com), each authenticated (SPF/DKIM/DMARC).
- Warm up: 5–10/day per mailbox, ramp 4–6 weeks. Steady-state 50–100 cold/day per mailbox.
- Keep spam complaints **< 0.3%**, bounces **< 2%**, target **95%+** inbox placement.
- **CAN-SPAM (applies to B2B too):** truthful headers/subject lines, a physical postal address in every send, a clear opt-out honored promptly. Bake the address + opt-out into the sequence footer template. ([FTC compliance guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business))

**Cadence:** 3 touches — day 0, day 3, day 6–7, same thread. The first email earns ~58% of replies; follow-ups the other 42%.

**Benchmarks (judge before scaling):** reply rate 3–5% average, 5–8% good, 15%+ excellent; meetings booked 1–3% of sends. Under 3% reply = fix targeting or copy before adding volume. (SaaS runs 2–4% even done well — another reason not to email that vertical.)

**Test discipline + kill rule (added 2026-07-13):**
- **Test cells of 100–150 carefully selected accounts per message variant.** Don't declare a vertical dead on 30 sends; don't send thousands before the message has produced real conversations.
- **Don't steer by open rates** (privacy proxies make them fiction). Compare lanes on: positive replies → qualified meetings → proposals → wins → **revenue per 100 target accounts**, plus days from first touch to payment.
- **Kill rule:** ~300 properly qualified accounts with zero serious proposals and only "interesting, not urgent" replies → pause the lane and activate the next rotation vertical (or a bench promotion). A vertical can be right in theory and wrong for our channel, proof, or timing.

**Copy structure (iyara-voice, short, conclusion-first, numbers over adjectives):**
- **Subject:** specific + a little curiosity, lowercase-casual ok. e.g. "what chatgpt says about [city] agents".
- **Line 1 — the visibility gap as their reality:** "When a buyer asks ChatGPT for a [category] in [city], it names two or three firms. I checked — you're not one of them."
- **Line 2 — what the Engine does, one sentence:** get named, cited, and recommended when AI answers those questions.
- **Line 3 — proof + speed + ownership:** a first working version in week one, live in about three weeks; you own the client-specific code, data, accounts and delivered assets.
- **CTA — one low-friction ask:** "want me to send what ChatGPT actually says about [category] in [city]?" (the audit) — softer than a call.
- **50–125 words. One link max. No images** (deliverability).

**List building (US):** clean, role-verified lists per vertical (managing partner/principal for pro services; brokerage owner/team lead for RE). Verify emails to protect bounce rate. Personalize line 1 with something real — their category+city AI result, a review count, their site. Generic = ignored. Origami mechanics + credit economics in `origami-runs-log.md`.

## Channel by vertical (don't force one motion on all)
- **Cold email (US):** Accounting & Boutique Consulting, Real Estate → month one. Manufacturing → first fast-follow; then healthcare, senior care, home services, e-commerce per the rotation.
- **Agency white-label (channel, not a vertical):** once 2–3 direct case studies + the documented audit methodology exist, offer selected web/SEO/performance agencies "you keep the client, we deliver audit + fulfilment + reporting under your brand." One agency = many end clients. Do NOT open this lane before the direct playbook has proof — agency owners interrogate method, margins, and what stops them doing it in-house.
- **LinkedIn + founder content:** B2B SaaS/startups (primary), plus warms every email ICP. **The engine is a recurring UAE AI-visibility index — original measurement, not build-in-public or POV** (rebuilt 2026-08-11: data beats advice ~2.5x on the same account, and no UAE competitor publishes a single original number). See `content.md` for channel mechanics.
- **In-person / relationship:** all UAE. Also US conference/community for SaaS where it fits. **The physical room beats the post locally** — content supports the room, it doesn't replace it.
- **Video (LinkedIn/IG/TikTok):** full 12-week calendar, credential rules, verified stat bank and legal position in `heygen-content-calendar.md`. Note the avatar decision recorded there: HeyGen avatar as default presenter, **disclosed per post** via each platform's AI toggle (bio-level disclosure fails both FTC and EU AI Act Art. 50). Adarsh is **exempt** from the UAE Advertiser Permit when promoting his own company from his personal account — that exemption ends at client promotion.

## Sequencing the funnel
Cold email (or audit offer) → the free AI-visibility audit + Loom → 15-min scoping call → first build (AI Visibility Engine or Website: a working version in week one, live in about three weeks) proves it → add Capture or expand to Autopilot → retainer (the monthly "re-check and tune" makes the Engine inherently recurring). LinkedIn runs in parallel so cold touches land softer.

## The referral engine (turn on after the first delivery)
The cheapest channel is warm referral via **Iyara Rewards** (`rewards.md`): a delivered client earns 10–25% back for an intro; the referred client arrives warm with 10% off. Once the first case study ships (target: Professional Services or Real Estate), every happy client becomes a referral source, framed through Rewards, not as a favor. Don't surface Rewards math in cold first-touch; it's a post-sale layer.

## Sources (2026)
- Cold-email benchmarks/deliverability: [Instantly 2026](https://instantly.ai/cold-email-benchmark-report-2026), [Martal B2B stats](https://martal.ca/b2b-cold-email-statistics-lb/), [Puzzle Inbox benchmarks by segment](https://puzzleinbox.com/blog/cold-email-reply-rate-benchmarks-2026-by-segment).
- GEO pricing / retainer scope: [WebFX GEO cost 2026](https://www.webfx.com/blog/ai/generative-engine-optimization-cost/), [RevvGrowth GEO pricing](https://www.revvgrowth.com/geo/geo-agency-pricing).
- Vertical AI-search adoption: cited inline in each `verticals/` file.
