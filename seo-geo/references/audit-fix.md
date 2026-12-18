# audit-fix mode: drive the AI Visibility Audit score to 100

**Opt-in only.** Run this mode when Adarsh asks for it in so many words: "audit-fix", "use the
AI auditor results", "feed the audit score into SEO/GEO", "get the audit score to 100". Never
run it as part of full, geo-only or any other mode, and never start it on your own.

The AI auditor (`ai-auditor` skill, engine at `C:\Users\JobSearch\ai-visibility-auditor`)
scores **readiness**. This mode turns its lost points into a ranked, per-page fix queue, fixes
the site, and re-runs the engine to prove the gain. The P0 crawler (`seo_audit.py`) runs alongside
it: Google-side defects on the same pages get fixed in the same pass.

## What "100" means (say this up front)

- Readiness = weighted average of 8 dimension scores. Each dimension score is earned / measured
  points (`src/scoring/scores.ts`). 100 means every applicable, measured check earns full points.
- Readiness is **not** AI visibility. Observed visibility and the composite need live answer
  captures, which this mode does not produce. Never present 100 as "AI engines now cite you".
- A deliberate policy can cost points (for example a noindexed legal page, or keeping FAQPage).
  Report the points it costs and leave it. Never undo a recorded decision to buy a point.

## Steps

1. **Evidence.** Use `.audits/<slug>/<slug>-audit-evidence.json` if it was produced after the
   site's last deploy. Otherwise run `ai-auditor` step 1 (the `--enrich` quota spend is pre-approved).
2. **Rank the gaps.**
   `python "$env:USERPROFILE\.claude\skills\seo-geo\scripts\audit_gaps.py" <evidence.json> --json <scratchpad>\gaps.json`
   prints readiness, recoverable points and one row per check with its exact score gain and
   pages. The gains add up to 100 minus readiness: that sum is the whole job.
3. **Crawl for Google.** Run P0 `seo_audit.py` on the same origin. Attach its findings to the
   pages in the gap table. Mark its false positives (for example `?query` variants that canonicalise
   to one URL get reported as duplicates).
4. **Triage every row into exactly one bucket:**
   - **Site defect:** fix it on the site.
   - **Engine defect:** the check or the page-kind classifier is wrong *for any client*. Fix it in
     the engine per `ai-auditor` step 5 (test, `npm run check`, atomic commit on `engine-updates`,
     log in `agent_docs/mistakes.md`). Never change an engine rule only because the site you are
     grading fails it. The test is: would this rule be wrong on a stranger's site?
   - **Accepted policy:** a recorded decision. List it with the points it costs.
5. **Plan.** One table: check → pages → genuine fix → files → gain. 3+ files means the plan waits
   for approval (CLAUDE.md).
6. **Fix.** Repo mode, feature branch, atomic commits. For Iyara's own site, load `iyara-voice` for every
   copy change. Apply `references/evidence.md` to every new sentence.
7. **Verify.** Build, then re-run the engine against the deployed preview, or against production after
   merge, and re-run `audit_gaps.py`. Report before → after per check, what newly
   appeared, and the remaining gap split by bucket. A fix you could not re-score is "shipped,
   not verified".

## Never game the check

The engine's checks are heuristics: regexes and counts. A fix that passes the regex without
improving the page is fabrication. Forbidden:
- Pasting "according to" or "source:" without a real source behind it.
- Linking an external page that does not support the sentence next to it.
- Inventing numbers, percentages or outcomes to trip the quantitative check.
- Splitting or merging headings, or rephrasing them as questions, when the reader gains nothing.
- Reclassifying pages, adding noindex, or hiding pages from the crawl to drop them from scoring.

If the only way to pass a check is one of these, the row goes in "accepted" or "engine defect".
It never goes in "site defect".

## Check → pass condition → genuine fix

Taken from `src/analyze/findings.ts` at methodology `2026.07.1`. If the evidence file's
`methodologyVersion` differs, re-read that file before trusting this table.

| Check (gap id) | Scored on | Passes when | Genuine fix |
|---|---|---|---|
| `evidence` | editorial, product-service | ≥2 external content links, or 1 link + source language ("according to", "source:", "data from", "research by", "cited", "references") | Cite the primary source (regulator, platform docs, standard) for each consequential claim, inline where the claim sits |
| `quantitative` | editorial, product-service | a number (≥2 digits or a %) **and** a citation or source language on the page | Pair the numbers already on the page with their source and timeframe. Never add numbers just to have numbers |
| `heading-order` | all | no heading jumps more than one level down (h2→h4 fails; a leading h3 before any h2 fails) | Fix the levels in the template or markdown. Keep the visual size with a class, not a skipped level |
| `title` | all | 10–90 characters | Short page-specific title (`seoTitle`/metadata), keep the long H1 |
| `description` | all | 50–220 characters | Unique, page-specific summary |
| `h1` | all | exactly one H1, >2 characters | One descriptive H1 |
| `direct-answer` | editorial, product-service, faq, home | a paragraph of 80–420 characters containing is/are/means/refers to/helps/allows/provides/involves | Open the key section with a self-contained definition or answer |
| `author` / `freshness` | editorial | visible author signal / date signal | Named author with bio; visible published and updated dates, matching the schema |
| `schema` | all | ≥1 JSON-LD type, 0 parse errors | Page-appropriate JSON-LD (P7) |
| `landmarks` | all | ≥1 `<main>` **and** ≥1 `<nav>` | Native `<nav>` around the page's navigation, even on minimal layouts |
| `controls` | all | 0 faux buttons; ≥90% of inputs labelled | Native `<button>`/`<a>`; `<label for>` on every field |
| `links` | pages with links | ≥85% of anchors descriptive (≥4 chars, not "read more"/"here") | Destination-specific anchor text |
| `answer-question-headings` | site: editorial, faq | Advisory: question headings are optional; ≥85% of those pages having a heading ending in "?" is a soft target, not a failure | On FAQ pages and sections, phrase each entry as the buyer's real question; on marketing pages the heading states the claim and its first sentence answers the question (website `references/taste-floor.md` §1). Articles and docs (utility surfaces) may use question headings |
| `answer-structured-blocks` | site: editorial, faq, comparison, product-service | list or table present | Lists for steps, tables for comparisons |
| `answer-faq-coverage` | site: faq, product-service, pricing | ≥2 FAQ questions on ≥50% of pages | Real buyer questions answered on the page |
| `trust-editorial-citations` | site: editorial | ≥85% of editorial pages have an external content link | As `evidence` |

Rules that need the whole set of pages:
- Site-level checks pass at 85% of applicable pages and partial at 50%, unless overridden.
- "External content link" excludes social or profile hosts, plus any external host linked from at least half
  the crawled pages (footer chrome). A citation in the site-wide footer does not count.
- Page kind comes from `src/crawl/page-parser.ts` (URL pattern + schema). A wrong kind is an
  engine defect, not something to fix on the site.
- Dimension weights live in `src/constants.ts` `DIMENSION_META`. `audit_gaps.py` reads them from the
  evidence file, so it stays correct when the weights change.

## Deliverable

1. The gap table (`audit_gaps.py` output), with each row tagged by its bucket.
2. The per-page fix list merged with P0 findings.
3. After the fixes: score before → after, the diff per check, and the remaining gap per bucket.
4. What could not be verified, and why.
