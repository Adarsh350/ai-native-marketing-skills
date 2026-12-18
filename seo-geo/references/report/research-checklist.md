# Research Checklist — SEO & GEO Audit

Run each step before filling the config file. Tick when done.

**Rule for the whole checklist: nothing goes in the PDF that you did not observe.** If a check
could not be run (no GSC access, no CrUX data, tool paywalled), record "not assessable" and say
so in the report. A confident-sounding guess in a client deliverable is the failure mode this
skill exists to avoid. Claims are checked against
`references/evidence.md`; where this file and that one disagree, that one
wins.

---

## R0  Run the deterministic crawler first

Everything in R1–R2 is faster and more reliable from the crawler's output than from clicking
around. Run it before anything else:

```powershell
python "$env:USERPROFILE\.claude\skills\seo-geo\scripts\seo_audit.py" https://<domain> --max-pages 150 --out "$env:TEMP\claude\audit-<host>"
```

Outputs into that folder:
- `summary.md` — human-readable roll-up, read this first
- `findings.json` — dict with keys `root / generated / pages_fetched / sitemap_urls /
  robots_status / findings`; the `findings` list is what you score from
- `pages.json` — per-URL status, title, meta description, headings, canonical, robots directives

Score from `findings.json`. Browse only to confirm anything ambiguous.

---

## R1  Technical SEO

Mostly covered by R0. Confirm and fill the gaps:

- [ ] HTTP → HTTPS redirect works, certificate valid and matching the hostname
      (crawler emits `TECH.HTTPS.CERT` if not)
- [ ] `robots.txt` — fetch it and read it. **Check the status code**: a 5xx or 429 makes
      Google stop crawling for the first 12h while retrying, use the last cached robots.txt for the next 30 days, then crawl as if there were none if the site is generally available, otherwise stop (robots_txt doc, 2026-08-31); a 404 means fully allowed
- [ ] **`X-Robots-Tag` response header** on key pages — a `noindex` here is invisible in the
      HTML and is the most-missed indexation bug
- [ ] Canonical tags on key pages: present, absolute, self-referencing, exactly one
- [ ] `sitemap.xml` — exists, valid, and lists **canonical indexable URLs** (not redirects,
      not 404s, not `noindex` pages)
- [ ] Structured data on key pages — view source for `application/ld+json`, then validate at
      `search.google.com/test/rich-results`. **A schema.org validator passing is not eligibility**
- [ ] Core Web Vitals: `pagespeed.web.dev` on homepage + one key interior page.
      **Record LCP / INP / CLS from the field-data (CrUX) section.** FID was retired
      2024-09-09 — never record it. If the page says there is not enough field data,
      record "no CrUX data", not a zero, and note the lab score is diagnostic only
- [ ] Redirect chains: does any key URL take more than one hop to reach a 200?

---

## R2  On-Page SEO

For homepage, About, main service/product page, Contact (minimum 4 pages) — most of this is in
`pages.json`:

- [ ] `<title>` — exact text. Judge **accuracy and uniqueness**, not keyword density
- [ ] `<meta name="description">` — unique per page. Google rewrites most of them, so weight
      this lightly
- [ ] Exactly one H1, and headings that genuinely describe their sections. Google does not
      require strict H1→H2→H3 nesting; score comprehension
- [ ] Does each page have one clear target query and intent, or are several pages competing
      for the same one?
- [ ] Internal links: real `<a href>` (not JS click handlers), descriptive anchors, pointing at
      canonical URLs. Any orphan pages in `pages.json`?
- [ ] Image alt text on content images

---

## R3  Content & Blog

- [ ] Does a content hub exist? (`/blog`, `/news`, `/insights`)
- [ ] Count posts published in the last 90 days
- [ ] Open 3 posts. For each: what specific question does it answer, and would a buyer search
      that question?
- [ ] Is there content for **decision-stage** queries (comparisons, pricing, alternatives), or
      only top-of-funnel?
- [ ] Extractability: claim headings (FAQ entries: buyer questions), self-contained answers, tables with explicit
      values, visible dates, named authors?

**Do not count words.** Google states no word count affects ranking; the "800+ average" target
in the previous version of this checklist had no source behind it. Judge whether the piece
answers its question completely — that is the real variable and it has no fixed length.

---

## R4  Backlink profile

Moz DA, Ahrefs DR, and Semrush AS are **third-party estimates. Google has no domain authority
metric.** Use them to triage; describe the profile in plain language in the report, and label
any vendor number as a third-party estimate if you include one at all.

- [ ] Moz Link Explorer (free tier) or Ahrefs free checker — note **referring domain count**
- [ ] Sample 5–10 links: editorial (news, industry blog, real publication) or directory,
      profile spam, and low-value aggregator?
- [ ] Are the linking sites in or adjacent to the client's field?
- [ ] Anchor text distribution — is there a natural mix of brand, URL, and generic anchors, or
      near-uniform exact-match commercial anchors (a paid-link fingerprint)?
- [ ] **If GSC access exists: check Manual Actions.** That is the only authoritative answer to
      "are we penalised". Everything else is inference

**Do not recommend a disavow** unless the links are manipulative *and* built by or for the
client *and* there is a manual action or a real expectation of one. Google nullifies spam links
rather than penalising for them, and vendor "toxicity scores" have no Google equivalent.

---

## R5  Local SEO

Skip if `local_relevant = False` — and if you skip it, say "not applicable, online-only
business" in the narrative so the 0 does not read as a failing grade.

- [ ] Search "brand name + city" — does a Google Business Profile appear?
- [ ] GBP completeness: primary category, services, hours, photos, description
- [ ] Review count, average rating, **recency of the most recent reviews**, and whether the
      owner responds
- [ ] NAP consistency across the site footer, GBP, and major directories
- [ ] Location or service-area pages on the site with genuine local content

Local ranking rests on relevance, distance, and prominence. Distance is not fixable — do not
imply it is.

---

## R6  GEO — AI visibility

Two parts, and only the first is evidence.

**Part 1 — deterministic, this is what gets scored.** Fetch the site with each crawler's
user-agent and record the status code. robots.txt looking clean means nothing if a WAF returns
403 to these agents.

- [ ] `OAI-SearchBot` (ChatGPT search index)
- [ ] `Claude-SearchBot` (Claude search index)
- [ ] `PerplexityBot` (Perplexity index)
- [ ] `bingbot` (feeds Copilot and others)
- [ ] Applebot
- [ ] Check the site is indexed in Google and **not** using `nosnippet` — for Google's AI
      surfaces, the requirement is indexed + snippet-eligible + site included in Search generative
      AI features via Search Console. Google states there is "no special schema.org structured data"
- [ ] Confirm the Search Console generative-AI opt-out (shipped 2026-06-03) is not enabled

Note separately whether the site blocks **training** agents (`GPTBot`, `ClaudeBot`,
`Google-Extended`, `CCBot`). That is a policy choice, not a defect. **Blocking
`Google-Extended` does not affect AI Overviews or AI Mode** — do not report it as a problem.

**Part 2 — prompt testing, an observation, not a score.**

- [ ] "What is [brand name]?"
- [ ] "Who are the best [service] providers in [city/country]?"
- [ ] "Where can I [customer job-to-be-done]?"
- [ ] **Run each prompt at least 5 times per engine** and record how many runs cited the site (N of 5, with ranges)

Attach the caveats every time you report this:
- Repeated identical prompts return citation sets with Jaccard similarity of roughly **0.34–0.42**
- **57.8% of ChatGPT runs never invoke web search at all** — a miss may mean nothing was retrieved
- Decision flips of **9–28%** have been measured even at temperature 0

Write "cited in 2 of 5 runs, tested 2026-07-27". Why 5: single-run decoding noise is about 45% of variance and 15% of binary cite/no-cite decisions flip (arXiv:2609.15164). Never write "the site is not cited by ChatGPT",
and never invent an "AI visibility percentage".

---

## R7  Competitor research

- [ ] Search the target queries → note which competitors appear on page 1
- [ ] For each: what do they have that the client does not — content depth, links, GBP
      strength, brand presence on third-party sites?
- [ ] Note one distinctive, *specific* advantage each has

Vendor DA/DR here is triage only, same caveat as R4. **Do not present a competitor DA table as
the competitive analysis** — it says nothing the client can act on.

---

## R8  Target query list

- [ ] List 5–10 queries the site should rank for (mix of commercial and informational)
- [ ] Check current position — incognito, or GSC if access exists

**GSC is the only reliable source of current position.** Manual incognito checks are
personalised, location-skewed, and a single sample. If you use them, label them as spot checks.
Note also that Google's removal of the `num=100` parameter around 2025-09-10 broke historical
impression and average-position comparisons in GSC — **87.7% of properties in one N=319 study
lost impressions** while clicks stayed flat. If the client shows you a September 2025
impressions cliff, that is very likely the cause, not a ranking loss.

---

## R9  Evidence capture

- [ ] Screenshot PageSpeed results (mobile + desktop, field-data section visible)
- [ ] Screenshot the GBP listing, or note "not present"
- [ ] Screenshot the AI prompt tests, with dates and run counts
- [ ] Keep `findings.json` — it is the audit trail for every score
- [ ] Note any 4xx/5xx encountered

---

## R10  Score calculation

Use `rubric.md` to score each dimension 0–100. Then:

```python
WEIGHTS = {
    "Technical SEO":       0.20,
    "On-Page SEO":         0.20,
    "Content & Blog":      0.15,
    "Backlink Profile":    0.15,
    "Local SEO":           0.15,
    "GEO — AI Visibility": 0.15,
}

# Not-applicable dimensions are dropped, not scored 0. Keeping the weight on a
# 0 caps an online-only site at 85 and moves it a whole band down for nothing.
applicable = {d: w for d, w in WEIGHTS.items()
              if not (d == "Local SEO" and not SITE["local_relevant"])}
total   = sum(applicable.values())
OVERALL = round(sum(SCORES[d] * w / total for d, w in applicable.items()))
```

Every deduction must trace to a named finding. If you cannot point at the evidence for a score,
the score is invented.

---

## R11  Projection scoring (projection PDF only)

Estimate each dimension after 12 months of engagement.

**This is a forecast of work delivered, not a promise of results.** The projection must be
framed as "here is the state of the site after this work", never as traffic, ranking, or revenue
guarantees. Google publishes no timeline for SEO results — the widely-quoted "four months to a
year" is not in current Google documentation, so do not attribute it to them.

- Technical fixes land fast (months 1–2) — these are the most defensible projections because
  they are entirely within the client's control
- Content compounds slowly; six to twelve months before meaningful movement
- Backlink gains are steady but depend on outreach response rates you do not control
- Local can move fast when the GBP is unclaimed or incomplete
- GEO: crawler access and extractability are fixable immediately; citation frequency is not
  controllable and not projectable — say so rather than drawing a line on a chart

Do not project any dimension above 90.
