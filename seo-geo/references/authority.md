# Off-site authority (P10)

The longest lead time, the least control, and the largest concentration of things you must
refuse to sell. Sources in `evidence.md` §2 (spam policies, disavow) and §4 (brand signals).

---

## 1. Vendor metrics: use to sort, never to report

**DA, DR, Authority Score, Trust Flow, Citation Flow, toxicity scores, spam scores.** All
vendor inventions. Google's position on third-party authority scores: they "don't correspond
to any of Google's own signals nor come from Google." Gary Illyes on Moz DA specifically:
"We don't use it, and it doesn't align with anything we have at Google."

You may use them to **sort a list of 4,000 referring domains into a reviewable order.** That is
a legitimate operational use. Putting "DR 62" in a client report as a measure of anything is
not, and a client who has been trained to ask for DR should be told why once, politely, with
the quote.

There is **no site-wide authority score at Google.** Ranking is page-level with some site-wide
signals, and Google explicitly states that "having some good site-wide signals does not mean
that all content from a site will always rank highly."

---

## 2. What a link audit actually looks at

For each referring domain, three questions that a score cannot answer:

1. **Would this link exist if search engines did not?** That is the whole spam policy in one
   sentence.
2. **Is it editorially given?** Someone chose to link because the resource was useful, or
   someone was paid, or a script did it.
3. **Is it qualified?** Paid or sponsored placement carrying `rel="sponsored"` or
   `rel="nofollow"` is compliant. The same placement unqualified is a violation.

Data sources, all imperfect: Ahrefs / Semrush / Majestic (broad, vendor-scored), **GSC → Links**
(first-party but **sampled and lagging** — never do link arithmetic from it), and Bing Webmaster
Tools (a genuinely useful second opinion, and free).

---

## 3. The spam policy boundary — know exactly where it is

Google's definition of link spam: "creating links to or from a site primarily for the purpose
of manipulating search rankings."

The escape hatch, verbatim: "It's not a violation of our policies to have such links **as long
as they are qualified with a `rel="nofollow"` or `rel="sponsored"` attribute.**"

**Paid placement is not the violation. Unqualified paid placement is.**

Enumerated violations:
- Buying or selling links that pass ranking credit
- Exchanging goods, services, or products for links
- Excessive link exchanges ("link to me and I'll link to you")
- **Large-scale guest posting with keyword-rich anchor text**
- Automated link creation
- **Requiring a link in a terms of service, contract, or similar agreement**
- Advertorials or native advertising passing ranking credit
- Low-quality directory and bookmark submissions
- **Widget links** distributed across sites
- **Site-wide footer and template links** placed for ranking
- Forum signature and comment links with optimised anchors

### Enforcement is nullification, not punishment
SpamBrain aims to "nullify these unnatural links at scale." So the honest client framing for
bought links is:

> "You will have paid for nothing," **not** "you will be penalised."

That matters because the fear-based version sells disavow work that Google says most sites
never need, and it is simply not what usually happens.

A **manual action** is the only place a real penalty appears. Check GSC → Security & Manual
Actions before you diagnose anything as a penalty. If there is no manual action, there is no
penalty, and you should say so instead of implying one.

---

## 4. Disavow — both conditions, or leave it alone

Google's stated criteria, both required:
1. A considerable number of spammy, artificial, or low-quality links pointing at the site, **and**
2. Those links have caused, or are likely to cause, a **manual action.**

Google: "In most cases, Google can assess which links to trust without additional guidance, so
most sites will not need to use this tool." And misuse "can potentially harm your site's
performance in Google Search results."

Operational notes: not supported for Domain properties. A new upload **replaces** the previous
list entirely — always start from a download of the current file. Effects are not immediately
visible and there is no confirmation that anything changed.

**Routine "toxic link" disavowing based on a vendor score is on the kill-list (item 17).** It is
work sold on a metric Google does not use, to solve a problem Google says most sites do not
have, using a tool Google warns can hurt.

---

## Site reputation abuse

Definition: third-party content published on a host "mainly because of that host's
already-established ranking signals." Sources: Google spam policies and
developers.google.com/search/blog/2026/08/update-site-reputation-policy (DOCUMENTED; policy
as of 2026-08-28).

**Policy factors (2026-08-28).** The host's "sufficient input, editorial oversight, or
contribution" is now an explicit factor. Four holistic factors, none decisive alone:
presentation versus the host, quality, stated authorship, and near-identical content elsewhere.
Curated and disclosed coupon sections, and freelancer content with clear authorship, are
"unlikely to act" as violations. Wire services, syndication, UGC, editorial columns, native ads
and properly treated affiliate links are not violations.

**EEA split (from 2026-08-30, DOCUMENTED).** Outside the EEA, a manual action hits only the
violating section. Inside the EEA the section may be "categorized as separate" and rank on its
own merits, and earlier EEA actions are being removed. The UK is not in the EEA. Separation is
not a ranking signal. GSC notices and reconsideration requests still apply.

**Parasite-risk checklist** (thresholds INFERRED, no Google numbers exist):
- Is a third-party section the main reason the section ranks (host signals, not its own)?
- Does the host exercise real input or editorial oversight, or only rent the space?
- Is authorship stated, real and verifiable?
- Is the section topically distant from the host's core subject?
- Is the content near-identical to what the third party publishes elsewhere?
- Is it presented as the host's own, or clearly labelled as partner content?
- Is it a coupon, casino, loan or similar commercial-intent subdirectory?
- Would the section exist if the host's rankings were not borrowed?

If a client is doing this, say so plainly. Remediation:
- `noindex` does **not** clear the manual action. You must reply to it.
- Moving the content to a subdomain or another subdirectory of the same site does not fix it.
- After moving it off the site entirely: **do not redirect**, and use `rel="nofollow"` if you
  link to it.

**Distinguish this from the non-punitive case.** Google separately measures starkly-different
site sections independently: "This doesn't mean that these sub-sections have somehow been
demoted." Traffic can fall with no penalty and no manual action. Check the Manual Actions
report before calling anything a violation.

**Expired domain abuse** is the related one: buying an expired domain for its residual signals
and repurposing it for unrelated content. Same policy family, same enforcement.

---

## 6. What actually earns links

Build something linkable, then tell people it exists. In rough order of return:

1. **Original data.** A survey, an analysis of your own operational data, a benchmark you ran.
   This is the only reliably repeatable link asset and it is also the top GEO lever (`geo.md` §3).
2. **A free tool.** Calculators, checkers, generators. Expensive to build and maintain; can earn links for years.
3. **A genuinely definitive resource** on something under-served. Not "the ultimate guide to
   SEO"; something specific enough that no one has bothered.
4. **Digital PR**: a real story, offered to journalists who cover that beat, with a real
   spokesperson. Newsjacking with actual expertise.
5. **Expert commentary** (HARO-style services, journalist requests, podcasts). Low yield per
   attempt, near-zero cost per attempt.
6. **Being findable as a source**: an About page with credentials, a media page, real contact
   details, a `sameAs` graph that resolves.

**Quality beats volume, permanently.** One editorially-given link from a publication in the
client's field outweighs a hundred directory submissions, and it does not carry policy risk.

### Free-tool evaluation
(adapted from alirezarezvani/claude-skills/marketing-skill/skills/free-tool-strategy and coreyhaines31/marketingskills/skills/free-tools)
Before building a calculator, checker, grader, generator or template, score the idea 1-5 on: search demand for "free [tool]", weak existing alternatives, low build effort (5 = days, 1 = months), natural lead capture, link/SEO value, and shareable output. 25+: build; 18-24: validate keyword volume first; 12-17: only if it fills a strategic gap; under 12: pass.
- **Adjacent to the product**, useful without it, one job done well; check lead value x expected leads exceeds build plus upkeep.
- **Build, no-code or embed:** custom only when it is core to the brand; no-code (Tally, Typeform, Outgrow) to test the concept; embed when a good white-label one exists.
- **MVP:** core function, clear input and output, mobile works, basic capture. Skip accounts, saved results and edge cases.
- **Value before gate:** show the result, gate the deeper report or saved copy. If the link goal dominates, do not gate at all (gates cut links).
- **Shareable result:** a stable results URL and copy or embed buttons. Link yield from tools is an outcome to measure, never promise.

### What to refuse
Guest-post networks with keyword anchors. Paid placements without `rel="sponsored"`. Link
exchanges at scale. Widget and footer link schemes. PBNs. "Get a Wikipedia page." Anything
sold by the link.

**Wikipedia specifically:** its notability rules exclude press releases, paid and contributor
posts (including Forbes and HuffPost contributors), funding and product announcements, "best
of" lists, and interviews quoting company staff. Self-creation is a conflict-of-interest
violation. There is no service that can honestly sell this. Wikipedia/Wikidata as a knowledge
graph input is **INFERRED**, not documented — do not sell that either.

---

## 7. Brand signals — the honest version

The strongest available evidence on AI-surface visibility (Ahrefs, N=75,000 brands, Spearman):

| Signal | Correlation |
|---|---|
| **YouTube mentions** | **0.737** |
| YouTube mention impressions | 0.717 |
| Branded web mentions | 0.656-0.709 |
| Branded anchors | 0.511-0.628 |
| Branded search volume | 0.352-0.466 |
| DR | 0.266-0.326 |

2026-05-26 follow-up (Ahrefs, correlation only): YouTube ~0.737 Spearman; web mentions 0.664 vs backlinks 0.218.

Two things to carry with these numbers every time:
- **"Correlation isn't causation"** — Ahrefs' own caveat.
- Mention **frequency** out-predicts mention **reach** (0.737 vs 0.717), which argues for
  breadth of presence over one big placement.

The defensible strategic read: **unlinked brand mentions across YouTube, Reddit, review sites,
and industry publications correlate with AI visibility more strongly than classic link
metrics.** That reframes P10 from "link building" to "be discussed in the places your buyers
already read and watch." It is a digital-PR brief, not an SEO ticket.

**Brand search volume is a lagging indicator that marketing works, not a lever you pull.** And
report branded and non-branded separately on every chart — otherwise brand growth launders SEO
underperformance and nobody notices for two quarters.

---

## 8. Competitive analysis, done usefully

Not "their DR is 62 and ours is 41."

- **Link gap**: domains linking to 2+ competitors but not to the client. That is a
  qualified target list, and it is the one genuinely actionable output of a link tool.
- **Content gap**: queries where competitors have impressions and the client has none, from
  P4's map.
- **What they built that earned the links**: find their top-linked pages and look at *what they
  are*, not how many links they have. That tells you what this audience links to.
- **SERP-format gap**: what Google rewards for the target queries that the client does not
  produce (`onpage-content.md` §1).

Deliverable: a prioritised list of assets to build, not a scorecard.

---

## Community and UGC presence

Reddit and forum presence is a brand-mention channel (section 7), not a link tactic. Source: marketingskills
community-marketing, condensed (second-hand method, INFERRED value).

| Platform | Why it matters | Catch |
|---|---|---|
| Reddit | High-volume public communities; SEO benefit | You do not own it; mods can remove you |
| Discourse / own forum | SEO-rich, indexable, you control it | Needs moderation and seeding |
| Slack / Discord | Retention and support | Not indexed; no SEO value |

- **No astroturfing.** No sockpuppets, no fake "customer" threads, no coordinated upvoting.
  Platforms ban for it and it is a brand risk.
- **Disclose affiliation** in every post or comment ("I work at X"). Answer the question first.
- Participate where the audience already asks questions; link only when it answers the thread.
- Treat community threads as the "real people's opinions" surface (`onpage-content.md` section 1).
- Track branded mentions, not links. Report as directional.

Adapted from coreyhaines31/marketingskills (MIT, Copyright (c) 2025 Corey Haines).

---

## Free authority proxy: Common Crawl web graph

A key-free proxy for domain authority: domain-level PageRank and harmonic centrality from the
public web graph at data.commoncrawl.org.

- Run `scripts/ext/commoncrawl_graph.py <domain> [--info] [--update] [--release cc-main-YYYY-mon-mon-mon] [--timeout N] [--json]`.
- Cache: `~/.cache/seo-geo/commoncrawl`.
- **`--update` downloads multi-GB data. Confirm with the user before running it.**
- Tier: **INFERRED**. It is a third-party graph, not a Google signal. Use it to sort and compare
  domains (section 1), never to report as "authority".
