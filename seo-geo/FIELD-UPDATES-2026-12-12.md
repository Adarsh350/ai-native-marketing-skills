# seo-geo field updates, 2026-12-12 run

Additive notes from the 2026-12-12 skill-currency run. SKILL.md and nearly every reference have uncommitted edits, so these live here; fold in when clean. Items already in FIELD-UPDATES-2026-11-28.md and 2026-12-05.md (core update, sitemaps, 404/410, book feed tool, Search Console generative AI report, Lighthouse 13.7, earlier sibling techniques) are not repeated.

## Google rule and doc changes

- **December 2026 spam update (2026-12-08, confidence medium).** Search Status Dashboard lists it as Ranking, about 1 day 4 hours, separate from the core update still rolling since 2026-11-24. Track spam and core updates separately in measurement; check the dashboard for both before attributing a traffic drop to content or link changes. Judge core-update impact only after the dashboard marks it complete plus about a week of Search Console data. Source: https://status.search.google.com
- **UGC Fresh Data Program (2026-12-11).** Dedicated creator profile pages are now optional for forum and Q&A platforms; unique per-creator attribution is still required. Peer-to-peer Q&A is in scope; QAPage markup with `upvoteCount` and `answerCount` is documented. Adds to the 2026-10-08 eligibility note in evidence.md. Source: https://developers.google.com/search/docs/appearance/ugc-fresh-data-program
- **Explicit-content video fetchability (2026-12-09).** Sites with many explicit videos Googlebot cannot fetch may see demotion across their explicit pages. Crawl check for adult-content clients: confirm Googlebot can fetch the video files (not blocked by robots.txt, auth or signed-URL expiry). Source: https://developers.google.com/search/docs/specialty/explicit/guidelines#allow-google-to-fetch
- **Crawl troubleshooting additions (2026-12-07, confidence medium).** Redirects that land on robots.txt-blocked URLs are a crawl-audit fix item; check sitemap `lastmod` values (including time zone) against the current troubleshooting guide. Source: https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors

## Tooling

- **Lighthouse 13.8.0 (2026-12-09).** Adds the `frame-title-unique` accessibility audit (iframes need unique titles) and faster gathering and page-load waits. Supersedes the 13.7 baseline note; record the Lighthouse version with every lab result and re-baseline when it changes. Source: https://github.com/GoogleChrome/lighthouse/releases

## Techniques folded from upstream siblings (technique, not wording)

Checked against the local skill on 2026-12-12. Only the tool-directory eligibility gate is new; the first four refine items already in FIELD-UPDATES-2026-11-28.md and are listed as deltas.

- **Honest link outreach (sickn33/agentic-awesome-skills, honest-link-outreach).** Pin every outreach target to a page that already ranks, build a qualified editorial list, route each request by contact role, draft varied plain-text requests as a dated batch file. Extends authority.md link-quality guidance (P10).
- **Launch syndication drafts (parasite-and-pr).** Draft press release, Dev.to and LinkedIn variants around one launch, answer-first, with contact-privacy rules for fields. Authority.md and evidence.md state wire/syndication policy only; keep the site-reputation-abuse limits.
- **Proof knowledge base (proof-kb).** Maintain a source-linked store of first-hand facts; when a fact is superseded, flag every page that cites it. Extends the "citable facts" item (coverage.md J5).
- **Citation-gap content plan (content-coverage).** Turn AI-search citation gaps into a deduplicated per-intent content plan, separating independent editorial sources from competitor pages. Needs the user's own AI-visibility tracker; quote its cost first.
- **Tool-directory eligibility gate (awesome-tools).** Required-field intake, a free-backlink versus paid-listing gate on DR and referring-domain thresholds, dry-run validation before submitting. Pairs with directory-submissions in the 12-05 file; reputable, relevant directories only.
