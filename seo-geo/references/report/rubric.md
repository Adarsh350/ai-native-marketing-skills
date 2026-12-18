# SEO & GEO Scoring Rubric

Use this to score each dimension during Step 3 (Research). Each dimension is scored 0–100; the
overall is a weighted composite.

**Dimension names are load-bearing.** `config_template.py` keys on the exact strings below. Do
not rename them.

---

## What this score is, and what it is not

This is a **communication device**, not a measurement. It converts a pile of findings into
something a non-technical recipient can act on. That is legitimate and useful — but it means:

- **Never present the number as an objective measurement of SEO health.** There is no such
  instrument. Say "our assessment", never "your score is".
- **Every point deducted must trace to a specific thing you checked**, named in the findings.
  A score with no evidence behind it is a fabricated number in a client deliverable, which is
  the one failure mode this whole skill exists to prevent.
- **Do not compare this score across clients or over time as if it were calibrated.** It is not.

Evidence register for every SEO/GEO claim in the report:
`references/evidence.md`. **Nothing goes in a PDF that contradicts it.**

---

## Weights

| Dimension            | Weight |
|----------------------|--------|
| Technical SEO        | 20%    |
| On-Page SEO          | 20%    |
| Content & Blog       | 15%    |
| Backlink Profile     | 15%    |
| Local SEO            | 15%    |
| GEO — AI Visibility  | 15%    |
| **Total**            | **100%** |

**Overall formula:** `sum(score[dim] * weight[dim])` rounded to nearest integer.

**When a dimension is not applicable, drop it and renormalise.** Do not score it 0 and keep
its weight. With `local_relevant = False`, Local SEO's 15% is removed and the remaining five
weights are divided by 0.85, so they still sum to 100%:

```python
WEIGHTS = {"Technical SEO": .20, "On-Page SEO": .20, "Content & Blog": .15,
           "Backlink Profile": .15, "Local SEO": .15, "GEO — AI Visibility": .15}

applicable = {d: w for d, w in WEIGHTS.items()
              if not (d == "Local SEO" and not SITE["local_relevant"])}
total = sum(applicable.values())
OVERALL_SCORE = round(sum(SCORES[d] * w / total for d, w in applicable.items()))
```

Scoring a not-applicable dimension 0 against its full weight caps an online-only site at 85
no matter how good it is, and drags mid-range sites into a lower band for a service they have
no reason to offer. That is a fabricated deduction, which §Scoring rules already forbids.
The report must still show Local SEO as "Not applicable, online-only business" so the reader
can see why the dimension is absent.

## Score bands

| Score    | Label      | Meaning                                    |
|----------|------------|--------------------------------------------|
| 70–100   | Strong     | Competitive; minor optimisation only       |
| 40–69    | Needs Work | Visible gaps; clear wins available         |
| 0–39     | Weak       | Foundational problems; high ROI on fixes   |

---

## 01 Technical SEO (weight: 20%)

| Check | Max pts | Scoring guide |
|---|---|---|
| HTTPS + valid certificate | 10 | 10=valid and matching hostname, 0=expired/mismatched/absent |
| **Indexability** — robots.txt, robots meta, **and the `X-Robots-Tag` header** | 15 | 15=key pages crawlable and indexable, 7=minor blocks, 0=key pages blocked |
| Core Web Vitals (**LCP / INP / CLS**) | 15 | 15=all three "Good" in field data, 7=one needs improvement, 0=any poor. **"No CrUX data" is not 0 — record it as not assessable** |
| Mobile rendering | 10 | 10=renders and works, 5=partial, 0=broken |
| Sitemap (XML) present + valid | 10 | 10=canonical indexable URLs, accurate `lastmod`, 5=present but stale or full of redirects, 0=missing |
| Structured data | 15 | 15=valid markup appropriate to the site type on key pages, 7=homepage only, 0=none. **Do not award points for retired types** (`FAQPage`, `HowTo`, `SearchAction`, `SpecialAnnouncement`; ClaimReview, VehicleListing, EstimatedSalary, LearningVideo, Course Info: banners 2025-06-12, docs removed 2025-09-09; PracticeProblem: docs removed 2026-01-06) |
| Canonical tags | 10 | 10=self-referencing, absolute, in `<head>`, single, 5=partial, 0=missing or contradictory |
| Redirect hygiene | 5 | 5=one hop to a 200, 0=chains, loops, or bulk redirects to the homepage |
| Crawl errors (4xx/5xx, incl. **429**) | 10 | 10=none, 5=minor, 0=significant |
| **Total** | **100** | |

**INP replaced FID on 2024-03-12; FID was retired entirely on 2024-09-09.** Never record FID.
CWV assessment uses **CrUX field data at p75 over a rolling 28-day window** — PageSpeed Insights
lab scores are diagnostic only, and a recent fix cannot yet appear in the field data.

---

## 02 On-Page SEO (weight: 20%)

| Check | Max pts | Scoring guide |
|---|---|---|
| Title elements on all key pages | 20 | 20=unique and accurately descriptive, 10=generic or duplicated, 0=missing. **Score accuracy and uniqueness, not "keyword-rich"** |
| Meta descriptions | 10 | 10=unique and specific per page, 5=partial, 0=missing or site-boilerplate. Weighted low deliberately: Google rewrites most of them |
| Heading structure | 10 | 10=one clear H1, headings describe their sections, 5=partial, 0=absent or decorative. **Google does not depend on strict H1→H2→H3 order** — score comprehension, not nesting |
| Query→page mapping | 25 | 25=every key page has a clear, distinct target query and intent, 10=some, 0=none or several pages competing for the same query |
| Internal linking | 20 | 20=no orphans, descriptive anchors, real `<a href>`, links to canonical URLs, 10=partial, 0=JS-only nav or widespread orphans |
| Image alt text | 15 | 15=descriptive alts on content images, 7=some, 0=none or keyword-stuffed |
| **Total** | **100** | |

---

## 03 Content & Blog (weight: 15%)

| Check | Max pts | Scoring guide |
|---|---|---|
| Content hub exists | 15 | 15=active, 7=dormant, 0=none |
| Publishing consistency (last 90 days) | 15 | 15=regular cadence, 7=sporadic, 0=nothing. **Cadence is an input, not an outcome** — do not imply frequency itself ranks |
| **Intent coverage** | 25 | 25=content exists for the buying-decision queries, not just top-of-funnel, 10=partial, 0=none |
| Query targeting per piece | 20 | 20=each piece answers a distinct real question, 10=some, 0=none |
| Topical clustering | 15 | 15=coherent clusters with internal links between them, 7=mixed, 0=random |
| **Extractability** | 10 | 10=claim headings (FAQ entries: buyer questions) with self-contained answers, tables with explicit values, real dates and named authors, 0=undifferentiated walls of text |
| **Total** | **100** | |

**Word count is not scored, at all.** Google states no word count affects ranking, and the
"1,500–2,500 words is optimal" figure has no credible source. The previous version of this
rubric awarded 15 points for hitting a word count; that was folklore in a client PDF. If length
is genuinely a problem it will show up as thin intent coverage, which is scored above.

---

## 04 Backlink Profile (weight: 15%)

**Read this before scoring.** Moz DA, Ahrefs DR, and Semrush AS are **third-party estimates, not
Google metrics.** Google has no domain authority score. These are legitimate for *sorting and
triage* — they are not legitimate as a reported finding. In the PDF, describe the profile in
plain language ("roughly 40 referring domains, mostly directories, few editorial") and keep the
vendor number out of the client-facing narrative, or label it explicitly as a third-party
estimate.

| Check | Max pts | Scoring guide |
|---|---|---|
| Referring domains (count) | 30 | 30=100+, 15=25–100, 5=5–25, 0=<5 |
| **Link relevance** | 25 | 25=links from sites in or adjacent to the client's field, 10=mixed, 0=unrelated |
| Link quality (editorial vs directory) | 25 | 25=mostly editorial, 10=mixed, 0=mostly directories and profile spam |
| Anchor text profile | 10 | 10=natural mix incl. brand and URL anchors, 5=noticeably optimised, 0=near-uniform exact-match — which is a **paid-link fingerprint** |
| Manual action risk | 10 | 10=no evidence of a link scheme, 0=clear evidence. **Check GSC Manual Actions if access exists** — everything else here is inference |

**On "toxic links":** Google's systems **nullify** spam links rather than penalising for them,
and third-party "toxicity scores" are vendor inventions with no Google equivalent. Do not
recommend disavow as routine hygiene. Disavow is correct only when **both** hold: the links are
paid or manipulative and were built by or for the client, **and** there is an existing or
expected manual action. Selling a disavow file to a client with clean hands is selling nothing.

---

## 05 Local SEO (weight: 15%)

If `SITE["local_relevant"] = False`, **drop this dimension from the composite and renormalise
the other five** (see §Weights). Do not score it 0 against a live 15% weight. Label it
"Not applicable, online-only business" in the narrative, or the PDF reads as a failing grade
on a service the client has no reason to want.

| Check | Max pts | Scoring guide |
|---|---|---|
| Google Business Profile | 30 | 30=claimed, verified, complete, actively maintained, 15=incomplete, 0=missing or unclaimed. **This is the single highest-leverage local item** |
| Primary category and services | 15 | 15=accurate primary category + services listed, 7=partial, 0=wrong or absent |
| NAP consistency | 15 | 15=identical across site, GBP, and major directories, 7=minor variance, 0=conflicting |
| Reviews | 20 | 20=steady recent flow with owner responses, 10=stale or few, 0=none. Score **recency and volume trend**, not just the star average |
| Local relevance on site | 20 | 20=real location/service-area pages with genuine local content, embedded map, local schema, 10=homepage only, 0=none |
| **Total** | **100** | |

Local ranking rests on **relevance, distance, and prominence** — and distance is not something
an agency can change. Say that plainly rather than implying every local gap is fixable.

---

## 06 GEO — AI Visibility (weight: 15%)

GEO = Generative Engine Optimisation. **This dimension is the easiest place in the report to
fabricate, so it has the strictest rules.**

| Check | Max pts | Scoring guide |
|---|---|---|
| **AI crawler access** | 40 | 40=index and retrieval agents reach the site, 20=some blocked, 0=`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, or `bingbot` blocked by robots.txt or WAF. **This is the only deterministic, fully verifiable item in the dimension — hence the weight** |
| Google AI eligibility | 20 | 20=indexed, snippet-eligible, generative-AI opt-out not enabled, 10=partial, 0=`nosnippet` or opted out. For Google there is nothing else to check: eligibility *is* the requirement |
| Extractability | 20 | 20=claim headings (FAQ entries: buyer questions), self-contained answers (40–60 words is an INFERRED convention), comparison tables with explicit values, 10=some, 0=none |
| Real citations and quotations in content | 10 | 10=sourced statistics and genuine quotations present, 0=none. **The highest-measured content levers** (Princeton: Quotation Addition +41.0% PAWC, Statistics +30.6%) |
| Third-party presence | 10 | 10=the brand appears on the sites and platforms these engines draw from, 0=nowhere |
| **Total** | **100** | |

### Rules for AI citation testing

Prompt testing is **evidence of presence, never evidence of absence**, and it does not go in the
score. Report it as an observation with its caveats attached:

- **Run each prompt at least 5 times per engine.** Repeated identical prompts return citation sets with
  Jaccard similarity of roughly **0.34–0.42** — the same question gives different sources.
- **57.8% of ChatGPT runs never invoke web search at all**, answering from parameters. A
  "not cited" result may mean nothing was retrieved.
- Decision flips of **9–28%** have been measured even at temperature 0. Single-run decoding noise is about 45% of variance and 15% of binary cite/no-cite decisions flip (arXiv:2609.15164), hence 5 runs reported as N of 5 with ranges.
- Record it as "cited in 2 of 5 runs on 2026-07-27", never as "the site is not cited by ChatGPT".

### What must never be scored

- **`FAQPage` or `HowTo` markup as an AI signal.** Both rich results are retired, and Google
  states explicitly there is **no special schema.org structured data** needed for AI features.
  The previous version of this rubric gave 20 of 100 GEO points for exactly this.
- **`llms.txt`.** No engine has confirmed consuming it. Fine to mention as zero-cost; never
  worth a point.
- **Blocking `Google-Extended`.** It governs training and grounding of commercial gen-AI products. It does **not**
  gate AI Overviews or AI Mode. Do not deduct for it.
- **Any invented "AI visibility percentage".** If you did not measure it, it does not exist.

---

## Scoring tips

- **Run the deterministic crawler first**, then score from its `findings.json` rather than from
  browsing impressions:
  ```powershell
  python "$env:USERPROFILE\.claude\skills\seo-geo\scripts\seo_audit.py" https://example.com --max-pages 150 --out "$env:TEMP\claude\audit-<host>"
  ```
- Core Web Vitals: `pagespeed.web.dev`, and **read the field-data section**, not the lab score.
- Referring domains: Moz Link Explorer or Ahrefs free tier — for triage, with the caveat above.
- AI crawler access: fetch the site **with each crawler's user-agent** and read the status code.
  robots.txt looking clean means nothing if the WAF is returning 403.
- Screaming Frog (free ≤500 URLs) if a second crawl opinion is wanted.
- Google Search Console if the client grants access — **check Manual Actions and Security Issues
  first**, before diagnosing anything else.

## Score with coverage

Adapted from sickn33/agentic-awesome-skills seo-health-score-calculator (2026-10-31). Report coverage next to the score. Assessed score = 100 x earned assessed weight / total assessed weight. Coverage = 100 x assessed weight / applicable weight, with unknown applicable checks counted only in the coverage denominator. Not-applicable checks leave both calculations. Never count an unknown check as a pass or a fail. No assessed weight: score undefined. A high score with low coverage does not establish overall health; say so.
