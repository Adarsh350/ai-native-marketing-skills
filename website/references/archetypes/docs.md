# Archetype: docs
Two trees stay mandatory here. Fumadocs runs inside both `ui/mobile` and `ui/desktop`; there is no single-tree exemption.

## Pick when / not when
- Pick: product or API documentation, guides, reference, changelog.
- Not: marketing articles (blog-mdx), or a searchable catalogue of records (directory-search).

## Stack ladder (free first, paid opt-in last)
1. Fumadocs on Next.js 16, MDX content in the repo, built-in static search. Free (verify at use). Under `cacheComponents` the stock Orama static route (`export const revalidate = false`) fails the build: serve the index from your own GET route handler that calls a `'use cache'` + `cacheLife('max')` helper (the directive cannot sit in the handler body).
2. OpenAPI-generated reference pages from a spec file. Free.
3. Pagefind for full-text search if the built-in search is too thin. Free.
4. Hosted search (Algolia DocSearch or similar). Opt-in.

## Data model
`content/docs/**/*.mdx` with `meta.json` for ordering and sections. Frontmatter: `title, description, icon?`. Versioned docs as folders only if the product ships versions. Changelog entries as dated MDX.

## Pages & routes (route, schema type, indexable)
- `/docs` landing, TechArticle or WebPage, indexable
- `/docs/[...slug]` TechArticle, BreadcrumbList, indexable
- `/docs/api/[...slug]` generated reference, indexable
- `/changelog` Blog-style list, indexable
- `/llms.txt` and `/llms-full.txt` plain text, linked from robots notes (verify at use); for coding tools and other engines only, Google Search ignores them

## Features (each with done-when)
- Sidebar and breadcrumbs: done when every page is reachable by anchors in the HTML.
- Search: done when it works and results link to real URLs.
- Code blocks with copy: done when the code is in the server HTML and copy is enhancement only.
- "Edit this page" link: done when it points to the real source file path.
- Last-updated date: done when it matches the file history.

## Next 16 notes
- Run the Fumadocs source loader once and import the same page tree into both trees' layouts.
- Mobile and desktop trees each own their layout (sidebar vs drawer); the MDX body renderer is shared.
- Static params from the page tree; async `params` (verify at use).

## Indexability delta
Canonical per page; versioned folders canonicalise to the latest unless intentionally separate. Search result pages are noindex. Heading hierarchy must be intact, since TOC and snippets depend on it.

## Mobile delta
Mobile tree replaces the sidebar with a section drawer, a sticky search entry and a compact TOC sheet. Tables scroll inside their own container; code blocks scroll horizontally without moving the page.

## Free-tier budget
Pure static, search index built at build time; no runtime service needed.

## Quality bar
Every page has a title and description, a task-first intro, working code samples and no dead links; link check runs in the gate.

## Content to request
Product overview, getting-started path, API spec file, versions policy, changelog history, a docs owner.

## Handoff
How to add a page, `meta.json` ordering, search setup, spec update steps, gate report, both trees' layout files.
