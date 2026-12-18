# Archetype: portfolio

## Pick when / not when
- Pick: a person or small studio whose case studies are the product.
- Not: a services firm leading with offers (marketing), or a store (ecommerce).

## Stack ladder (free first, paid opt-in last)
1. Next.js 16, MDX case studies in the repo, `next/image`. Free.
2. Media from CC0 or client-supplied assets with an ASSETS.md row each. Free.
3. Contact via Server Action plus `mailto`. Free.
4. Hosted video (Mux or similar) only if files exceed the repo budget. Opt-in.

## Data model
`projects[]` (slug, title, client, year, role, summary, outcome, media[], credits, links), `services[]`, `about`, `press[]`. Frontmatter validated by a schema at build.

## Pages & routes (route, schema type, indexable)
- `/` Person or Organization + WebSite, indexable
- `/work` CollectionPage with ItemList, indexable
- `/work/[slug]` CreativeWork (or Article), indexable
- `/about` ProfilePage, indexable
- `/contact` ContactPage, indexable

## Features (each with done-when)
- Case study template: done when it has problem, role, process, outcome with at least one measurable or concrete result.
- Project index with filter by discipline: done when each filter state is a real URL query rendered server-side.
- Next/previous project: done when links are crawlable anchors.
- Media gallery: done when every image has real alt text and dimensions.

## Next 16 notes
- `generateStaticParams` over MDX slugs; MDX compiled at build, not at request.
- Large media via `next/image` remote patterns, never raw `<img>` above the fold without dimensions.

## Indexability delta
Case study text must be in HTML, not only inside a media viewer or lightbox. Gallery lightboxes are progressive enhancement over plain linked images.

## Mobile delta
Mobile work index is a single-column card feed with full-bleed media; case studies use sectioned scroll with a back affordance, not the desktop grid.

## Free-tier budget
Repo-hosted media under the host's bandwidth and size limits (verify at use); Vercel Hobby only for the operator's own non-commercial sites, client and agency sites go on Pro or the client's account; big video moves to a host.

## Quality bar
Each project says what the person actually did; no filler projects; client names only with permission; Core Web Vitals pass with media loaded.

## Content to request
Three to eight projects with role, result and permission to show; headshot; bio facts; services offered; press or awards with links.

## Handoff
How to add a project (copy one MDX file), media rules and sizes, the ASSETS.md log, gate report.
