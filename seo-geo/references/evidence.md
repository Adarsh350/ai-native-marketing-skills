# Evidence register

The source-of-truth for every factual claim this skill is allowed to make. If a
claim is not in here and you cannot produce a primary source for it on the spot,
**do not put it in a client deliverable.**

Three tiers, and the tier must travel with the claim:

| Tier | Meaning | How you may phrase it |
|---|---|---|
| **DOCUMENTED** | Stated by the platform that owns the behaviour (Google Search Central, OpenAI/Anthropic/Perplexity/Microsoft/Apple/Meta crawler docs, schema.org, an RFC). | "Google documents that…" / state it flatly. |
| **MEASURED** | A study with a stated N and method. Correlational unless it is a real experiment. | "One study of N found…, which is correlation, not causation." |
| **INFERRED** | Reasoning from documented mechanisms. No source states it. | "This is an inference from how X works, not documented." |

Anything that fits none of the three is **folklore**. There is a kill-list at the
bottom. Repeating an item from that list in front of a client is the single
worst failure mode of this skill, worse than missing a finding: it is confidently
wrong, and it is the exact thing that makes SEO agencies indistinguishable from
each other.

---

## 1. The rule that governs numbers

Never state a number you cannot attribute. In practice:

- **Keyword volumes are vendor estimates.** Google publishes no keyword volume for SEO and explicitly disclaims third-party tools: "Google doesn't evaluate or endorse third-party SEO tools, and these tools don't have access to Google's internal ranking data." Label every volume as an estimate.
- **DA / DR / Authority Score / Trust Flow / toxicity / "AI visibility score" are vendor inventions.** Google, on third-party authority scores: they "don't correspond to any of Google's own signals nor come from Google." Gary Illyes on Moz DA: "We don't use it, and it doesn't align with anything we have at Google." Never put one in a deliverable as if it were a Google signal.
- **A percentage with no N is not a finding.** If you cannot name the sample and the method, cut it.
- **Correlation studies get their caveat in the same sentence**, not in a footnote.

---

## 2. Google Search: DOCUMENTED

Source root: `developers.google.com/search/docs`.

### Pipeline and indexing
- The pipeline is **crawl → render → index**, each with its own queue. The old "two-wave indexing" model is retired; do not describe rendering as a second wave that happens "hours to weeks later."
- **Only 200-status pages are queued for rendering.**
- **Canonical tags cannot be set with JavaScript.** Neither can they be trusted from anywhere but `<head>`.
- Canonicalization signal strength, in Google's stated order: **redirect (strong) > rel=canonical (strong) > sitemap inclusion (weak)**. `rel=canonical` is a hint, not a directive.
- Google follows up to **10 redirect hops** for a page; **5** for robots.txt.
- **429 is treated like a 5xx** (back off), not like a 4xx (drop).
- Google does **not** use robots.txt `Noindex:` — it is unsupported. `Crawl-delay` is also ignored by Google.
- Do **not** use robots.txt or the Removals tool for canonicalization. Google says so explicitly. Removals are temporary (~6 months).
- **Ranking is page-level with some site-wide signals.** "Having some good site-wide signals does not mean that all content from a site will always rank highly." There is no documented site-wide authority score.
- **Passage ranking**, **deduplication**, and a **site-diversity system** all exist and are documented in the ranking systems guide. Deduplication is the real mechanism that punishes near-duplicate cluster pages; site diversity is why a 40-page cluster cannot occupy one SERP.
- **E-E-A-T is not a direct ranking factor.** Google's own answer to whether it is: "No, it's not." It describes what raters assess, not a computed score.
- Google's timeline language, quotable verbatim in proposals: "Some changes might take effect in a few hours, others could take several months… you likely want to wait a few weeks… not all changes you make to your website will result in noticeable impact in search results."
- "**No one can guarantee a #1 ranking on Google.**" Also: "You should never have to link to an SEO."
- The frequently-quoted "**4 months to a year**" figure is **NOT in Google's current docs.** Do not attribute it to Google.

### Spam policies (the enforceable list)
- Google's spam policies (page updated 2026-08-28) define spam as including "attempting to manipulate generative AI responses in Google Search" (source: https://developers.google.com/search/docs/essentials/spam-policies, 2026-08-28).
- **Scaled content abuse**: "many pages are generated for the primary purpose of manipulating search rankings and not helping users." The test is **primary purpose and per-page value** — explicitly **not** templating, page count, or whether AI wrote it. "Producing content at scale is abusive if done for the purpose of manipulating search rankings… whether automation or humans are involved."
- **Link spam**: "creating links to or from a site primarily for the purpose of manipulating search rankings." The escape hatch is verbatim: "It's not a violation of our policies to have such links as long as they are qualified with a `rel="nofollow"` or `rel="sponsored"` attribute." Paid placement is not the violation; **unqualified** paid placement is.
- Enumerated link violations include: buying/selling links, exchanging anything of value for links, excessive reciprocal linking, **large-scale guest posting with keyword-rich anchors**, automated link creation, **requiring a link in a ToS or contract**, advertorials passing credit, low-quality directories, **widget links**, **site-wide footer/template links**, forum-signature links.
- Enforcement for bought links is usually **nullification**, not a penalty. SpamBrain aims to "nullify these unnatural links at scale." The honest client framing is "you will have paid for nothing," not "you will be penalised."
- **Site reputation abuse** (parasite SEO): third-party content published on a host "mainly because of that host's already-established ranking signals." Effective **2024-05-05**; a 2024-11-19 update said first-party oversight was no defence; the 2026-08-28 policy makes the host's "sufficient input, editorial oversight, or contribution" one holistic factor, not a safe harbour. `noindex` does **not** clear the manual action — you must reply to it. Moving the content to a subdomain/subdirectory of the same site does not fix it. After moving it elsewhere: do not redirect, and use `rel="nofollow"` if you link to it.
- Separately and **non-punitively**, Google measures starkly-different site sections independently: "This doesn't mean that these sub-sections have somehow been demoted." Traffic can fall with no penalty and no manual action. Distinguish this from a violation before filing anything.
- **Manual actions** are the only place a real penalty appears. Check that report before any disavow.

### Disavow
Both conditions required: a considerable number of spammy links **and** they have caused or will likely cause a manual action. "In most cases, Google can assess which links to trust without additional guidance, so most sites will not need to use this tool." Misuse "can potentially harm your site's performance." Not supported for Domain properties. A new upload replaces the old list.

### Intent taxonomy — use Google's, not the marketing one
The four-way "informational / navigational / commercial / transactional" model is **agency folklore**. The Search Quality Rater Guidelines (11 September 2025 edition, §12.7) use:

**Know** (some of which are **Know Simple**) · **Do** · **Website** · **Visit-in-person**

- **Know Simple** = "seek a very specific answer… would fit in 1-2 sentences or a short list." Explicitly **not** Know Simple: broad/in-depth, ambiguous, controversial, no-definitive-answer, different-users-want-different-sources, browse/explore, inspiration, and "queries where users are seeking personal opinions and perspectives from real people."
- §12.7.5: "Many queries have more than one likely user intent." §12.7.2: the Do/Know line "is sometimes blurry… Don't worry about strictly differentiating."
- QRG §4.6.5 (Scaled Content Abuse) and §4.6.6 ("MC Created with Little to No Effort, Little to No Originality, and Little to No Added Value") mean raters are now trained to spot exactly what programmatic SEO produces.

### Structured data
- **Required properties are per-type and several types have none.** `Article`, `NewsArticle`, `BlogPosting`, and `Organization` have **no required properties**. Do not tell a client `Organization` requires `name`.
- `Organization` has no required properties but "some properties influence visual elements like knowledge panels and logos." `sameAs` is the documented mechanism for associating social and review profiles with the entity.
- Nested nodes inherit from their parent — a `Review` inside a `Product` may omit `itemReviewed`.
- `AggregateRating` needs `ratingValue` plus **one of** `ratingCount` / `reviewCount`.
- Retired or removed rich results, with dates from Google's own update log (developers.google.com/search/updates): **FAQPage** (deprecation notice 2026-05-08; docs removed 2026-06-15; sources: search/updates + search-gallery, 2026-06-15), **HowTo** (docs removed 2023-09-14), **sitelinks searchbox / SearchAction** (docs removed 2024-11-29), and the batch that got deprecation banners 2025-06-12 and lost their docs 2025-09-09: **ClaimReview**, **EstimatedSalary**, **LearningVideo**, **SpecialAnnouncement**, **VehicleListing**, **Course Info**. **PracticeProblem** is the only January 2026 removal (notice 2025-11-05, docs removed 2026-01-06). There was no "January 2026 batch" — do not repeat that. Retired markup is still valid schema.org and still machine-readable — report it as INFO, never bill removal as a fix.
- Merchant listings: purchasable pages only (category and comparison pages excluded), a distinct URL per currency, and **the markup must be in the initial HTML**.

### hreflang
- Three valid methods: `<link>` in `<head>`, HTTP `Link` header, XML sitemap. Pick one.
- **Bidirectionality is required.** ISO 639-1 language + optional ISO 3166-1 alpha-2 region.
- Invalid: `EU`, `UN`, `UK` (the country code is `GB`), a region code with no language, and `es-419` (ignored).
- **No first-party hreflang validator exists.** The International Targeting report was removed around September 2022. Any hreflang verification is third-party or your own.

### Migrations
- "**301s lose 15% of link equity**" is folklore that Google explicitly denies.
- **Change of Address** forwards signals for **180 days**, is **domain- or subdomain-level only (not path moves)**, and is **not** for HTTP→HTTPS.
- Use 301 or 308. Keep chains to one hop and update internal links to the final URL.

### Core Web Vitals
- Thresholds at **p75**: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 (Google's 'good' threshold; website builds target ≤0.05, MN §7 / TF §9.7).
- **INP became a Core Web Vital on 2024-03-12; FID was retired entirely on 2024-09-09.** Two separate events — do not collapse them into "September 2024". Anything still discussing FID is out of date.
- Field data (CrUX, which is what Search uses and what GSC reports) is a **28-day window**, released to BigQuery the **second Tuesday of the following month**. A fix shipped this week cannot show in this month's field data. Lab tools are for iteration; CrUX is for reporting.
- CrUX is **origin-level or URL-level only** — there are no arbitrary page groups, and URL-level records exist only for sufficiently-trafficked URLs.
- CrUX API quota: **150 queries/minute** per Cloud project, free, not purchasable higher.

---

## 3. AI surfaces: DOCUMENTED

This section is the one that most SEO material gets wrong. Read it before writing anything GEO-flavoured.

### Google's AI Overviews and AI Mode
- Eligibility, verbatim: "To be eligible to be shown as a supporting link in AI Overviews or AI Mode, a page must be **indexed and eligible to be shown in Google Search with a snippet**, fulfilling the Search technical requirements."
- Former wording (gone from the guide by 2026-12-02; Google logged no dated changelog entry for the eligibility change): "There are no additional requirements to appear in AI Overviews or AI Mode, nor other special optimizations necessary." Current rule: "In addition to the technical requirements for Search, a site must be included in Search generative AI features in Search Console" (AI optimization guide: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide, plus the gen-AI controls page).
- And: "You don't need to create new machine readable files, AI text files, or markup to appear in these features… There's also **no special schema.org structured data** that you need to add."
- **Consequence: GEO for Google is just SEO.** The genuinely separate surface is ChatGPT / Perplexity / Claude / Copilot, which use different crawlers and different indexes. Draw that line precisely and never blur it to sell more work.
- **Googlebot is the only gate.** Blocking Googlebot or using `noindex` removes you. **Blocking `Google-Extended` does NOT** — Google: it "limits how your content is used to train and ground certain commercially available generative AI products and services" and its status "is not used as a ranking signal in Search and doesn't affect a site's inclusion in Search" (gen-AI controls page, https://developers.google.com/search/docs/fundamentals/gen-ai-controls).
- The snippet levers are Search-wide: `nosnippet`, `data-nosnippet`, `max-snippet`, `noindex`. Applying `nosnippet` removes AI eligibility **and** your ordinary result snippet. `data-nosnippet` is the element-level scalpel. There is **no AI-only snippet directive**.
- **Query fan-out is documented**: AI Overviews and AI Mode "may use a 'query fan-out' technique — issuing multiple related searches across subtopics and data sources." The honest actionable read is that sub-question coverage and text-accessible passages increase surface area.
- **Search Console generative-AI opt-out + AI reports** (DOCUMENTED, Search Central blog): announced 2026-06-03, enforced from 2026-06-17, all sites worldwide 2026-08-31. Some properties may still lack access; low-impression sites may see no report. Covers AI Overviews, AI Mode and Discover gen-AI features. set per Search Console property; removes the site from Search and Discover gen-AI features (exact scope wording unconfirmed; https://developers.google.com/search/docs/fundamentals/gen-ai-controls, https://developers.google.com/search/blog/2026/12/search-generative-ai-insights). Does NOT control training (`Google-Extended` does). The Gemini app is not covered. Google: "Sites that opt out will not receive traffic or impressions from our generative AI features" and the control "will not be used as a ranking signal for search results outside of these generative AI Search features."
- AI Overview and AI Mode impressions are **already inside** your aggregate Performance report totals, under the **Web** search type. The June 2026 gen-AI report is an additional **view**, not new inventory. Since 2026-12-01 it shows **clicks and average CTR as well as impressions** (Search Central updates page); still no position. The Insights report also has a "Generative AI features" query-groups card (top / trending up / trending down groups, impression-share buckets, groups need >100 impressions, no individual queries). Platform properties (YouTube, Instagram, TikTok, X) can be added and get gen-AI reports. Property groups are created only with 2 or more related verified properties, at least one a platform property; rollout is gradual; the Insights gen-AI card shows only for "a global subset of properties".
- **UK click tagging**: UK clicks from AI Overviews, AI Mode and Discover gen-AI features carry the query parameter `googsrc=ai-uk`. Redirects and analytics must preserve query strings.
- Google's claim that AI Overview clicks are "higher quality" is asserted **with no data attached**. Do not repeat it as a finding.

### llms.txt — do not sell it
- **DOCUMENTED: Google Search ignores llms.txt** (Google, 2026-06-15: it "won't harm nor help" visibility). The AI optimization guide also lists creating AI-specific files as unnecessary.
- Gary Illyes (July 2025): Google does not support llms.txt and is not planning to. John Mueller, asked whether Google hosting such files was an endorsement: "to be direct, no." He compared it to the keywords meta tag.
- Lighthouse 13.3 has an experimental **Agentic Browsing** llms.txt audit. That is a tooling check, not a ranking or citation signal.
- **No vendor documents llms.txt as a citation input.** OpenAI, Anthropic, Perplexity and Microsoft describe robots.txt, user-agent tokens and IP ranges. Adoption evidence lives in `agent-readiness.md` `## llms.txt`.
- **Verdict:** cheap and harmless. Ship it only as a human/agent-readable content map, and only after robots correctness, render-without-JS, and schema. **Never attach a lift claim to it. Never bill it as a ranking or citation lever.**

### Crawler tokens that decide citation
Purpose matters more than the name. Blocking a *training* crawler costs you no citations; blocking an *index* crawler removes you from that platform; blocking a *retrieval* (user-fetch) crawler stops live fetches but is not a citation lever.

| Vendor | Index (blocking costs citations) / retrieval (live fetch only) | Training only (blocking is free) |
|---|---|---|
| OpenAI | **OAI-SearchBot/1.4** (index), **ChatGPT-User** (retrieval); **OAI-AdsBot** checks ChatGPT ad landing pages (not training; advertisers should allow) | GPTBot/1.4 |
| Anthropic | **Claude-SearchBot** (index), **Claude-User** (retrieval) | ClaudeBot |
| Perplexity | **PerplexityBot** (index), **Perplexity-User** (retrieval) | — |
| Google | **Googlebot** (index; the only AI Overviews/AI Mode gate); **Google-Agent** (user-triggered, generally ignores robots.txt, since ~2026-03-20) | Google-Extended |
| Microsoft | **bingbot** (index; Copilot's substrate) | — |
| Apple | **Applebot** (index) | Applebot-Extended |
| Meta | **meta-webindexer** (Meta AI search), **meta-externalfetcher** (retrieval) | meta-externalagent |
| Others | Amzn-SearchBot, MistralAI-User, DuckAssistBot | Amazonbot, Bytespider, CCBot |

- **Anthropic: `ClaudeBot` (training), `Claude-SearchBot` (search) and `Claude-User` (fetch) all honour robots.txt**; Crawl-delay is supported (non-standard). IP list at claude.com/crawling/bots.json; IP blocking can block robots.txt reads.
- **OpenAI IP JSONs** at openai.com/searchbot.json, gptbot.json, chatgpt-user.json, adsbot.json (about 24h propagation). Opted-out sites may still appear as navigational links. ChatGPT Atlas has no dedicated token or signed identity (2nd-hand); "Atlas uses OAI-SearchBot" is unverified.
- **`Google-Agent`** is user-triggered, generally ignores robots.txt and signs with Web Bot Auth (agent.bot.goog; IPs in user-triggered-agents.json). Other Google special cases (Google-Safety, APIs-Google) also ignore robots.txt. Sources: common-crawlers 2026-10-15, user-triggered-fetchers 2026-08-19, special-case 2026-09-17.
- **`anthropic-ai` and `Claude-Web` are deprecated tokens.** They are absent from current Anthropic docs. Do not put them in a robots.txt you write.
- **Perplexity states `Perplexity-User` "generally ignores robots.txt."** A disallow there is advisory. Report it; never promise it works. `PerplexityBot` surfaces pages in search and is "not used to crawl content for AI foundation models". IP JSONs at perplexity.com/perplexitybot.json and perplexity-user.json (up to 24h). Verify by IP, not UA (Cloudflare undeclared-crawling dispute, 2nd-hand).
- **User-fetch agents are advisory:** OpenAI says robots.txt may not apply to ChatGPT-User; Claude-User honours it; Google-Agent generally ignores it. Enforce via WAF/IP lists.
- **Bytespider has no first-party robots documentation** and is widely reported to ignore robots.txt. Same rule.
- Perplexity's own recommendation: "To ensure your site appears in search results, we recommend allowing PerplexityBot."

### How each engine sources answers
- **ChatGPT search**: "leverages third-party search providers, as well as content provided directly by our partners." Named: **Bing** and **Shopify**. The first-party/Bing blend ratio is **not disclosed**.
- **Perplexity**: two agents — `PerplexityBot` builds the index, `Perplexity-User` fetches live. Selection logic undisclosed.
- **Claude web search**: Anthropic documents the mechanism (model decides to search, results return, answer carries citations) but **never names the index**. Site-side, the tokens are `Claude-SearchBot` and `Claude-User`.
- **Copilot**: Microsoft does **not** document how Copilot selects sources. "Copilot retrieves from the Bing index, so bingbot crawlability is the gate" is a well-supported **INFERENCE**, not a quote. Bing does say it "respects all content owner preferences expressed through robots.txt."
- **Gemini API grounding**: mechanism documented; **source selection explicitly not documented.**

**No LLM vendor publishes citation-selection criteria.** Every "how to get cited by ChatGPT" claim is inference from observed outputs. Say so.

### Policy rows added 2026 (DOCUMENTED, Google Search Central)
- **Site reputation abuse, policy as of 2026-08-28**: the host's "sufficient input, editorial oversight, or contribution" is an explicit factor, weighed holistically (presentation vs host, quality, stated authorship, near-identical content elsewhere). Wire services, syndication, UGC, editorial columns, native ads and properly treated affiliate links are not violations. From 2026-08-30 the EEA treats a section as potentially "categorized as separate" and ranking on its own merits; outside the EEA a manual action hits only the violating section. Details in `authority.md`.
- **Incentivised or fake reviews in review snippets (2026-07-24)**: a manual action makes Google ignore the markup (stars lost).
- **Back-button hijacking**: policy 2026-04-13, enforcement 2026-06-15, with Search Console warnings. FAQ: ad-platform code is fine unless the page itself hijacks; the policy applies in Discover and to in-browser visits from social media; it does not apply to app / "open in app" navigation.
- **Google AI optimization guide (2026-05-15, updated 2026-07-10; absorbed the AI features page 2026-12-02)**: see `geo.md`.

---

## 4. GEO research: MEASURED, with the caveats that matter

### The Princeton GEO paper — what it actually says
Aggarwal et al., "GEO: Generative Engine Optimization," **KDD '24**, arXiv:2311.09735. Authors span IIT Delhi, Princeton, Georgia Tech, Allen AI — "the Princeton paper" is shorthand.

**The setup invalidates most marketing use of its numbers:**
- GEO-BENCH: 10,000 queries. The main "engine" is **GPT-3.5-turbo summarising the top 5 Google results** — a synthetic engine, not a production one. Perplexity was a **validation subset only**.
- **One source per query was rewritten; the other four were left alone.** Visibility is a normalised share summing to 1 across 5 sources, so baseline ≈ 19.3%. **Every reported gain is a zero-sum share transfer inside a fixed 5-document context — not new discovery.**

**Table 1, correct figures** (baseline 19.3 on both metrics; PAWC = Position-Adjusted Word Count, SI = Subjective Impression):

| Method | PAWC | rel. Δ | SI | rel. Δ |
|---|---|---|---|---|
| Quotation Addition | 27.2 | **+41.0%** | 24.7 | **+28.0%** |
| Statistics Addition | 25.2 | +30.6% | 23.7 | +22.8% |
| Fluency Optimization | 24.7 | +28.0% | 21.9 | +13.5% |
| Cite Sources | 24.6 | +27.5% | 21.9 | +13.5% |
| Technical Terms | 22.7 | +17.6% | 21.4 | +10.9% |
| Easy-to-Understand | 22.0 | +14.0% | 20.5 | +6.2% |
| Authoritative | 21.3 | +10.4% | 22.9 | +18.7% |
| Unique Words | 20.5 | +6.2% | 20.4 | +5.7% |
| Keyword Stuffing | 17.7 | **−8.3%** | 20.2 | +4.7% |

- The paper's own headline: "The best methods improve upon baseline by **41% and 28%**" — that is **Quotation Addition**, not Cite Sources.
- The "115% increase" is real but incomplete: **+115.1% for rank-5 sites and −30.3% for the rank-1 site.** Redistribution.
- Keyword stuffing: "little to no improvement"; −10% is the **Perplexity** PAWC figure. Note SI was mildly *positive*, so "actively hurts" overstates one of two metrics.

### Replications and contradictions — read these before selling GEO
Systematic survey: arXiv:2607.14035 (Martinez, 2026-07-15), **N = 45 studies**, Nov 2023–Jul 2026. Its verdict on the GEO paper: Princeton gains hold **within its testbed only**; topical relevance and position in context are the most reproducible factors. It rates "GEO increases visibility by 40%" as **rejected as a general claim**.

- **Kim et al. (2026), SAGEO Arena** — body-only GEO rewrites **reduced** top-20 retrieval presence ~9%, top-10 by 16%, and final citation by 6%. **Optimising for the generator can break the retriever.** This is the most important practical finding of the last two years and it contradicts naive GEO advice.
- **Puerto et al. (2025), C-SEO Bench** — only **3 of 54** method×domain combinations showed significant gains; "none is positive in question answering." **Gains erode under broad adoption.**
- **Vishwakarma et al. (2026)** — factorial, **252,000 trials, 6 LLMs, 18 factors**: **relevance and position in context are the primary determinants** of first citation. Explicit prices and recent dates have measurable effects. **Formatting-only changes are weak.**
- **Liu et al. (2023)** — only **51.5%** of generated sentences were fully supported by their cited sources.

**INFERRED, and the whole family must label it as such: the "40-60 word answer".** No study in
this register establishes an optimal passage length for extraction. It is a drafting convention
meaning "one short paragraph, answer first, no preamble", and it survives here only because the
*structure* it produces is what rates moderate-strong below. Word-count targets are item 11 on
the kill-list. Never score a page against it and never quote the number to a client.

**Evidence-strength ranking from the survey** — this is the priority order the skill uses:

| Strength | Factor |
|---|---|
| Strong | query–document relevance; position in context |
| Moderate–strong | extractable evidence (figures, definitions, comparisons) |
| Moderate | recency, prices, dates; document structure |
| Weak–moderate | fluency, simplification |
| **Weak and unstable** | **authoritative tone** |
| **Null or negative** | **keyword stuffing** |
| **Poor generalisation** | **fixed heuristic recipes** |

**Quotable bottom line:** no reviewed technique shows a stable, longitudinal, cross-platform causal effect on organic discoverability or downstream clicks and conversions.

### Measurement instability — why "AI visibility tracking" is mostly noise
- **Schulte et al. (2026)**: daily source-level Jaccard similarity **0.34–0.42** across four engines; **57.8% of ChatGPT runs did not invoke web search at all.**
- **Kirsten et al. (2026)**: **18%** page overlap for AI Overviews vs **45%** for organic Google; **9–28%** of decisions flip on repeated temperature-0 runs.
- **Grossman et al. (2026)**: URL-level Jaccard **0.11–0.18** among organic Google, AI Overviews, and Gemini.
- **Xu et al. (2026)**: AI Overview activation **13.7%** overall, **64.7%** for question-phrased queries.
- **Tannenbaum (arXiv:2609.22655, 2026)** (MEASURED): cross-engine Jaccard **0.0079**; **84.9%** of engine pairs share zero URLs; **96.4%** of URLs appear in one engine only; **67.0%** one-day source turnover. Engines are close to disjoint, so one engine's result says nothing about another's.
- **Tannenbaum, arXiv:2609.23162 (2026-09-19)** (MEASURED, observational single-author preprint; 34,960 unbranded GPT and Gemini prompt observations, Jun-Sep 2026, 75 Aiso projects): brand mention rate was 2.8% (GPT) / 3.8% (Gemini) with neither brand nor own domain in the live retrieval path, 49.0% / 58.4% with an own-domain citation but no branded fan-out, and 91.4% / 100% with own-domain exposure plus a branded fan-out. Read: own-domain retrieval/citation is a strong mention predictor, strongest when combined with a branded fan-out (91.4% / 100%), so indexing alone is not enough. Predictive, not causal (source: https://arxiv.org/abs/2609.23162, 2026-09-19).
- **CITECHOICE (arXiv:2609.15164, 2026)** (MEASURED): the treatment adds **+0.50 citations per answer** (CI +0.20 to +0.84), but "cited at all" rises only **+4.5 points** (CI includes 0). Single-run decoding noise is about 45% of variance and 15% of binary cite/no-cite decisions flip, so report **at least 5 runs per prompt per engine as "N of 5" with ranges**.
- **The denominator trap**: computing "share of citations" only over responses that had citations is selection bias. Correct decomposition: `Pr(cited) = Pr(search fired) × Pr(in retrieved set | search) × Pr(cited | retrieved)`. Most vendor GEO dashboards collapse all three.

### Does ranking predict citation? Two numbers, two methods, never blend them
- **Ahrefs, 2026-03-02** (MEASURED, N = 863K SERPs / 4M URLs): **37.9%** of AIO-cited URLs rank top 10 (**37.1%** blue links only), **31.2%** rank 11–100, **31.0%** beyond 100. A parser change and the Gemini 3 default in AI Overviews (2026-01-27) make the 2025-07-21 figure (**76.1%**, N=1.9M) non-comparable: dated history only, never a current number.
- **Ahrefs, July 2025** — N = **15,000 long-tail queries** across six engines: only **12%** of AI-cited URLs rank in Google's top 10 (Perplexity 28.6%, Copilot 8.6%, Gemini 8.2%, ChatGPT 8%).
- The gap is **head/AIO vs long-tail/multi-engine**. Both are real. Quoting one as "the" number is the fabrication risk.

### Brand-signal correlations — the one large-N actionable finding
Ahrefs, **N = 75,000 brands**, Spearman, 2025-12-12, across ChatGPT / AI Mode / AI Overviews:
**YouTube mentions 0.737** (strongest single signal, beating backlinks, DR, and content volume) · YouTube mention impressions 0.717 · branded web mentions 0.656–0.709 · branded anchors 0.511–0.628 · branded search volume 0.352–0.466 · DR 0.266–0.326.
Ahrefs' own caveat, which travels with the number: "**Correlation isn't causation.**" Note that YouTube mention *frequency* out-predicts mention *reach*. 2026-05-26 follow-up: YouTube ~0.737 Spearman; web mentions 0.664 vs backlinks 0.218 (correlation).

### AI Overview prevalence — quote a range with the method or not at all
Semrush (10M keywords, 2025): 6.49% Jan → 24.61% Jul → 15.69% Nov. BrightEdge ~48% (Feb 2026). Conductor 25.1% (window 2025-09-15..10-12; peak 47% Jan 2026). 60.3% (Apr 2026) is attributed to Xponent21, 2nd-hand (not Advanced Web Ranking). Peer-reviewed (Xu 2026): **13.7% overall, 64.7% question-phrased.** Different keyword sets, geos, devices, and detection methods. This number is **not knowable to one decimal**.

### Click impact — use Pew, it has the best method
**Pew Research Center**, published 2025-07-22, **N = 900+ consenting US adults, browser-tracked, March 2025, 68,879 Google queries of which 12,593 triggered an AI summary**: users clicked a traditional result on **8%** of visits with an AI summary vs **15%** without; clicked a link inside the summary on **1%**; ended the session on **26%** of AIO pages vs **16%** without. Wikipedia + YouTube + Reddit together = **15%** of links in summaries.

### Numbers that are NOT usable
- **Platform citation-share percentages** (Wikipedia 47.9%, Reddit 46.7%, etc.) are **share-of-top-sources**, not share of all citations, and reach us only through secondary reporting. Peec AI (N=30M sources) publishes a **ranked list with no percentages** — anyone quoting Peec percentages invented them.
- **Per-format citation-share tables** ("comparison articles 33%…") have **no credible large-N source.** Do not reproduce one.
- **Conversion rates for AI traffic**: vendors publish 3%, 5%, 7.1%, 10.5%, 14.2%, 15.9% for the same platforms with no shared definition of "conversion." **Unusable in client material.**
- **Cloudflare crawl-to-refer ratios**: the directional finding (training crawlers return ~zero traffic) is solid; the specific ratios are overstated by Cloudflare's own admission (native apps omit referrers) and the widely-circulated 2026 figures are secondary. Use directionally only.

---

## 5. Measurement: DOCUMENTED limits you must disclose

### GSC Performance
- **Anonymized queries**: "those that aren't issued by more than a few dozen users over a two-to-three month period." Always omitted from tables; included in chart totals **unless** you filter by query.
- **Filter arithmetic does not close.** Google's own worked example: 4 itemized queries = 450 clicks, chart total = 550. Any share-of-voice built on filters is wrong by the anonymized remainder.
- **Top-rows-only storage**: "Search Console stores top data rows and not all data rows." Separate from anonymization, and the bigger long-tail blind spot.
- Caps: **1,000 rows** in the UI; API default 1,000, `rowLimit` max 25,000, **50,000 rows/day/site/searchType** for query or URL dimensions. No cap for country/device/appearance.
- **Retention 16 months. Latency 2–3 days**, freshest rows preliminary. **Timezone is Pacific**, not client-local.
- **Average position** is "the average position of the topmost result from your site" — impression-weighted, best-result-per-query. Position 8.4 can mean "always 8th" or "half the time 3rd, half 14th," which have opposite prescriptions. **Report a distribution, never a single average.**
- **Aggregation splits**: queries/countries/devices/dates aggregate by property; pages/appearance by page. Clicks on duplicates are credited to the **canonical**.
- Export artefact: "any values shown as ~ or - will be zeros in the downloaded data" — silently corrupts averages.

### BigQuery bulk export
- **No backfill.** Set it up on day one of an engagement; that decision is worth more than the audit.
- Average position = `(SUM(sum_position)/SUM(impressions)) + 1.0` — `sum_position` is zero-based. Forgetting `+1.0` is the classic error.
- Filter `WHERE query != ''` to drop anonymized rows, which otherwise dominate query rankings. This makes your totals **lower** than the GSC chart.
- **Never alter the table schema** — "schema changes will cause the export to fail."
- `epoch_version` in `ExportLog` increments when history is restated. Join on it to detect backfills that would otherwise look like data changes.

### The num=100 change — the single most important reporting caveat
Google stopped honouring `&num=100` around **10–14 September 2025**. Google's only comment: "The use of this URL parameter is not something we formally support."

Study with a stated N: **Tyler Gargula, LOCOMOTIVE Agency, 2025-09-18, N = 319 GSC properties** — **87.7%** lost impressions, **77.6%** lost unique ranking terms, clicks broadly flat.

**Mechanism**: rank trackers scraping 100 results per request had been generating impressions at positions 11–100 for years. Those bot impressions vanished. Bots never clicked.

**Consequences, which go in every report crossing the date:**
- Any comparison spanning Sept 2025 is **broken** for impressions, CTR, and average position. **Clicks are the only safe metric across that boundary.**
- Pre-Sept-2025 average position was systematically *worse* than reality. A "position improvement" in Sept–Oct 2025 is an artefact, not a win.
- Deep-rank data (positions 11–100) after Sept 2025 is sparser and not comparable to before.

### GA4
- **Organic Search** includes "Google's AI Overviews and AI Mode" — and they are **not separable** in GA4, because the referrer is `google`. Never promise a client "AI Overview sessions" in GA4; use the GSC gen-AI impressions report for that surface.
- **AI Assistant is now a default channel**: medium exactly `ai-assistant`, or set automatically when the referrer matches Google's list. Google names **ChatGPT, Gemini, Deepseek, Copilot, Grok** and says it "excludes Google's AI Overviews and AI Mode." **Check it is populating before building a custom group.** Google has not published the full referrer list, and **Perplexity and Claude are not in the named set**.
- Three different channel dimensions exist; mixing them is the most common GA4 error. For SEO landing-page reporting use **Session default channel group**.
- Custom channel groups are **not retroactive**; put the AI rule **above** Referral or it never fires. BigQuery is the retroactive path.
- **Thresholding is automatic and cannot be disabled.** Documented mitigation: widen the date range.
- AI referrals are **systematically undercounted** — many assistants and in-app browsers strip the referrer, landing in Direct. Report as a directional trend, never as a percentage of total, never as a KPI you can move on demand.

### Log analysis
**Verify Googlebot before counting a single request** — reverse-DNS to `googlebot.com`/`google.com`/`googleusercontent.com`, then forward-DNS back to the same IP. Or match the published CIDR JSONs at `developers.google.com/static/crawling/ipranges/`. Note the old `search/apis/ipranges/googlebot.json` path now 301s. **Never trust a user-agent string alone.** AI-crawler IP verification is vendor-published, not Google's.

---

## 6. Local, e-commerce, international: honest boundaries

- **No credible study isolates how LLMs source local businesses.** Do **not** invent "GEO for local" tactics.
- **NAP-citation count as a ranking factor is practitioner opinion**, not Google documentation.
- "**Google prohibits review gating**" is **not provable from Google's docs.** Ban the practice on ethics and FTC grounds — never on a citation you cannot produce.
- **Content pruning**: Google has never told anyone to delete content for being old. Mueller: "With regards to just having fewer pages and those fewer pages then ranking higher, I don't see that happening so much." Default to **consolidate (301 + merge the unique passages first)** or **noindex**. Bulk 404/410 with no target is both unsupported and irreversible. The one documented case for removal is **crawl efficiency on very large sites** — verify with Crawl stats before claiming it.
- **Pillar-cluster** is a content-planning and internal-linking discipline, not a ranking mechanism. There is no "topical authority score." Its real benefit — one canonical page per intent — is exactly what prevents cannibalisation.
- **Cannibalisation has no Google documentation.** The measurable definition: for one query, ≥2 URLs get impressions in the same period **and the impression-share leader alternates across days**. Two URLs both ranking is not cannibalisation; **instability** is. Label the method as inference.
- **Brand search volume** is a **lagging indicator that marketing works**, not a ranking lever. Report branded and non-branded separately on every chart or brand growth launders SEO underperformance.
- **Wikipedia is not a lever.** Its notability rules exclude press releases, paid/contributor posts (including Forbes and HuffPost contributors), funding and product announcements, "best of" lists, and interviews quoting company staff. Self-creation is a conflict-of-interest violation.
- **Wikipedia/Wikidata as Knowledge Graph inputs is INFERRED**, not documented. Do not sell it as a mechanism. Knowledge panels can be **claimed** (via YouTube, Search Console, Twitter, or Facebook) only if one **already exists**; claiming does not create one, and post-verification you can only *suggest* changes.

---

## Google changelog 2026-H2

Source for every line: https://developers.google.com/search/updates (DOCUMENTED). Dates are the changelog dates.

- 2026-10-16: Indexing API quota documentation page.
- 2026-10-08: UGC Fresh Data Program (eligibility: https://developers.google.com/search/docs/appearance/ugc-fresh-data-program; read it before advising a forum or UGC-heavy site).
  Eligibility: UGC-majority platform with public stable URLs, high volume, OAuth 2.0, moderation and reporting, engagement updates within 72h; Google replies in 6-8 weeks.
- 2026-09-24: VideoObject `creator` added, `author` supported, interactionStatistic types clarified.
- 2026-09-18: local-business listings in aggregator/supplier units.
- 2026-09-16: Search profile badge.
- 2026-09-08: regional Search differences documentation.
- 2026-08-31: European Search Dataset Licensing.
- 2026-05-27: preferred sources (now "favorites") rolling out to AI Overviews and AI Mode
- 2026-08-20: "preferred sources" (now "favorites") button. Preferred sources can also appear in AI Mode and AI Overviews, in all languages and locales (source: https://developers.google.com/search/docs/appearance/favorites, 2026-05-27). Requires the site to stay included in Search generative AI features in Search Console; opting out (see the opt-out guidance in this file) forfeits the badge.
- 2026-12-01: the button is renamed "Add to favorites" (unified favorites branding across Search and Discover; unmodified buttons update automatically; changelog https://developers.google.com/search/updates).
- 2026-12-04: added `data-label` options and the `<div google-favorites-btn></div>` attribute example (`data-label` default/source/creator; the old `google-add-preferred-source-btn` still works; domain or subdomain sites only). Favorites can appear in Top Stories, AI Mode and AI Overviews (source: https://developers.google.com/search/updates)

## Algorithm updates 2026

Dates from Google's Search Status Dashboard / Search Central (DOCUMENTED for the dates; impact on any one site is not documented).

- March 2026 core update: 2026-03-27 to 2026-04-08.
- March 2026 spam update: completed in about 19.5 hours.
- June 2026 spam update: 2026-06-24 to 2026-06-26, global, all languages (source: https://status.search.google.com/incidents/YUX1peHev5a4fkxLDiUQ). Spam updates are listed separately from core updates.
- May 2026 core update: 2026-05-21 to 2026-06-02.
- August 2026 spam update: 2026-08-18 to 2026-08-21.
- September 2026 spam update: 2026-09-24 to 2026-10-08, global, all languages; Google said the rollout "may take up to two weeks" (source: https://status.search.google.com/incidents/XhUDXP7A67iHCD2kmbVu). Do not assume a one-day rollout.
- No September or October 2026 core update was found as of 2026-10-16.

Use these windows before diagnosing a traffic drop. A drop outside a window needs a different explanation (crawl, indexing, tracking, seasonality), and the num=100 caveat in section 5 still applies to any comparison crossing September 2025.

---

## 7. Folklore kill-list

Never say any of these. If a client says one, correct it politely with the source above.

**Rankings and content**
1. "E-E-A-T is a ranking factor." Google: "No, it's not."
2. "Domain Authority / DR / Trust Flow / Authority Score" as a Google signal.
3. "Topical authority score" — no such documented thing.
4. "One keyword per page." The real constraint is one *intent* per page.
5. "Target keyword difficulty under 30." KD is a vendor score with no Google counterpart.
6. "Keyword Planner volume is what people search." It is a bucketed ad-planning estimate.
7. The four-intent model (informational/navigational/commercial/transactional). Use Know / Know Simple / Do / Website / Visit-in-person.
8. "Prune anything with no traffic in 6 months" / "delete and 404 thin pages."
9. "Google penalises AI content." Policy is purpose-and-value based and explicitly automation-neutral.
10. "Programmatic SEO is safe if you spin the intro." Per-page value is the test.
11. Word-count minimums as a ranking factor.
12. "Multiple H1s hurt rankings" / "heading order is a ranking factor." Neither is true; keep one H1 for outline and accessibility reasons instead.

**Links**
13. "A penalty will hit us for bought links." The documented default is **nullification** — wasted spend, not a penalty.
14. "Paid links are fine if the site is relevant." Qualification is the only defence.
15. "Nofollow links still pass authority."
16. "Nofollow internal links to sculpt PageRank." Dead since 2009; use robots.txt for internal crawl control.
17. Routine disavowing of "toxic" links with no manual action.
18. Trusting GSC's Links report for link-audit arithmetic. Sampled and lagging.
19. "Parasite SEO is fine because we edit the content." Oversight is one holistic factor (policy 2026-08-28), not a safe harbour; content trading on host signals is still a violation.
20. "`noindex` clears a site-reputation-abuse manual action."
21. "Get a Wikipedia page for entity authority."
22. "Guaranteed #1 ranking." Google says fire that agency.

**Technical**
23. "Two-wave indexing; JS renders hours to weeks later."
24. "301s lose 15% of link equity."
25. Using robots.txt or the Removals tool for canonicalization.
26. "Google ignores JS-injected canonicals and structured data." It processes both after
    rendering. Server-render them because the render queue delays the signal, not because
    Google cannot read it. (A canonical in `<body>` genuinely is ignored.)
27. FID as a Core Web Vital. INP took over 2024-03-12; FID was retired 2024-09-09.
28. Expecting CWV field improvements within days.
29. Counting Googlebot from user-agent strings without verification.

**AI / GEO**
30. "Blocking Google-Extended removes you from AI Overviews." It does not.
31. "`anthropic-ai`" or "`Claude-Web`" as current tokens.
32. "Add llms.txt to get cited."
33. "Add FAQPage schema for AI citation lift." Google: no special schema is needed for AI features. Keeping existing FAQPage markup is fine; claiming a lift is not.
34. "Schema markup gives 30–40% higher AI visibility." No study supports it.
35. "Cite sources = +40%." That is Quotation Addition; Cite Sources is +27.5% PAWC.
36. "Authoritative tone +25%" / "clarity +20%" / "unique vocabulary +15%." Invented. Real: +10.4%, +14.0%, +6.2% PAWC — and the survey rates authoritative tone weak and unstable.
37. "The GEO paper was studied across Perplexity." Main engine was GPT-3.5 over top-5 Google results.
38. "~45% of Google searches show AI Overviews" as a flat fact.
39. Per-format citation-share tables.
40. Any vendor "AI visibility score." No published methodology, no ground truth.
41. "AI Overview impressions are separate from GSC totals." They are inside the Web search type.
42. "The gen-AI report shows impressions only." It shows clicks and average CTR too since 2026-12-01 (no position, no per-query data).
43. "GEO is a separate discipline from SEO for Google." For Google it is the same discipline.

**Reporting**
44. Impressions or average position as headline KPIs.
45. Summing filtered GSC rows for share of voice.
46. Any impressions/CTR/position comparison spanning September 2025.
47. "BigQuery export gives you all your data." It excludes anonymized queries.
48. Comparing GSC clicks to GA4 sessions and calling the gap an error.
49. Quoting a GSC number for "today."
50. Promising "AI Overview sessions" in GA4.
51. Attributing "4 months to a year" to Google.

## Auditor false-BLOCKER history

- **Verify by hand before reporting.** Past `seo_audit.py` runs produced two false BLOCKERs: a local TLS trust failure on Windows read as a 5xx, and a bs4 `rel` string/list mismatch that reported "no canonical" when one existed.
- Before reporting any crawl-level BLOCKER (5xx, missing canonical), reproduce it with a direct fetch or view-source.
