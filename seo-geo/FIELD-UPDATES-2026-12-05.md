# seo-geo field updates, 2026-12-05 run


> **Partly folded 2026-12-11 (PR #40).** The "Google rule and doc changes" items are in SKILL.md and the references; do not fold them again. **Not folded yet:** the "Techniques folded from upstream siblings" section and book-actions structured data. Fold those on the next clean run.

Additive notes from the 2026-12-05 skill-currency run. SKILL.md and several references have uncommitted edits, so these live here; fold in when clean. Items already in FIELD-UPDATES-2026-11-28.md (core update, ranking docs, 404 handling, book actions, AI eligibility) are not repeated. Where an item corrects an older statement, the older one stays valid as "previously ...".

## Google rule and doc changes

- **AI optimization guide is the canonical reference (2026-12-02).** Google removed its AI features page and redirected it to the AI optimization guide (generative AI controls, attribution links, Search Console AI measurement). Replace any link to the old AI features page. Source: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- **Search Console generative AI report (2026-12-01).** Impressions, clicks and average CTR (see Correction 2026-12-11 below). Analysis tips from the guide: Compare mode and the Pages table for steady pages; Insights trending-up query groups as content briefs. Add as an AI-visibility step: check AI Overviews and AI Mode performance, then brief content from trending groups. Source: same guide.
- **googsrc=ai-uk (2026-12-01, confidence medium).** URL parameter appended to organic clicks from UK users on generative AI features (AI Overviews, AI Mode and gen-AI features in Discover). Not on Google Ads links; no effect on crawling, indexing or ranking. Measurement tag only, UK only, so it covers part of AI-feature traffic. Segment it in analytics and server logs; verify against the page before advising. Source: https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic
- **Gen AI controls (2026-11-24).** Five controls: Search generative AI setting in Search Console, Google-Extended, GoogleOther, snippet directives, noindex. Google plans a shared training-preference signal (user-agent `__usage_ai-training`) in early 2027; not yet live, do not rely on it. Keep the Search generative AI setting separate from Google-Extended. Source: https://developers.google.com/search/docs/fundamentals/gen-ai-controls
- **Source selection (2026-11-24).** AI Overviews/AI Mode draw on top-ranked, indexed, snippet-eligible pages, using query fan-out, diverse links and claim checking. Answers may be withheld on sensitive or low-consensus topics. Source: https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality
- **Ecosystem carousel in AI Mode (2026-12-03, confidence medium).** The carousel can also appear in AI Mode, not only classic Search. Include it in AI-surface planning; check eligibility on the docs page first. Source: https://developers.google.com/search/docs/appearance/ecosystem-carousel
- **Aggregator and supplier features (2026-12-04).** Now documented as appearing in AI Mode and AI Overviews; expanded to South Africa on 2026-12-02. Say which markup types apply to the client's site. Source: https://developers.google.com/search/docs/appearance/aggregator-feature
- **Favorites button (2026-12-04).** New `data-label` attribute on the Add to favorites button (values: default, source, creator). The older `google-add-preferred-source-btn` attribute still works. Renamed from Preferred Sources: `<div google-favorites-btn></div>` with publisher.js; `data-theme`, `data-lang`; domain/subdomain sites only; deeplink `google.com/preferences/favorites?q=<domain>`; favorites can surface in Top Stories, AI Mode and AI Overviews. Search profile badge links `profile.google.com/@handle`, touch target at least 44px. Source: https://developers.google.com/search/docs/appearance/favorites
- **Back-button hijacking FAQ (2026-11-23).** The spam-policies page gained an FAQ under malicious practices; cite it as the primary source for the existing back-button checklist item in google-compliance.md. Source: https://developers.google.com/search/docs/essentials/spam-policies
- **404 and crawl budget (2026-11-27).** Known 404/410 URLs do not drain crawl budget; unknown 404s can be ignored. Complements the 11-28 404 note. Source: https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors

## Tooling

- **Lighthouse 13.7.0 (2026-12-02).** Simulated LCP changed again (critical-path optimistic graph for image LCP, Lantern nodeTimings for the LCP breakdown, data: URLs excluded). Re-baseline lab LCP for runs on 13.7 or later and record the Lighthouse version with every lab result. Source: https://github.com/GoogleChrome/lighthouse/releases

## Techniques folded from upstream siblings (sickn33/agentic-awesome-skills; technique, not wording)

Checked against the local skill on 2026-12-05; none of these workflows exist locally.

- **Guest-post price check (guest-post-price-check).** Before buying, compare a domain's guest-post price across link marketplaces, flag outliers, and filter sites by niche, DR, traffic and budget. Extends authority.md, which treats guest-post networks only as a risk.
- **Nine-surface URL sync checklist (multi-layer-seo-governance).** When a URL changes, sync every coupled surface: canonical, redirect, sitemap, internal links, hreflang, structured data URLs, and so on. Add cross-layer ownership handoffs and a 4-stage triage gate for external audits. Extends coverage.md A3-A5.
- **Reddit rules first (reddit-rules-first).** Read the subreddit's rules the day you post, one fresh post per community, disclose affiliation, check for removals afterwards. Precedes the reddit-serp reply gates from 11-28.
- **Vs versus alternatives pages (vs-and-alternatives).** Mine switching triggers from reviews, GitHub issues and Reddit; pick the page type (vs or alternatives) by decision tree; quality gate of 5 verified facts and 3 competitor wins. Extends the generic comparison row in programmatic.md.
- **WebMCP lint (webmcp-lint).** Static checks on registerTool calls: required hint literals, AbortSignal cleanup on pagehide, CSP and iframe sandbox. agent-readiness.md still advises feature-detecting navigator.modelContext; upstream notes it removal-errors, so verify before advising.
- **Top-page gap scoring (ahrefs-research).** Score competitor top pages as traffic value x competitor count over a referring-domain factor; qualify backlinks per domain, CSV output. Extends the content-gap bullet in authority.md. Needs the user's own Ahrefs access; no paid calls from here.
- **Rate-limit AI scrapers (block-ai-scrapers).** Route-scoped rate limits returning 429 with Retry-After, verified-crawler handling, logging-mode rollout first with explicit rollback conditions. Extends the crawler audit in SKILL.md, which covers allow/block only.
- **Listing liveness audit (directory-listing-liveness-audit).** Confirm a product is really live on a directory; separate true delisting from unreachable host, WAF block or wrong URL pattern before reporting it lost. Extends coverage.md J12/I5.
- **Directory submissions (directory-submissions).** Reusable submission manifest and current eligibility checks, one reviewed draft per directory. Gate hard against authority.md's low-quality-directory warning: reputable, relevant directories only.

## Correction 2026-12-11

The 2026-12-01 gen-AI report item above wrongly said "Impressions only, no clicks". The report shows clicks and average CTR besides impressions (https://developers.google.com/search/updates). The Search generative AI setting is a Search Console setting, set per Search Console property; removes the site from Search and Discover gen-AI features (exact scope wording unconfirmed; https://developers.google.com/search/docs/fundamentals/gen-ai-controls, https://developers.google.com/search/blog/2026/12/search-generative-ai-insights). FIELD-UPDATES-2026-11-28.md "site-level" is superseded.
