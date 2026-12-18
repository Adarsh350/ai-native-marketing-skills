# Structured data (P7)

Format: **JSON-LD in `<head>` or `<body>`**, server-rendered. Google supports Microdata and
RDFa too; do not use them for new work.

Everything below is DOCUMENTED at `developers.google.com/search/docs/appearance/structured-data`.
The auditor's `SD.*` findings map to this file.

---

## 1. The three rules that prevent every common failure

1. **Markup must describe what a user can actually see on the page.** Invisible or contradictory
   markup is a spam-policy issue, not a technical one. `Review` markup for reviews that are not
   displayed is the classic version.
2. **Required properties are per-type, and several important types have none.** Do not invent
   requirements. See the table.
3. **Server-render it.** Merchant listing markup **must** be in the initial HTML. Anything
   injected by a tag manager depends on the render queue and on GTM firing for Googlebot.

---

## 2. Required properties by type

Empty list = **Google documents no required properties for this type.** That is a real answer,
not missing data.

| Type | Required | Notes |
|---|---|---|
| `Article` / `NewsArticle` / `BlogPosting` | *(none)* | Google recommends `headline`, `image`, `datePublished`, `dateModified`, `author`. Recommended ≠ required. |
| `Organization` | *(none)* | `sameAs`, `logo`, `name`, `url`, `address` influence knowledge panels and logos. |
| `WebSite` | `name`, `url` | |
| `BreadcrumbList` | `itemListElement` | Each item needs `position` + `name` + `item` (last item's `item` optional). |
| `LocalBusiness` | `name`, `address` | Add `openingHoursSpecification`, `geo`, `telephone`, `priceRange`. Use the most specific subtype. |
| `Product` | `name` | Plus `image` and `offers` for a **merchant listing**; plus `review`/`aggregateRating` for a review snippet. |
| `ProductGroup` | `name` | For variant families; use `hasVariant` + `variesBy`. |
| `Offer` | `price`, `priceCurrency` | `price` must be **> 0** for merchant listings. `availability` strongly recommended. |
| `Event` | `name`, `startDate`, `location` | `location` is `Place` (physical) or `VirtualLocation` (online). |
| `Recipe` | `name`, `image` | `recipeIngredient`, `recipeInstructions`, `cookTime` for full eligibility. |
| `VideoObject` | `name`, `thumbnailUrl`, `uploadDate` | `duration` + `contentUrl` for key moments and video indexing. Google update log 2026-09-24: `creator` added, `author` supported, `interactionStatistic` types clarified (DOCUMENTED). |
| `JobPosting` | `datePosted`, `description`, `hiringOrganization`, `jobLocation`, `title` | `validThrough` strongly recommended; expired postings must be removed. |
| `SoftwareApplication` | `name`, `offers`, `aggregateRating` | Unusual: the rating is genuinely required here. |
| `Course` | `name`, `description`, `provider` | `CourseInstance` for the carousel. |
| `Review` | `author`, `itemReviewed`, `reviewRating` | `itemReviewed` may be omitted when nested in the reviewed entity. |
| `AggregateRating` | `itemReviewed`, `ratingValue`, **one of** `ratingCount`/`reviewCount` | Same nesting exemption for `itemReviewed`. |
| `ProfilePage` | `mainEntity` | For creator/author profiles. |
| `Dataset` | `name`, `description` | |
| `QAPage` | `mainEntity` | User-generated Q&A with one question and multiple answers. **Not** an FAQ page. Property tables updated 2026-03-24; re-check before quoting required properties. |
| `DiscussionForumPosting` | `author`, `datePublished`, **one of** `text`/`image`/`video` | For genuine forum content only. Property table updated 2026-03-24; re-check before quoting required properties. |
| `Quiz` | `hasPart` | Education Q&A. |
| `MathSolver` | `mathExpression` | |
| `EmployerAggregateRating` | `itemReviewed`, `ratingValue` | |

### schema.org 30.1 Product vocabulary (2026-09-16)
Valid schema.org terms, none of which carries a Google rich result; add only where the data is real, and never report their absence as a defect:
- **EU Digital Product Passport** (in-scope products only): `hasDigitalProductPassport` (class `DigitalProductPassport`) on `Product` and `Offer`; certification subtypes `EnvironmentalProductDeclaration` and `DeclarationOfConformity`.
- **Retail feed data** on `Product`: `consumerNotice`, `isOftenBoughtWith`, `specification`, `authorizedRepresentative`, `importer`, `recycledContentPercentage`, `substanceOfConcern`. On `Offer`: `itemPopularity`, and `MaximumRetailPrice` as a `priceType` value on the `UnitPriceSpecification` in `Offer.priceSpecification`.
The ecommerce validator does not gate on property names, so these pass without a code change. (source: https://schema.org/docs/releases.html, 2026-09-16)

### Nesting exemption
Properties in `NESTED_EXEMPT` (currently `itemReviewed`) may be omitted when the node sits
inside its parent — a `Review` inside a `Product` does not need to restate what it reviews.
The auditor implements this; do not report it as missing.

---

## 3. Retired and removed rich results

**These are still valid schema.org and still machine-readable.** Report them **INFO**. Never
bill their removal as a fix, and never claim adding them lifts AI citation.

| Type | What happened | Date |
|---|---|---|
| `FAQPage` | Deprecation notice, then feature and docs removed | notice 2026-05-08, removed 2026-06-15 |
| `HowTo` | Rich result removed from desktop and mobile | 2023-09-14 |
| `SearchAction` (sitelinks searchbox) | Feature removed | 2024-11-29 |
| `SpecialAnnouncement` | Deprecation banner, then docs removed | banner 2025-06-12, docs removed 2025-09-09 |
| `ClaimReview` | Fact-check rich result removed | banner 2025-06-12, docs removed 2025-09-09 |
| `VehicleListing` | Removed | banner 2025-06-12, docs removed 2025-09-09 |
| `EstimatedSalary` | Removed | banner 2025-06-12, docs removed 2025-09-09 |
| `LearningVideo` | Removed | banner 2025-06-12, docs removed 2025-09-09 |
| `Course Info` | Removed | banner 2025-06-12, docs removed 2025-09-09 |
| `PracticeProblem` | Docs removed | 2026-01-06 |

Dates: Google update log, developers.google.com/search/updates (DOCUMENTED; checked 2026-10-16
via the research pass in `evidence.md`). Only `PracticeProblem` falls in January 2026.

`SearchAction` is the one worth actually deleting — it did nothing but describe a removed
feature. The rest carry semantic value for any consumer that reads schema.org.

**Iyara exception:** `FAQPage` is kept deliberately on iyaralabs.com. That is logged policy.
Report INFO, leave it alone, and do not "clean it up."

---

## 4. Baseline by site type

**Every site**: `Organization` (with `sameAs` to real profiles, `logo`, `url`, contact),
`WebSite`, `BreadcrumbList` on anything below the top level.

| Site type | Add |
|---|---|
| Blog / publisher | `Article`/`BlogPosting` with a real `author` (a `Person` with `sameAs`, not a string), `datePublished`, `dateModified`, `image` |
| Local business | `LocalBusiness` subtype + `address` + `openingHoursSpecification` + `geo`; one node per location |
| E-commerce | `Product` + `Offer` (+ `ProductGroup`/`hasVariant` for variants), `AggregateRating` only if reviews are on the page |
| SaaS | `SoftwareApplication` (needs `aggregateRating`), `Organization`, `Product` for plans |
| Services | `Service` + `Organization`; `Offer` where prices are shown |
| Events | `Event` per event, real `startDate`/`endDate`, `Place` or `VirtualLocation` |
| Recruiting | `JobPosting` with `validThrough`; remove expired postings promptly |
| Video | `VideoObject` with `thumbnailUrl`, `uploadDate`, `duration`, `contentUrl` |

Do not add a type "because it might help." Every node is a claim you have to keep true.

---

## 5. `sameAs` and entity association

`Organization.sameAs` is the documented mechanism for associating social and review profiles
with the entity. Use it: LinkedIn, X, YouTube, Crunchbase, the review platforms the business
actually uses. Same for `Person.sameAs` on author nodes.

This is also the single cheapest thing that helps entity resolution across search and AI
surfaces. It costs nothing and it is verifiable.

**Knowledge panels** can be *claimed* (via YouTube, Search Console, X, or Facebook) only if one
already exists. Claiming does not create one, and after verification you can only *suggest*
changes. Wikipedia/Wikidata as knowledge-graph inputs is **INFERRED**, not documented — do not
sell it as a mechanism, and do not sell Wikipedia page creation at all (see `authority.md`).

---

## 6. `@graph` and node structure

Use `@graph` to express one connected entity model per page instead of five disconnected
blocks: `Organization` ← `WebSite` ← `WebPage` ← `Article` ← `Person`, joined by `@id`.

- `@graph` itself is an **untyped container**. Its children are top-level nodes, not nested
  ones, so the nesting exemption does not apply to them. The auditor's `flatten_jsonld`
  implements this distinction.
- Give every reusable entity a stable `@id` (e.g. `https://example.com/#organization`) and
  reference it rather than repeating it.
- Duplicate `Organization` nodes across templates with slightly different values is the most
  common structured-data mess. One `@id`, one definition, referenced everywhere.

---

## 7. Validation

Two tools, two different questions. Run both.

| Tool | Answers |
|---|---|
| **Rich Results Test** | "Is this eligible for a Google rich result?" Only checks Google-supported types. |
| **Schema Markup Validator** (validator.schema.org) | "Is this valid schema.org?" Catches syntax and vocabulary errors Google's tool ignores. |
| **GSC → Enhancements** | What Google actually parsed on the live site, at scale. The only one that reflects reality. |

Order of trust: GSC > Rich Results Test > Schema Validator > the auditor's static check.

A page passing the Rich Results Test is **eligible**, not guaranteed. Rich results are awarded,
not owed. Say this in the deliverable or the client will read "valid" as "we will get stars."

---

## 8. Structured data and AI answers

Google's own statement: **no special schema.org structured data is needed to appear in AI
Overviews or AI Mode**, and no new machine-readable files are required.

So: add structured data because it earns rich results, describes entities correctly, and is
cheap to maintain. **Do not attach an AI-citation lift claim to it.** "Schema gives 30-40%
higher AI visibility" is on the `evidence.md` kill-list, item 34, because no study supports it.

The honest, defensible version: markup makes facts unambiguous to any machine reader, which is
plausibly useful and definitely not harmful. That is an INFERRED benefit and should be labelled
as one.

---

## Review snippets: incentivised reviews

Google review-snippet guideline, 2026-07-24 (DOCUMENTED: Search Central review-snippet doc +
update log; confirmed 2026-10-16): do not mark up fake reviews or **undisclosed incentivised
reviews**, on the page or in the structured data. The stated risk is a manual action: the markup
on the affected page is ignored (stars lost; the page can still rank). No enforcement wave reported.

- Mark up only reviews a user can see on the page (rule 1 above), from real customers.
- A review given in exchange for a discount, gift or payment must be disclosed on the page. If it
  cannot be, leave it out of `Review` / `AggregateRating`.
- Never copy third-party platform reviews into your own markup unless you display them.
- Audit step: compare `reviewCount` / `ratingValue` in the JSON-LD to what renders. A mismatch
  is the first thing to fix. Check GSC → Security & Manual Actions before diagnosing lost stars.

## Next.js App Router JSON-LD component

Adapted from sickn33/agentic-awesome-skills schema-markup-generator (2026-10-31). Render JSON-LD through one component that escapes `<` so injected text cannot close the script tag:

```jsx
export function JsonLd({ data }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
```

Render it in the server component for the page, not client-side, so the markup is in the initial HTML.
