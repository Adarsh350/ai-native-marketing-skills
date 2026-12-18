# Measurement (P1, P11) and drop diagnosis

Every limit here is DOCUMENTED. Sources in `evidence.md` §5. The purpose of this file is
that **the caveats go in the report, inline, before the client finds them.**

---

## 1. Do this first, on day one of any engagement

**Set up the GSC BigQuery bulk export. There is no backfill.**

That single action is worth more to a long engagement than the entire audit, because it is the
only thing that cannot be done retroactively. GSC's UI retains 16 months; the export starts
accumulating unsampled daily data the day you enable it and never stops.

Setup: GSC → Settings → Bulk data export → point at a Cloud project with billing enabled
(storage costs pennies at typical volumes; flag it as a cost anyway, per the no-surprise-costs
rule).

---

## 2. Google Search Console

### The five limits that silently corrupt reports

**1. Anonymized queries.** Google omits "those that aren't issued by more than a few dozen
users over a two-to-three month period." They are always missing from tables. They are included
in chart totals **unless** you filter by query.

**2. Filter arithmetic does not close.** Google's own worked example: four itemized queries sum
to 450 clicks while the chart total is 550. **Any share-of-voice or "% of traffic from X"
computed by summing filtered rows is wrong** by the anonymized remainder. Report absolute
numbers, or state the gap.

**3. Top-rows-only storage.** "Search Console stores top data rows and not all data rows." This
is separate from anonymization and it is the bigger long-tail blind spot.

**4. Row caps.** UI: 1,000 rows. API: default 1,000, `rowLimit` max 25,000 per request, and
**50,000 rows/day/site/searchType** for query or URL dimensions. No cap for country, device, or
search appearance.

**5. Average position is impression-weighted, best-result-per-query.** Google's definition: "the
average position of the topmost result from your site." So position 8.4 can mean "always 8th"
or "half the time 3rd, half the time 14th" — opposite situations with opposite prescriptions.
**Report a distribution, never a single average.**

Also: 16-month retention. 2-3 day latency, freshest rows preliminary. **Pacific timezone**, not
the client's. Aggregation splits by property for queries/countries/devices/dates and by page for
pages/appearance. Clicks on duplicate URLs are credited to the **canonical** — which is why a
page can have real traffic and no GSC data.

Export artefact worth knowing: "any values shown as ~ or - will be zeros in the downloaded
data." That silently corrupts averages computed on exports.

### What to actually pull
- Clicks by page and by query, 16 months, for the P1 baseline.
- Query-level data for the P4 intent map.
- Pages tab filtered by query, week over week, for the cannibalisation test.
- Index coverage totals and reasons.
- Core Web Vitals report (this is CrUX field data, not lab).
- **Manual actions and Security issues.** Check these before diagnosing anything.
- The gen-AI report (AI Overviews / AI Mode, Discover gen AI) if the property has it. Data since 2026-05-18 (second-hand, SEJ 2026-06-03; INFERRED until seen in the property). Since 2026-12-01 it shows **clicks and average CTR** besides impressions (https://developers.google.com/search/updates). Insights also has a "Generative AI features" query-groups card (top, trending up, trending down; impression-share buckets; groups over 100 impressions, no individual queries). Platform properties (YouTube, Instagram, TikTok, X) can be added and get gen-AI reports, and a property group combines them with web properties. Property groups are created only with 2 or more related verified properties, at least one a platform property; rollout is gradual; the Insights gen-AI card shows only for "a global subset of properties".
- **Attribution: `googsrc=ai-uk`.** UK clicks from AI Overviews, AI Mode and Discover gen AI carry `googsrc=ai-uk`, and the parameter, not the referrer path, is what identifies them. Segment on the parameter in analytics and logs; redirects (host, trailing slash) and analytics must preserve query strings or the tag is lost. UK only, so it covers part of AI-feature traffic.

---

## 3. BigQuery bulk export

The unsampled version, with its own arithmetic.

```sql
-- Average position. sum_position is ZERO-BASED; the +1.0 is not optional.
SELECT
  query,
  SUM(clicks)      AS clicks,
  SUM(impressions) AS impressions,
  SAFE_DIVIDE(SUM(sum_position), SUM(impressions)) + 1.0 AS avg_position
FROM `project.searchconsole.searchdata_site_impression`
WHERE data_date BETWEEN '2026-01-01' AND '2026-06-30'
  AND query != ''          -- drops anonymized rows
GROUP BY query
ORDER BY clicks DESC
```

- **Forgetting `+ 1.0` is the classic error** and produces a position that is always one better
  than reality.
- **`WHERE query != ''` drops anonymized rows.** Do it, or they dominate every query ranking.
  It also makes your totals **lower** than the GSC chart. Say so when the numbers differ.
- Two tables: `searchdata_site_impression` (property-level, has the anonymized bucket) and
  `searchdata_url_impression` (URL-level, richer dimensions including search appearance).
- **Never alter the table schema.** Google: "schema changes will cause the export to fail."
- `epoch_version` in the `ExportLog` table increments when Google restates history. Join on it
  to detect a backfill that would otherwise read as a data change.

---

## 4. GA4

### The AI Assistant channel
Google added **AI Assistant** as a default channel (rolled out ~2026-05-13, second-hand; gradual; not retroactive): medium exactly `ai-assistant`, or set
automatically when the referrer matches Google's list. Google names **ChatGPT, Gemini, Deepseek,
Copilot, Grok** — and states it **excludes Google's AI Overviews and AI Mode.**

Two things to check and two to say:
- **Check it is populating** before building a custom channel group. If it is, you are done.
- **Perplexity and Claude are not in the named set**, and Google has not published the full
  referrer list. So the channel is a floor, not a total.
- **Organic Search includes AI Overviews and AI Mode**, and they are **not separable in GA4**
  because the referrer is just `google`. Never promise a client "AI Overview sessions" in GA4;
  the GSC gen-AI impressions report is the only source for that surface.
- **AI referrals are systematically undercounted.** Many assistants and in-app browsers strip
  the referrer, landing in Direct. Report as a directional trend, never as a percentage of
  total, never as a KPI you can move on demand.

### The three channel dimensions
Mixing them is the most common GA4 error.

| Dimension | Scope | Use for |
|---|---|---|
| **Session** default channel group | The session's acquisition source | **SEO landing-page and traffic reporting. Default choice.** |
| First user default channel group | How the user was first acquired, ever | Acquisition-cohort analysis |
| (Event-scoped) default channel group | Per event | Rarely what you want |

### Custom channel groups
- **Not retroactive.** They apply from creation forward. BigQuery export is the retroactive path.
- Rule order matters: put an AI rule **above** Referral or it never fires.
- Match on hostname patterns (`chatgpt.com`, `perplexity.ai`, `claude.ai`, `copilot.microsoft.com`,
  `gemini.google.com`) — but only after confirming the native AI Assistant channel does not
  already cover it.

### Thresholding
**Automatic and cannot be disabled.** It hides rows when demographic or signals data could
identify individuals. Google's documented mitigation: **widen the date range.** Watch for it
whenever a report shows suspiciously round or missing rows.

### Reconciling GSC and GA4
They will never match, and that is not an error:
- GSC counts **clicks on Google results**; GA4 counts **sessions that loaded the tag**.
- Different timezones (Pacific vs property setting), different attribution windows.
- Bounces before the tag fires, ad blockers, and consent-mode denials all cut GA4.
- Redirects can lose the referrer.

State the expected gap in the report once, and then stop reconciling it.

---

## 5. CrUX and Core Web Vitals data

- **CrUX is the field data Search uses**, and what GSC's CWV report shows. Lab tools are for
  diagnosis only.
- **28-day rolling window, p75.** A fix shipped this week cannot appear this month.
- **Origin-level or URL-level only.** No arbitrary page groups. URL-level records exist only for
  sufficiently-trafficked URLs — a low-traffic page simply has no data, which is not a finding.
- **BigQuery CrUX releases the second Tuesday of the following month.**
- **CrUX API: 150 queries/minute** per Cloud project, free, and that quota is not purchasable
  higher. Plan bulk pulls around it.

---

## 6. Log analysis

The only source of ground truth about what crawlers actually did.

**Verify Googlebot before counting a single request.** Two accepted methods:
1. **Reverse DNS** the IP → must resolve to `googlebot.com`, `google.com`, or
   `googleusercontent.com` → then **forward DNS** that hostname back to the same IP.
2. **Match against the published CIDR ranges** at
   `developers.google.com/static/crawling/ipranges/` (`googlebot.json`, `special-crawlers.json`,
   `user-triggered-fetchers.json`). Note the old `search/apis/ipranges/` path now 301s.

**Never trust a user-agent string alone.** Spoofing Googlebot is trivial and common, and an
unverified log analysis will confidently report crawl behaviour that never happened.

AI-crawler IP verification is vendor-published (OpenAI, Anthropic, Perplexity each publish
ranges) — not Google's, and not interchangeable.

What logs answer that nothing else does: which URLs Googlebot actually fetches and how often,
whether crawl budget is being spent on junk, whether AI crawlers are reaching you at all, and
whether a WAF is 403ing a crawler that robots.txt allows.

---

## 7. Reporting standards

**Headline KPIs: clicks, conversions, revenue.** Not impressions. Not average position.
Impressions move with SERP-feature changes you did not cause, and average position is a
weighted artefact (§2).

Every report:
- **Branded and non-branded split on every chart.** Otherwise brand growth launders SEO
  underperformance.
- Position **distribution**, not average.
- Caveats inline, in the same visual as the number, not in an appendix nobody opens.
- State what you could **not** measure and why. That is a finding, not a gap.
- No vendor scores presented as Google signals (`authority.md` §1).

### The num=100 boundary — put this in every report crossing September 2025

Google stopped honouring `&num=100` around **10-14 September 2025**. Google's only comment: "The
use of this URL parameter is not something we formally support."

Measured effect (Tyler Gargula, LOCOMOTIVE Agency, 2025-09-18, **N = 319 GSC properties**):
**87.7% lost impressions**, **77.6% lost unique ranking terms**, **clicks broadly flat.**

Mechanism: rank trackers scraping 100 results per request had been generating impressions at
positions 11-100 for years. Those bot impressions vanished. Bots never clicked.

Consequences:
- **Any impressions, CTR, or average-position comparison spanning September 2025 is invalid.**
- **Clicks are the only safe metric across that boundary.**
- Pre-Sept-2025 average position was systematically *worse* than reality (bot impressions at
  position 40+ dragged it down). A "position improvement" in Sept-Oct 2025 is an artefact.
- Deep-rank data after Sept 2025 is sparser and not comparable to before.

---

## 8. Diagnosing a traffic drop

Run this **before** touching the site. Measurement artefacts, not ranking losses, account for a
large share of drops reported since September 2025 — but no study quantifies that share, so
rule the artefact out on *this* property's data rather than asserting a percentage. Fixing a
site to solve a reporting problem is the most expensive mistake available in this discipline.

```
1. WHICH metric dropped?
   Impressions only, clicks flat?
     -> Does the range span Sept 2025? -> num=100 artefact. Stop. Explain it. §7.
     -> Otherwise: SERP feature change, or seasonal demand. Check Google Trends.
   Clicks dropped, impressions flat?
     -> CTR problem: SERP features (AI Overview appearing), title rewrites, or a competitor
        winning the click. Check the live SERP.
   Both dropped?
     -> Continue.

2. Manual action or security issue in GSC?
   YES -> that is the cause. Everything else is secondary. Fix and reconsider.
   NO  v

3. Technical: did something break?
   robots.txt changed? noindex added (check the X-Robots-Tag header)? Site moved? Certificate
   expired? Server errors or 429s in Crawl stats? Index coverage dropped?
   -> A cliff-edge drop is almost always technical. Gradual is almost never.

4. Timing: does the drop align with a confirmed Google update?
   Check the Search Status Dashboard. Site-wide + aligned with a core update -> quality, not
   a bug. There is nothing to "fix"; there is content to improve.
   Dated windows live in `evidence.md ## Algorithm updates 2026` (March core 03-27 to 04-08;
   May core 05-21 to 06-02; March spam; August spam 08-18 to 08-21; no Sep/Oct core found).
   Wait at least a full week after a core update completes before judging; "Deleting content is a last resort" (https://developers.google.com/search/docs/appearance/core-updates). Google's ranking docs section (principles, staying informed, submitting feedback via Search Console with the update hashtag) was added 2026-11-24 (changelog).

5. Is it site-wide or segmented?
   One section only -> that section. Note Google measures starkly-different site sections
   independently and says "This doesn't mean that these sub-sections have somehow been
   demoted." A section falling is not proof of a penalty.

6. Is demand still there?
   Google Trends for the head terms. A market-wide decline is not an SEO failure and should
   not be reported as one.

7. Competitors: did someone else gain what you lost?
   Check the live SERP for the top queries. Sometimes the honest answer is "they published
   something better."
```

Only after all seven does site work begin. Report which branch you landed on, with the
evidence, before proposing anything.

---

## GSC API (opt-in, no shipped script)

Free, on the user's own Google Cloud project and OAuth consent (DOCUMENTED,
developers.google.com/webmaster-tools): **Search Analytics** (`searchanalytics.query`, same row
caps and anonymisation as section 2) and the **URL Inspection API** (indexed state, canonical,
rich-result status per URL; per-property daily quota, check the quota page first). For volume,
the **BigQuery bulk export** (section 3) is better: unsampled, no API quota.

**Why no script ships (D4):** user OAuth flow and token storage, three packages that are not
available here, and a roughly 976-line auth port. Never put credentials in the skill.

---

## Content decay and refresh

GSC compare-periods playbook (thresholds INFERRED, Google publishes none):
1. Performance, Pages, Compare: last 3 months vs the same 3 a year earlier. Metric: clicks. Sort
   by absolute loss. Per loser, read its queries: stable impressions with lost clicks is CTR or a
   SERP feature; lost impressions is ranking or demand (check Trends and the live SERP).
2. Refresh only with real substance: new data, corrected facts, a better answer up top. A date
   bump alone has no documented benefit. Re-measure after 28 days to 8 weeks. Never bulk-delete
   (pruning tree in `onpage-content.md`).

---

## Drift monitoring

Regression check against a stored baseline. `scripts/ext/drift_baseline.py <url> [--skip-cwv]`
stores a snapshot; `scripts/ext/drift_compare.py <url> [--skip-cwv] [--baseline-id N]` diffs the
live page. Store: `~/.cache/seo-geo/drift/baselines.db`. `--skip-cwv` skips the PageSpeed call.

| Severity | Rules (17) |
|---|---|
| Critical (8) | schema removed; canonical changed; canonical removed; `noindex` added; H1 removed; H1 changed (similarity < 0.5); title removed; status 2xx to 4xx/5xx |
| Warning (6) | title changed; meta description changed; CWV p75 regressed by more than 20%; Lighthouse performance down 10 or more points; OG tags removed; schema content hash changed |
| Info (3) | schema added; H2 structure changed; content hash changed |

Adapted from AgriciDaniel/claude-seo seo-drift (MIT). Thresholds (0.5, 20%, 10 points) are
third-party defaults, **INFERRED**, not Google guidance. FAQ or HowTo schema loss is **not** a
rich-result loss (both retired, `structured-data.md` section 3): read it as INFO. Baseline
before each template deploy; compare after.

---

## Bing AI Performance report

Bing Webmaster Tools **AI Performance**, public preview 2026-02-10 (DOCUMENTED,
blogs.bing.com/webmaster/February-2026): **Total Citations**, **Average Cited Pages**, **sampled
grounding queries**, page-level citations and trends, across Copilot, Bing AI summaries and
unnamed partners. It gives **no rank, placement or clicks**: report a directional trend, never
traffic. Microsoft says IndexNow helps AI answers reference the current page version. Free, needs
a verified property; the only first-party AI-citation source, so check it before any tracker.

**Topics Portfolio (Beta)**, added 2026-10-13 (DOCUMENTED, source: https://blogs.bing.com/webmaster/2026/10/introducing-topics-portfolio-beta-in-ai-performance/, 2026-10-13): a tab beside Citations & Pages that groups grounding queries into topic clusters with **Topic Size** (total citations across all sites), **Sites Cited** (how crowded) and **Queries**, plus **Top Opportunity Queries** (queries where others appear and you do not) and per-topic detail pages. Windows of 1 to 3 months; shown only when the site has enough data. Figures are approximate and opportunity volumes are ranges, so treat them as directional and keep the no-rank, no-clicks caveat.

**Social and video content in Google Search:** Search Console has a 2026-07-29 guide on analysing how content from social and video platforms performs in Search (source: https://developers.google.com/search/docs/monitor-debug/analyze-social-video-content, 2026-07-29). Use it when a client's TikTok, Instagram, X or YouTube pages should be showing in results. Verify each account individually in Search Console (accounts from a claimed Search profile are added automatically), then read the Insights and Performance reports.

## CTR arithmetic checks

Adapted from sickn33/agentic-awesome-skills impression-to-click-ratio-calculator (2026-10-31). CTR = clicks / impressions x 100, with clicks and impressions from the same scope and period. Reject negative or non-finite counts and clicks greater than impressions; report zero impressions as undefined, not 0%. If impressions per click is wanted, label it separately (25 clicks / 1,000 impressions = 2.5% CTR, 40 impressions per click).
