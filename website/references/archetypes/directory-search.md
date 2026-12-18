# Archetype: directory-search

Recipe for a browsable, searchable directory of many records (members, suppliers, providers, resources). Pages, data and features only.

## Pick when / not when
- Pick when: 50 to roughly 20,000 records, each worth its own page, found by browse or search.
- Not when: under ~30 records (a simple list page does it) or records that change by the minute (needs a live database; flag as a BRIEF exemption).
- Combines with `listings-map`, `local-business`, `multilang`.

## Stack ladder (free first, paid opt-in last)
1. Static pages built from a JSON/Markdown dataset, with Pagefind for client-side search, indexed at build (verify at use).
2. Filter facets computed at build into static, crawlable category pages.
3. Paid, opt-in only: hosted search, when the dataset outgrows a static index or needs typo-tolerance beyond Pagefind.

## Data model
- Record: stable `id`, `slug`, `name`, `summary`, `category[]`, `location?`, `tags[]`, `updatedAt`, plus archetype-specific fields.
- Category: `slug`, `name`, `description` (real copy, not filler).
- Slugs never change once published; renames add a redirect.

## Pages & routes (route, schema type, indexable)
| Route | Schema type | Indexable |
|---|---|---|
| `/directory` | CollectionPage + ItemList | yes |
| `/directory/page/[n]` | CollectionPage | yes, self-canonical, n>1 |
| `/directory/[category]` | CollectionPage | yes |
| `/directory/[category]/page/[n]` | CollectionPage | yes |
| `/directory/[slug]` | per record (Organization, Person or Product) | yes |
| `/search?q=` | none | no (noindex) |

## Features (each with done-when)
- Pagination as real URLs: done when page 2+ is reachable by plain `<a href>` with no JS and each page has unique title and canonical.
- Search: done when Pagefind returns results for a name, a category and a typo in under a second, and the page still lists records without JS.
- Facet filters: done when each facet value that matters for search has its own static URL; ad-hoc combinations stay client-side and noindex.
- Empty and zero-result states: done when they offer a next step, not a dead end.
- Record page: done when it has one H1, structured data, and links to siblings in its category.

## Next 16 notes
- Fully static generation via `generateStaticParams`; pass `ensureStatic` where the route is purely static (verify at use).
- Run the Pagefind index as a post-build step into `public/pagefind/`; that folder is excluded from the freeze hash.
- Load the search UI on interaction, not on first paint; keep it out of the initial bundle.

## Indexability delta
- Sitemap lists every record and every category/pagination URL, split into multiple sitemaps past 50,000 URLs.
- Do not canonical paginated pages to page 1; each page canonicals to itself.
- `rel=next/prev` is optional; crawlable links are what matter.
- Thin records (no unique content) are noindex or not published.

## Mobile delta
- Search is a full-screen sheet on the mobile tree with the keyboard-safe input; results are tap-sized rows.
- Filters live in a bottom sheet, with the applied count stated in the filter button text ("Filters (3)"); pagination becomes a Load more link that still points at a real next-page URL.

## Free-tier budget
- Pagefind index is static files; a 10k-record directory is a few MB of fragments, loaded lazily (verify at use).
- Build time grows with record count: watch the host's build-minute and page-count limits before promising 20k pages.

## Quality bar
- Every record URL returns 200 and appears in the sitemap.
- No two pages share a title or meta description.
- Search works with JS blocked for the listing, and with JS on for the query.
- Slop-scan clean, including auto-generated record copy; templated sentences repeated across records fail it.

## Content to request
- The dataset in CSV/JSON with the fields above, and who owns updating it.
- Category list with a real description for each.
- Rules for which records may be listed, and takedown contact.
- Any claims or ratings, with proof (see PROOF rows).

## Handoff
- Document the dataset shape and the import/refresh command.
- State record count, page count and build time.
- Explain how to rebuild the Pagefind index and how to add a category.
- Note anything left client-side-only and therefore not indexed.
