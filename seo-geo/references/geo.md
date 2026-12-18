# GEO — generative engine / AI-answer optimization (P9)

The phase with the most money and the least evidence in it. Every number here is sourced in
`evidence.md` §3-4. If you say something in this phase that is not in that file, you are
making it up.

---

## 1. Split the surfaces. Never blur them.

### Google AI Overviews and AI Mode — this is just SEO
Google's eligibility statement, verbatim:

> "To be eligible to be shown as a supporting link in AI Overviews or AI Mode, a page must be
> **indexed and eligible to be shown in Google Search with a snippet**, fulfilling the Search
> technical requirements."

And:

> Former wording (removed by 2026-12-02): "There are no additional requirements to appear in AI
> Overviews or AI Mode, nor other special optimizations necessary." Current rule: "In addition to
> the technical requirements for Search, a site must be included in Search generative AI features
> in Search Console" (https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

And, still current:

> "You don't need to create new machine readable files, AI text files, or markup… There's also
> **no special schema.org structured data** that you need to add."

**Consequence:** for Google's AI surfaces, GEO = P2 (indexable) + P6 (extractable, credible)
+ snippet eligibility + the site included in the Search Console generative AI setting. There is no separate lever, and selling one is selling nothing.

The only Google-specific controls:
- `noindex` → removed entirely.
- `nosnippet` → removes AI eligibility **and your normal result snippet**. Rarely worth it.
- `max-snippet:N` → limits both.
- `data-nosnippet` → element-level. The scalpel, and the only sane one.
- **Search Console → Settings → "Search generative AI"**: a real opt-out (DOCUMENTED, Google
  Search Central blog, June 2026). Announced 2026-06-03, enforced from 2026-06-17, available to
  all sites worldwide 2026-08-31. Some properties may still lack access; low-impression sites may
  see no report. Covers AI Overviews, AI Mode and Discover gen-AI features. set per Search Console property; removes the site from Search and Discover gen-AI features (exact scope wording unconfirmed; https://developers.google.com/search/docs/fundamentals/gen-ai-controls, https://developers.google.com/search/blog/2026/12/search-generative-ai-insights).
  Google: "Sites that opt out will not receive traffic or impressions from our generative AI
  features," and it "will not be used as a ranking signal for search results outside of these
  generative AI Search features." It does NOT control training (Google-Extended does). The Gemini
  app is not covered.
- Gemini 3 became the default model for AI Overviews globally on 2026-01-27 (9to5google, 2026-01-27,
  secondary). Treat citation numbers measured before that date as non-comparable with later ones.

**There is no AI-only snippet directive.** Anyone telling a client they can appear in blue
links but not AI Overviews, other than via that opt-out, is wrong.

### ChatGPT / Perplexity / Claude / Copilot — this is genuinely separate
Different crawlers, different indexes, different (undisclosed) selection logic. This is where
GEO-specific work is real, and it is mostly the crawler audit in §2.

How each sources answers, as documented:
- **ChatGPT search**: "leverages third-party search providers, as well as content provided
  directly by our partners." Named: **Bing** and **Shopify**. The blend ratio is not disclosed.
- **Perplexity**: `PerplexityBot` builds the index, `Perplexity-User` fetches live. Selection
  logic undisclosed.
- **Claude**: Anthropic documents the mechanism but **never names the index**. Site-side the
  tokens are `Claude-SearchBot` and `Claude-User`.
- **Copilot**: Microsoft does **not** document source selection. "Copilot retrieves from the
  Bing index, so bingbot crawlability is the gate" is a well-supported **INFERENCE**, not a
  quote.

**No LLM vendor publishes citation-selection criteria.** Every "how to get cited by ChatGPT"
claim in the industry is inference from observed outputs. Say that out loud in the deliverable.

---

## 2. The crawler audit — the highest-certainty deliverable in this phase

Purpose decides impact (three-purpose model: **training / index / user-fetch**). Blocking a
**training** crawler costs zero citations; blocking an **index** crawler removes you from that platform;
blocking a **user-fetch** crawler stops live fetches, not citation. Facts below are DOCUMENTED by the vendor unless tagged 2nd-hand.

| Token | Vendor | Purpose | robots.txt handling | Blocking costs |
|---|---|---|---|---|
| **GPTBot** | OpenAI | training (UA GPTBot/1.4) | honoured | no citations |
| **OAI-SearchBot** | OpenAI | index (UA OAI-SearchBot/1.4) | honoured | ChatGPT citation eligibility |
| **ChatGPT-User** | OpenAI | user-fetch | OpenAI: robots.txt "may not apply" | live fetches |
| **OAI-AdsBot** | OpenAI | checks ChatGPT ad landing pages; not training | see vendor docs | ad approval; advertisers should allow |
| **ClaudeBot** | Anthropic | training | honoured, Crawl-delay supported (non-standard) | no citations |
| **Claude-SearchBot** | Anthropic | index | honoured | Claude search citations |
| **Claude-User** | Anthropic | user-fetch | honoured | live fetches |
| **PerplexityBot** | Perplexity | index; "not used to crawl content for AI foundation models" | honoured | Perplexity citations |
| **Perplexity-User** | Perplexity | user-fetch | "generally ignores" robots.txt | advisory only |
| **Googlebot** | Google | index; the only AI Overviews / AI Mode gate | honoured | all Google Search incl. AI |
| **Google-Extended** | Google | control token: "limits how your content is used to train and ground certain commercially available generative AI products and services"; "not used as a ranking signal in Search and doesn't affect a site's inclusion in Search" | honoured | no Search or AIO impact |
| **Google-Agent** | Google | user-triggered agent fetch (~2026-03-20) | **generally ignores robots.txt** | enforce via WAF / auth |
| **Bingbot** | Microsoft | index; Copilot's substrate (INFERRED) | honoured | Bing and Copilot |
| **Applebot** | Apple | index | honoured | Apple search |
| **Applebot-Extended** | Apple | control token only (no crawler); generative-training opt-out | honoured | search unaffected |
| **CCBot** | Common Crawl | training corpus | honoured | no citations |
| **Meta-ExternalAgent** | Meta | training | honoured | no citations |
| **Meta-ExternalFetcher** | Meta | user-fetch; may bypass robots (2nd-hand) | uncertain | advisory only |
| **Amazonbot** | Amazon | training / product improvement (Amazon: may train AI models) | honoured | no citations; Amzn-SearchBot is the index bot |
| **Amzn-SearchBot** | Amazon | index | conflicting sources on robots handling | verify in logs |
| **Amzn-User** | Amazon | user-fetch | conflicting sources on robots handling | verify in logs |
| **Bytespider** | ByteDance | training | no first-party doc; reported to ignore | advisory only |
| **DuckAssistBot** | DuckDuckGo | user-fetch | honoured | DuckAssist answers |
| **MistralAI-User** | Mistral | user-fetch | per Mistral docs | Le Chat live fetches |

Vendor identity checks (verify by IP, never by UA alone):
- **OpenAI**: IP JSONs openai.com/searchbot.json, gptbot.json, chatgpt-user.json, adsbot.json; robots.txt
  changes take about 24h to propagate. Sites that opt out of OAI-SearchBot may still appear as plain
  navigational links. **ChatGPT Atlas** has no dedicated token or signed identity (2nd-hand); "Atlas
  uses OAI-SearchBot" is unverified.
- **Anthropic**: IP list at claude.com/crawling/bots.json. IP blocking can block the robots.txt read
  itself, so allow the ranges and use robots.txt instead. Ignore any older "no IPs published" claim.
- **Perplexity**: perplexity.com/perplexitybot.json and perplexity-user.json (changes up to 24h). Verify
  by IP, not UA (the Cloudflare undeclared-crawling dispute is 2nd-hand).
- **Google** (technical.md `## Google crawler tokens (2026-10)` holds the detail): Google-Agent IPs in
  user-triggered-agents.json, Web Bot Auth identity agent.bot.goog. Also special-case or product fetchers:
  Gemini Notebook (renamed from Google-NotebookLM; old name honoured to Aug 2026), Google Pinpoint,
  Google Read Aloud (google-speakr deprecated), and Google-Safety and APIs-Google, which ignore robots.txt.
  Sources: Google common-crawlers 2026-10-15, user-triggered-fetchers 2026-08-19, special-case 2026-09-17.

Facts that change the recommendation:
- **`OAI-SearchBot` is the token that decides ChatGPT citation eligibility.** It is the one most
  robots.txt files miss, because everyone blocked "GPTBot" and thought they were done.
- **Blocking `Google-Extended` does NOT affect AI Overviews or AI Mode.** This is the most damaging
  error in circulation; correct it explicitly whenever you find it.
- **`anthropic-ai` and `Claude-Web` are deprecated.** Never write them into a robots.txt you author.
- A disallow on **Perplexity-User, Google-Agent, Meta-ExternalFetcher or Bytespider** is **advisory,
  not effective**; enforce through WAF/IP lists or authentication.
- Perplexity's own guidance: "To ensure your site appears in search results, we recommend
  allowing PerplexityBot."

### The recommendation you actually make
Allow every **index** and **retrieval** agent unless the client has a stated commercial reason
not to. Training agents are the client's call, and blocking them costs no visibility — say that
plainly rather than framing it as a tradeoff.

Also check: **firewall/WAF/CDN rules and IP blocks**, not just robots.txt. Cloudflare bot
management blocks AI crawlers by default on some plans, silently, and robots.txt looks fine.
A 403 to `OAI-SearchBot` is invisible in every robots.txt audit ever written.

The auditor's `GEO.BOTS.*` findings do the robots.txt half. The WAF half needs a real fetch
with the relevant user-agent.

### robots.txt example

```
# Index agents: allow unless there is a commercial reason not to (blocking removes you from answers).
User-agent: OAI-SearchBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
User-agent: Bingbot
User-agent: Applebot
User-agent: Amzn-SearchBot
Allow: /

# advisory: robots.txt may not bind user-fetch agents. Perplexity-User generally ignores it and
# Google-Agent generally ignores it; Claude-User honours it. Enforce via WAF/IP lists or auth.
User-agent: ChatGPT-User
User-agent: Claude-User
User-agent: Perplexity-User
User-agent: DuckAssistBot
User-agent: MistralAI-User
Allow: /

# Training and control tokens: blocking these costs NO citations. Client's call.
# User-agent: GPTBot
# User-agent: ClaudeBot
# User-agent: Google-Extended
# User-agent: Applebot-Extended
# User-agent: Meta-ExternalAgent
# User-agent: CCBot
# User-agent: Bytespider
# Disallow: /

Sitemap: https://example.com/sitemap.xml
```

Googlebot is deliberately absent: it governs Search, AI Overviews and AI Mode. Only one group applies
to a crawler (RFC 9309), so a bot with its own group ignores `*` entirely.

---

## 3. Content levers, ranked by evidence strength

From the systematic survey (arXiv:2607.14035, N=45 studies, Nov 2023-Jul 2026):

| Strength | Lever |
|---|---|
| **Strong** | Query-document relevance; position in the retrieved context |
| **Moderate-strong** | Extractable evidence: figures, definitions, comparisons |
| **Moderate** | Recency, prices, dates; document structure |
| **Weak-moderate** | Fluency, simplification |
| **Weak and unstable** | Authoritative tone |
| **Null or negative** | Keyword stuffing |
| **Poor generalisation** | Fixed heuristic recipes |

### What to actually do, in order

**1. Be retrievable at all.** Indexed, crawlable by the right agents, server-rendered.
Everything else is downstream of this. This is P2, not P9.

**2. Build extractable units.** The highest-value structural pattern:

> A claim H2/H3 (FAQ entries: the buyer's question) with a **direct, self-contained answer
> immediately underneath** (on marketing pages, its first sentence), before any context or caveats.
> Articles and docs may phrase headings as questions.

The structure is MEASURED (extractable evidence rates moderate-strong in the survey). The
length is not: **40-60 words is an INFERRED house convention** for "one short paragraph, no
preamble". No study establishes an optimal passage length, and evidence.md's kill-list rejects
word-count targets outright. Use the number to draft, never to score or to sell.

Answer engines retrieve **passages**, not pages. A self-contained passage that answers the
question without needing the surrounding page is what gets lifted. The auditor flags long pages
with no question-shaped headings (`GEO.STRUCTURE.NO_QUESTION_HEADINGS`); on marketing pages, read that as
no heading whose first sentence answers the question.

Also extractable: comparison tables with explicit values, definition blocks, explicit prices,
numbered steps, and named figures with units.

**3. Add quotations and cited statistics.** This is the top-measured method and it also happens
to be good writing. Princeton GEO Table 1, baseline 19.3:

| Method | PAWC | rel. | SI | rel. |
|---|---|---|---|---|
| **Quotation Addition** | 27.2 | **+41.0%** | 24.7 | **+28.0%** |
| Statistics Addition | 25.2 | +30.6% | 23.7 | +22.8% |
| Fluency Optimization | 24.7 | +28.0% | 21.9 | +13.5% |
| Cite Sources | 24.6 | +27.5% | 21.9 | +13.5% |
| Technical Terms | 22.7 | +17.6% | 21.4 | +10.9% |
| Easy-to-Understand | 22.0 | +14.0% | 20.5 | +6.2% |
| Authoritative | 21.3 | +10.4% | 22.9 | +18.7% |
| Unique Words | 20.5 | +6.2% | 20.4 | +5.7% |
| **Keyword Stuffing** | 17.7 | **−8.3%** | 20.2 | +4.7% |

Note what this table kills: "cite sources = +40%" (no, that is Quotation Addition),
"authoritative tone = +25%" (no, +10.4% and the survey rates it unstable), and keyword
stuffing as a GEO tactic.

**4. Real recency.** `datePublished` and `dateModified` in markup, visible on the page, matching
each other. **Never bump a date without changing the content** — that is a trust failure and it
is trivially detectable.

**5. Third-party presence.** Ahrefs, N=75,000 brands, Spearman, across ChatGPT / AI Mode /
AI Overviews:

- **YouTube mentions 0.737** — the strongest single correlate, above backlinks, DR, and content
  volume. Mention *frequency* out-predicts mention *reach* (0.737 vs 0.717).
- Branded web mentions 0.656-0.709 · branded anchors 0.511-0.628 · branded search volume
  0.352-0.466 · DR 0.266-0.326.
- Ahrefs' own caveat travels with the number: "**Correlation isn't causation.**"
- 2026-05-26 Ahrefs follow-up (MEASURED, correlation): YouTube ~0.737 Spearman; branded web mentions
  0.664 vs backlinks 0.218.

The practical read: unlinked brand mentions across YouTube, Reddit, review sites, and industry
publications correlate with AI visibility more strongly than classic link metrics. That is a
digital-PR brief, not an SEO ticket. See `authority.md`.

**6. llms.txt — last, and with no claim attached.** See §5.

---

## 4. What you must tell the client, unprompted

This section is not optional. It is what separates this skill from every vendor deck.

**The headline GEO numbers come from a synthetic testbed.** The Princeton paper's main engine
is **GPT-3.5 summarising the top 5 Google results**. One of five sources was rewritten; the
other four were untouched; visibility is normalised to sum to 1 across the five. **Every
reported gain is share redistribution inside a fixed context, not new discovery.** The famous
"+115%" is rank-5 gaining 115.1% while rank-1 lost 30.3%. Perplexity was a validation subset
only.

**Peer-reviewed work contradicts naive GEO.**
- **Kim et al. 2026 (SAGEO Arena)**: body-only GEO rewrites **reduced** top-20 retrieval
  presence ~9%, top-10 by 16%, and final citation by 6%. **Optimising for the generator can
  break the retriever.** This is the most important practical finding of the last two years.
- **Puerto et al. 2025 (C-SEO Bench)**: only **3 of 54** method×domain combinations showed
  significant gains; "none is positive in question answering." Gains erode under adoption.
- **Vishwakarma et al. 2026**: 252,000 trials, 6 LLMs, 18 factors — relevance and context
  position dominate; **formatting-only changes are weak.**
- The N=45 survey rates "GEO increases visibility by 40%" as **rejected as a general claim.**

**Measurement is genuinely noisy.**
- Daily source-level Jaccard similarity **0.34-0.42** across four engines (Schulte 2026).
- **57.8% of ChatGPT runs did not invoke web search at all.**
- AI Overviews: **18%** page overlap with organic Google vs 45% for organic itself;
  **9-28% of decisions flip** on repeated temperature-0 runs (Kirsten 2026).
- URL-level Jaccard **0.11-0.18** among organic Google, AI Overviews, and Gemini (Grossman 2026).
- arXiv:2609.22655 (Tannenbaum, 2026-09-19; MEASURED, 4 engines, 15 prompts, 589 citation observations):
  mean pairwise URL Jaccard **0.0079**; **84.9%** of engine pairs share zero cited URLs; **96.4%** of
  URLs appear in one engine only; **67.0%** mean URL-set turnover within one engine over one day.
  Engine overlap is near zero, so "we are cited" must always name the engine.
- arXiv:2609.15164 CITECHOICE (2026-09-14; MEASURED): structured rendering added +0.50 target
  citations per answer (95% CI +0.20 to +0.84) with no increase in total citations; "cited at all"
  moved +4.5 points with a CI that includes 0. Single-run decoding noise is about 45% of variance and
  15% of binary cite/no-cite decisions flip.

So: **track trends over weeks, never single runs.** Standard: at least **5 runs per prompt per
engine**, reported as "N of 5" with ranges (justification: single-run decoding noise is about 45% of
variance and 15% of binary cite/no-cite decisions flip, arXiv:2609.15164). A prompt that cited you Tuesday and not
Wednesday is noise, not a regression. And **never sell a vendor "AI visibility score"** — none
publishes a methodology or a ground truth.

**The denominator trap.** "Share of citations" computed only over responses that had citations
is selection bias. The correct decomposition:

`Pr(cited) = Pr(search fired) × Pr(in retrieved set | search) × Pr(cited | retrieved)`

Most vendor dashboards collapse all three into one number. If you report a share, report which
of the three you measured.

**Does ranking predict citation?** Two real numbers (plus the dated history), different methods, never blended:
- Ahrefs, 2026-03-02 (MEASURED; 863K SERPs / 4M URLs): **37.9%** of AIO-cited URLs rank top 10
  (**37.1%** blue links only), **31.2%** rank 11-100, **31.0%** rank beyond 100.
- Dated history only: Ahrefs 2025-07-21 (N=1.9M citations from 1M AIOs) found 76.1% top-10 and a
  median top-cited rank of 2. A parser change and the Gemini 3 default (2026-01-27) make it
  non-comparable with the 2026-03-02 figures, so never chart them as a trend.
- Ahrefs, **N=15,000 long-tail queries, six engines**: only **12%** of AI-cited URLs rank in
  Google's top 10 (Perplexity 28.6%, Copilot 8.6%, Gemini 8.2%, ChatGPT 8%).

The methods differ (AIO citations versus long-tail multi-engine). Quoting one as "the" number is the
fabrication risk. Both support the same conclusion: **classic ranking is a partial predictor of
citation, and it is stronger on Google's own AI surfaces than elsewhere.**

**AI Overview prevalence is not knowable to one decimal.** Published figures range from 6.49%
to 60.32% depending on keyword set, geo, device, and detection method. The peer-reviewed
figure (Xu 2026) is **13.7% overall, 64.7% for question-phrased queries.** Quote a range with
its method, or do not quote it.

**Click impact — use Pew, it has the best method.** N=900+ consenting US adults,
browser-tracked, March 2025, 68,879 Google queries of which 12,593 triggered an AI summary:
users clicked a traditional result on **8%** of visits with an AI summary vs **15%** without;
clicked a link inside the summary on **1%**; ended the session on **26%** of AIO pages vs
**16%** without.

**Numbers that are unusable in client material**, and why:
- Platform citation-share percentages (Wikipedia 47.9%, Reddit 46.7%…) — those are
  share-of-*top-sources*, reaching us only through secondary reporting. Peec AI (N=30M sources)
  publishes a **ranked list with no percentages**; anyone quoting Peec percentages invented them.
- Per-format citation-share tables ("comparison articles 33%…") — **no credible large-N source
  exists.** Do not reproduce one.
- Conversion rates for AI traffic — vendors publish 3%, 5%, 7.1%, 10.5%, 14.2%, 15.9% for the
  same platforms with no shared definition of "conversion."
- Cloudflare crawl-to-refer ratios — the direction is solid (training crawlers return ~zero
  traffic), the specific ratios are overstated by Cloudflare's own admission. Directional only.

---

## 5. llms.txt

**Verdict: ship it as a courtesy artifact if the client wants one. Attach no claim. Put it last.**
Full evidence table and structure rules: `references/agent-readiness.md` `## llms.txt`.

- **DOCUMENTED: Google Search ignores llms.txt.** Google (AI optimization guide note, 2026-06-15):
  creating one "will neither harm nor help your site's visibility or rankings in Google Search, as
  Google Search ignores them".
- Lighthouse 13.3 added an experimental Agentic Browsing `llms-txt` audit. That is a tooling check,
  not a ranking or citation signal.
- Gary Illyes (July 2025) said Google does not plan to support it; John Mueller compared it to the
  keywords meta tag (secondary reports).
- **No vendor documents llms.txt as a citation input.** OpenAI, Anthropic, Perplexity and Microsoft
  docs describe robots.txt, user-agent tokens and IP ranges only. Measured uptake is tiny (SE Ranking,
  Nov 2025: 1 of the top 50 AI-cited domains; OtterlyAI: 0.1% of AI-bot requests).

It costs an hour and it is a reasonable human/agent-readable content map. That is the entire
honest pitch. "Add llms.txt to get cited" is `evidence.md` kill-list item 32.

---

## 6. Measuring GEO honestly

What you can actually measure:

| Measurable | How | Caveat |
|---|---|---|
| Crawler access | Server logs, robots.txt, WAF rules, real fetches by UA | The only fully deterministic GEO metric. Lead with it. |
| AI-surface impressions (Google) | GSC gen-AI report | Impressions, clicks and average CTR (clicks and CTR added 2026-12-01); no position. Already inside the Web search-type totals. UK clicks carry `googsrc=ai-uk`; keep query strings through redirects and analytics. |
| AI referral sessions | GA4 **AI Assistant** channel | Systematically undercounted — many assistants strip the referrer into Direct. Perplexity and Claude are not in Google's named set. Trend only, never a share of total. |
| Citation presence | Repeated prompt sampling, at least 5 runs per prompt per engine, reported as "N of 5" with ranges, tracked weekly | Jaccard 0.34-0.42 day to day; engines barely overlap (arXiv:2609.22655). Single runs are meaningless. |
| Brand mentions | Mention tracking across YouTube, Reddit, forums, publications | The lever with the strongest correlate (0.737) and the longest lead time. |

What you cannot measure and must not promise: AI Overview rank or position, per-platform citation share
with a defensible denominator, "AI visibility score," or attribution of a specific ChatGPT
answer to a specific content change.

---

## 7. The GEO deliverable

1. **Crawler access table** — every token, allowed/blocked, purpose, and the citation
   consequence. Deterministic, verifiable, and usually contains at least one real surprise.
2. **Extractability pass** — claim headings (FAQ entries: buyer questions) with direct answers, on the pages that
   map to real Know/Know Simple queries from P4.
3. **Evidence pass** — quotations and cited statistics added to those passages, all real, all
   sourced. This is the highest-measured lever and the easiest to get wrong.
4. **Recency and attribution** — real dates, named authors with credentials, in markup and
   visible.
5. **Third-party brief** — where the brand should be mentioned (YouTube first), handed to
   `authority.md` §digital PR.
6. **Measurement setup** — crawler-access monitoring, GSC gen-AI report, GA4 AI Assistant
   channel confirmed populating, and a weekly prompt-sampling sheet with at least 5 runs per prompt per engine ("N of 5").
7. **The caveats section**, written into the deliverable, from §4.

Steps 1-4 are things you do. Steps 5-7 are things you set up. Nothing in this list is a
promise about a citation, because nobody can make one.

---

## Per-platform documented facts

**No LLM vendor publishes citation-selection criteria.** What is documented per platform is the
crawler, the robots directives it obeys, and sometimes the index it draws on. Everything else is
INFERRED or unsaid. The old per-platform weights ("authority 40%", "freshness 3.2x", "Claude uses
Brave Search") are not sourceable to the vendor and are gone.

| Platform | Documented | Do not claim |
|---|---|---|
| Google AI Overviews / AI Mode | Indexed + snippet-eligible is the only gate; query fan-out; Googlebot only | Any AIO-specific tactic or schema |
| ChatGPT | Search uses "third-party search providers, as well as content provided directly by our partners"; OAI-SearchBot decides eligibility | Blend ratio, authority weights, freshness multipliers |
| Perplexity | PerplexityBot builds the index, Perplexity-User fetches live; answers carry source links | Authority-domain lists, time decay, FAQ-schema boost |
| Copilot | Bing respects robots.txt; Bing Webmaster Tools + IndexNow are the submission paths | How sources are selected. "Copilot uses the Bing index" is INFERRED |
| Claude | Search mechanism and tokens Claude-SearchBot / Claude-User | The search index. Never say Brave |
| Gemini | API grounding mechanism | Source selection |

- AI Overview and AI Mode impressions are already inside GSC Performance totals under the **Web**
  search type; the gen-AI report is an extra view (impressions, clicks, average CTR).
- AI Overview prevalence is not knowable to one decimal: published figures run 6.49% to 60.32% by
  keyword set, geo, device and detection method (MEASURED, third-party studies, 2026).
- **ChatGPT commerce** (2nd-hand): Instant Checkout wound down (The Information 2026-03-06,
  ~2026-03-20; OpenAI calls it a pivot to merchant checkout; multi-outlet, 2nd-hand); product-feed ads from about May 2026 (Search Engine Land, 2nd-hand); advertisers must
  allow **OAI-AdsBot** to validate landing pages. "Product feeds mandatory from September 2026" is
  unconfirmed; do not claim it.

## Per-page extractability check

Answer engines retrieve **passages**, not pages. Run this on pages mapped to real Know / Know Simple
queries.

| Check | Why |
|---|---|
| Direct answer in the first paragraph (drafting convention 40-60 words, INFERRED) | Passage retrieval takes the top of the section |
| Self-contained answer blocks | A lifted passage carries no surrounding context |
| Claim H2/H3 (FAQ entries: the buyer's question) matching real queries | From the query map, not imagination |
| Comparison tables for "X vs Y" with explicit values | Measurably extractable |
| Statistics and quotations with real sources | Top-measured lever and biggest fabrication risk |
| Named author with credentials, in copy and `Article.author` | Turns an anonymous claim into a sourced one |
| Real `datePublished` / `dateModified`, visible and in markup | Recency is a moderate documented factor |
| Not gated, not PDF-only, not JS-only | Unretrievable content cannot be cited |
| Index and user-fetch crawlers allowed (section 2) | The gate on everything above |

Structured data is for rich results and entity clarity, not AI citation; Google states no special
schema is needed. FAQPage's rich result was removed 2026-06-15; claiming an AI lift from it is
kill-list item 33.

## Common GEO mistakes

- Treating GEO for Google as a separate discipline. For Google's AI surfaces it is SEO.
- Blocking `Google-Extended` to "stay out of AI". It does nothing to AI Overviews.
- Allowing GPTBot and assuming ChatGPT can cite you. `OAI-SearchBot` is the index token.
- Auditing robots.txt and not the WAF. A silent 403 beats a perfect robots.txt.
- Quoting GEO lift percentages without the testbed caveat (share redistribution in a 5-source context).
- Reporting a single prompt run as a result. Use at least 5 runs per prompt per engine ("N of 5").
- Selling an "AI visibility score", llms.txt as a lever, or schema for AI citation.
- Fabricating statistics to hit the "add statistics" lever. Real numbers with real sources, or none.
- Writing for the model instead of the reader: generator-optimised rewrites lost retrieval in Kim et
  al. 2026 (MEASURED).

## Google AI optimization guide

Source: developers.google.com/search/docs/fundamentals/ai-optimization-guide, announced in the Search
Central blog 2026-05-15 and updated 2026-07-10 (DOCUMENTED unless tagged). Re-check the primary before
quoting a line verbatim.

- **Thesis**: optimizing for generative AI search is optimizing for the search experience, so it is
  still SEO. No separate GEO discipline exists for Google.
- **Mechanisms named**: retrieval-augmented generation (grounding) and query fan-out. Covering
  sub-questions in text-accessible passages widens surface area (INFERRED from the mechanism).
- **Eligibility**: indexed + snippet-eligible, with `nosnippet`, `data-nosnippet`, `max-snippet` and
  `noindex` as the controls, plus the site must be included in Search generative AI features via the
  Search Console setting (worldwide 2026-08-31). The old "AI features and your website" page was
  removed 2026-12-02 and redirects to https://developers.google.com/search/docs/fundamentals/ai-optimization-guide.
- **Myths the guide rejects**: creating llms.txt or other AI files; "chunking" content for AI;
  rewriting for AI phrasings; chasing inauthentic mentions; over-investing in structured data for AI.
- **Ecosystem carousel now in AI Mode** (EEA, 2026-12-03); aggregator/supplier features in AI Mode and AI Overviews (EEA; South Africa for hotels and flights, 2026-12-02/04) (https://developers.google.com/search/updates).
- **Planned `__usage_ai-training` user-agent signal** (early 2027) alongside Google-Extended; not live (https://developers.google.com/search/docs/fundamentals/gen-ai-controls).
- **Who / How / Why** test for content: who created it, how it was made, why it exists.
- **Companion**: a third-party SEO tools doc (2026-06-05) restates that tool scores are not Google
  signals (matches evidence.md section 1).
- **Merchant Center**: AI-generated product images need the IPTC `TrainedAlgorithmicMedia` metadata.
  UCP (Universal Commerce Protocol) exists for agentic checkout; audit it under local-ecommerce.

## Bing / Copilot: IndexNow and AI Performance report

- **AI Performance report** (Bing Webmaster Tools, public preview 2026-02-10, DOCUMENTED by
  Microsoft): Total Citations, Average Cited Pages, sampled grounding queries, page-level citations
  and trends. It covers Copilot, Bing AI summaries and partners. It gives **no rank, placement or
  clicks**.
- For topic-cluster grouping and opportunity queries, see measurement.md "Topics Portfolio (Beta)".
- Verify `Bingbot` access, verify the site in Bing Webmaster Tools, then use IndexNow. Together they
  are the documented path into the index Copilot is inferred (INFERRED) to use.
- **IndexNow method** (no script needed):
  1. Generate a key (8-128 hex characters) and host it as a text file at the site root,
     `https://example.com/<key>.txt`, containing only the key.
  2. After publishing, updating or deleting URLs, POST JSON to `https://api.indexnow.org/indexnow`
     with `host`, `key`, `keyLocation` and `urlList` (up to 10,000 URLs); 200 or 202 means accepted.
     One submission reaches all participating engines.
  3. Submit only URLs that really changed.
  Google does not use IndexNow (INFERRED); use sitemaps and Search Console for Google.
- Not documented by Microsoft, so do not quote: LinkedIn/GitHub ranking boosts and a "sub-2-second"
  threshold.
