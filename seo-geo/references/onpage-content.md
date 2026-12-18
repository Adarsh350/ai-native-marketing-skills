# Query mapping, on-page, content and E-E-A-T

Covers P4, P5, P6. Claims are sourced in `evidence.md` §2.

---

## 1. Query → intent → URL map (P4)

The artifact that makes everything downstream non-arbitrary. Without it, on-page work is
guessing and content work is a blog.

### Getting the queries
1. **GSC first.** Real impressions for this site. See `measurement.md` for extraction and its
   documented blind spots (anonymized queries, top-rows-only storage).
2. **Competitor gaps second**, from a vendor tool. Every volume is an **estimate** and must be
   labelled one. Google publishes no volumes and explicitly disclaims third-party tools.
3. **The SERP third.** Read it. Autocomplete, People Also Ask, related searches, and the
   result *formats* Google already rewards.
4. Never a raw Keyword Planner dump. That is bucketed ad-planning data, not search behaviour.

### Classifying — use Google's taxonomy
From the Search Quality Rater Guidelines, **11 September 2025 edition (latest confirmed as of 2026-10-09), §12.7**.
Google's gen-AI content guide (2026-10-01) cites QRG 4.6.5/4.6.6:

| Intent | What the user wants | What the page must be |
|---|---|---|
| **Know** | To learn about a topic, in depth | Substantive, structured, comprehensive |
| **Know Simple** | A specific fact that fits in 1-2 sentences or a short list | A direct answer up top, then context |
| **Do** | To accomplish something | A tool, a form, a download, a purchase path |
| **Website** | To reach a specific site or page | That page, findable by its name |
| **Visit-in-person** | A physical place | Address, hours, map, directions |

Rules the QRG itself states, which most agency material gets wrong:
- **§12.7.5: "Many queries have more than one likely user intent."** Say so rather than
  forcing a single label.
- **§12.7.2: the Do/Know line "is sometimes blurry… Don't worry about strictly
  differentiating."** Do not build a taxonomy religion.
- Explicitly **not** Know Simple: broad or in-depth topics, ambiguous or controversial
  queries, anything with no definitive answer, browse/explore/inspiration queries, and
  "queries where users are seeking personal opinions and perspectives from real people."
  That last one is why Reddit outranks brand blogs for whole query classes, and it is not
  something on-page work can beat.

The four-way **informational / navigational / commercial / transactional** model is agency
folklore. It is not in any Google document. Do not use it in a deliverable.

### Reading the SERP format
If the top 10 are all comparison tables, a 2,000-word essay will not rank. If it is a local
pack, national content is irrelevant. If it is a tool, prose loses. **Match the format Google
already rewards, or explain to the client why you are deliberately not.**

### The map
One row per target query:

`query | intent | single target URL | current rank | current impressions | SERP format | gap`

**One URL per intent.** This is the whole point. It is also the only real defence against
cannibalisation.

---

## 2. Cannibalisation — the measurable definition

Google documents nothing here, so label this method as **INFERRED**.

**The test:** for one query, ≥2 URLs from the site take impressions in the same period **and
the impression-share leader alternates across days.**

Two URLs both ranking is **not** cannibalisation; that is often ideal. **Instability is.**
Google's site-diversity and deduplication systems mean an unstable pair is Google failing to
pick, which costs you the consolidated signal.

**How to check:** GSC → Performance → filter by the exact query → Pages tab → compare across
a date range split into weeks. If the top page swaps, you have it.

**Resolution, in order of preference:**
1. **Differentiate the intent.** Often the right answer: one page for Know, one for Do.
2. **Consolidate with a 301** into the stronger URL, after merging the unique passages from
   the loser. Merge the content *first*; a 301 does not carry the words over.
3. `noindex` the weaker page if it has a real non-search purpose.
4. Never bulk-delete. See §5.

A single exact-match title shared by two pages, or the same anchor text pointing at both, is
the usual mechanical cause. Fix that before restructuring anything.

---

## 3. On-page (P5)

Cheap, high-certainty, and the auditor has already found most of the defects.

### Titles
- **Unique per page.** Boilerplate is one of the triggers that makes Google rewrite your title
  link entirely.
- **Front-load the distinguishing words.** There is no character limit; Google truncates on
  **pixel width**, around 60-65 characters. A 105-character title is not penalised, it is
  just invisible past the cut.
- Match the page's primary intent from the map. Brand suffix last, and only if it earns space.
- No keyword stuffing, no "Best Cheap Top 10" chains.

### Meta descriptions
- Unique, written as **SERP ad copy**. Not a ranking factor. A CTR factor.
- Google rewrites them often, especially for long-tail queries. Write them anyway for your
  head terms.
- ~150-160 characters before truncation, same pixel caveat.

### Headings
- **One H1**, matching the page intent.
- Hierarchical H2/H3 for outline and accessibility. **Multiple H1s and out-of-order headings
  are not ranking factors** — fix them for structure and screen readers, and say that is why.
- For GEO, a claim H2/H3 (FAQ entries: the buyer's question) with a direct answer beneath is the highest-value structural
  pattern. See `geo.md`.

### Images
- Descriptive `alt` on content images; **empty `alt=""` on decorative ones** (not a missing
  attribute, and not a filename).
- Descriptive filenames, modern formats, correct dimensions, `srcset`.
- `width`/`height` always. That is a CLS fix and it lives in `technical.md` §11.

### Other on-page
- Open Graph + Twitter cards: social sharing, not ranking. Still worth getting right.
- Internal links from the body with descriptive anchors, pointing at the mapped URL.
- Breadcrumbs, matching `BreadcrumbList` markup.

### What is NOT on-page work
Word-count minimums. Keyword density. Exact-match placement counts. "Keyword in the first 100
words." LSI keywords. All folklore, see `evidence.md` kill-list items 4-12.

---

## 4. Content and E-E-A-T (P6)

**E-E-A-T is not a ranking factor.** Google's own answer to that question is "No, it's not."
It describes what quality raters assess. Raters do not rank pages; their judgements inform
system evaluation. So treat E-E-A-T as **a description of what good looks like**, never as a
score you optimise toward or report on.

That said, the raters' framework is the clearest public statement of what Google is trying to
reward, so it is the right checklist.

### The checklist that actually differentiates agency sites
| Signal | What it looks like in practice |
|---|---|
| **Experience** | Original photos, screenshots of your own runs, "we tested N of these," first-hand narrative |
| **Expertise** | A named author with verifiable credentials, linked bio, `sameAs` to their real profiles |
| **Authoritativeness** | Cited by others; primary-source citations outbound; a real About page |
| **Trust** | Contact details, physical address, editorial policy, corrections policy, dated content, no dark patterns |

**Anonymous content is the single biggest E-E-A-T gap on agency and SME sites.** The auditor
reports `GEO.AUTHOR.MISSING` for this and it is usually the cheapest real improvement
available: name a person, give them credentials, put them in `Article.author` and in the
visible byline, and make the bio page real.

### Original value — the only durable lever
Rank one thing nobody else has: your own data, your own tooling, your own measurements, your
own opinionated synthesis. Everything else on this page is hygiene; this is the actual work.

### The scaled-content gate
Scaled content abuse is judged on per-page value and primary purpose, not templating, page count
or AI use. Full gate, playbooks and thresholds: `programmatic.md`.

> If you cannot name the unique data field that makes page N different from page N+1 in a way
> a user would care about, the page is scaled content abuse.

### "Does Google penalise AI content?"
No. The policy is purpose-and-value based and explicitly automation-neutral. What gets caught
is *scaled low-value* content, which AI makes cheap to produce. The honest answer: the tool is
fine, the volume-without-value strategy is not.

---

## 5. Pruning — the decision tree

Google has **never** advised deleting content for being old. John Mueller: "With regards to
just having fewer pages and those fewer pages then ranking higher, I don't see that happening
so much."

The one documented case for removal is **crawl efficiency on very large sites**, and you must
verify it with GSC Crawl stats before claiming it.

For each low-performing page:

```
Does it serve a real user or business purpose (support, legal, conversion path)?
  YES -> keep. Noindex only if it should not be a search entry point.
  NO  v
Does a better page on this site cover the same intent?
  YES -> merge the unique passages into that page, THEN 301. (Merge first. A 301 moves
         signals, not sentences.)
  NO  v
Can it be built into something genuinely useful?
  YES -> build it out. That is a content task, not a pruning task.
  NO  v
Does it have external links or any residual traffic?
  YES -> noindex, keep it live. Do not throw away the links.
  NO  -> 410. Last resort, and irreversible.
```

**Never bulk-delete or bulk-404 a content set.** It is unsupported by any Google statement,
irreversible, and the usual outcome is losing the long tail that was quietly converting.

---

## 6. Pillar/cluster — what it is and is not

**Is:** a content-planning and internal-linking discipline. One hub page per topic, spokes for
sub-intents, bidirectional links, one canonical page per intent.

**Is not:** a ranking mechanism. There is **no topical authority score.** Do not sell one.

The real benefits, which are enough on their own: intent coverage without overlap,
cannibalisation prevented structurally, discoverability of deep pages, and a content roadmap
a client can actually see.

The failure mode: building 40 thin spokes to "cover the topic." Google's deduplication and
site-diversity systems mean that produces one ranking page and 39 crawl-budget sinks, and it
walks straight into the scaled-content gate above.

---

## 7. YMYL and news module

Turns on for health, finance, legal, safety, civic, or news content. The rater guidelines hold
YMYL pages to a materially higher standard, and "lowest quality" ratings there are explicitly
tied to potential harm.

Non-negotiables:
- Named author with **relevant** credentials, plus a reviewer where clinical or legal accuracy
  matters. Show both.
- Every factual claim cited to a primary source, dated.
- Visible `datePublished` and `dateModified` matching the markup.
- A published corrections policy and editorial standards page.
- For news: `NewsArticle` markup, an accurate publication date, and no date-bumping without
  substantive revision.
- No medical, financial, or legal claim ships without its citation. If you cannot source it,
  cut it.

---

## 8. Copy production

This skill **specifies** the copy; it does not write it. Hand off:

- `human-writing` — the writing engine (eight laws, WRITE/HUMANIZE/AUDIT, density doctrine).
- `iyara-voice` — Iyara text, and it supersedes brand.md for voice. **Em-dash ban is absolute**
  in Iyara copy, with no override.
- `adarsh-voice` — Adarsh's personal channels. The em-dash ban does not apply there.

Both voice skills carry a fabrication gate: **never invent a specific.** That matters doubly
here, because the highest-value GEO lever is quotations and statistics, and a fabricated
statistic is the exact failure this whole skill exists to prevent. Real numbers with real
sources, or no numbers.

---

## Content quality

Method only; Google publishes no quality score. Check each page for: a named, verifiable author;
first-hand evidence (own data, photos, tests); claims cited to primary sources, dated; a direct
answer to the mapped intent; and something a reader cannot get from the top 10 already.

Google's gen-AI content guide (2026-10-01, DOCUMENTED): fact-check generated titles, meta
descriptions, structured data and alt text, and consider disclosing how content was made. Gen-AI
pages produced at scale without value are scaled content abuse (spam policies, 2026-08-28).

---

## SERP-backwards page-type check

Method adapted from AgriciDaniel/claude-seo seo-sxo (MIT). All thresholds INFERRED.

1. Classify the top 10 results by page type (product, category, comparison, blog post, guide,
   tool, landing page, forum, video).
2. **SERP consensus** on the dominant type: >60% strong, 40-60% mixed, <40% fragmented.
3. Compare your page type to the consensus and grade the mismatch:

| Your page vs SERP | Severity |
|---|---|
| Blog post vs product pages | Critical |
| Blog post vs comparison pages | High |
| Product page vs informational guides | High |
| Guide vs tool results | Medium |
| Same type, different depth or format | Low |

4. Derive user stories from People Also Ask, related searches and ad copy themes ("as a buyer I
   want a price, not an essay"). Each story the page fails is a gap.
5. Fix by changing the page type or the target query; never by keyword tweaks. If consensus is
   fragmented, say so and pick deliberately.

---

## Video SEO

- `VideoObject`: `name`, `thumbnailUrl`, `uploadDate` required; add `duration` and `contentUrl`.
  `creator` was added and `author` is supported (Google update log 2026-09-24, DOCUMENTED).
- Put the video high on a page whose topic is that video; one primary video per page.
- **Chapters** (YouTube timestamps or `Clip` markup) and `SeekToAction` give Google the
  key-moment fields; the markup must match the visible player.
- Publish a transcript on the page; it is crawlable text and serves GEO extraction.
- Keep the video URL fetchable and in the sitemap or discoverable by crawl.
- Thumbnails: a crawlable, stable image URL, not a placeholder.
