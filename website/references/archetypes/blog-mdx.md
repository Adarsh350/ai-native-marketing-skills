# Archetype: blog-mdx

## Pick when / not when
- Pick: publishing articles, news or a journal as files in the repo.
- Not: the client edits without Git (use `cms-editable.md` on top), or reference docs (docs).

## Stack ladder (free first, paid opt-in last)
1. Next.js 16 with MDX files compiled at build (`next-mdx-remote` or `@next/mdx`, verify at use). Free.
2. Reading time, heading anchors and related posts via small local helpers. Free.
3. Newsletter signup: Server Action to a free-tier provider (verify at use). Opt-in.
4. Comments or search services. Opt-in; Pagefind (see `directory-search.md`) is the free default.

## Data model
Frontmatter: `title, description, slug, date, updated, author, tags[], cover, draft`. `authors[]` and `tags[]` as typed modules. Drafts excluded from build output and sitemap.

## Pages & routes (route, schema type, indexable)
- `/blog` Blog + ItemList, indexable (page 1)
- `/blog/page/[n]` paginated, indexable, self-canonical
- `/blog/[slug]` BlogPosting with author and dates, indexable
- `/blog/tag/[tag]` CollectionPage, indexable only with at least 3 posts
- `/authors/[slug]` ProfilePage, indexable
- `/feed.xml` RSS, linked in head

## Features (each with done-when)
- MDX rendering: done when code, tables and callouts render server-side with no client JS for plain posts.
- Table of contents: done when it is built from headings and anchors work without JS.
- RSS: done when the feed validates and lists the latest posts with full text or a summary.
- Related posts: done when links are anchors chosen by shared tags.
- Charts in posts: use a dataviz skill if one is installed; otherwise a plain accessible table or inline SVG.

## Next 16 notes
- Dynamic `params` are async in Next 16; await them (verify at use).
- Compile MDX in the Server Component; keep custom MDX components server by default.
- Drafts gate on `draft` flag plus `NODE_ENV`, never by deleting files.

## Indexability delta
`datePublished` and `dateModified` must match visible dates, and `dateModified` moves only for a substantial content change (Google: never refresh a date to look fresh). Pagination uses real anchors and self-canonicals, not a canonical to page 1. Thin tag archives get noindex until populated.

## Mobile delta
Mobile article reader: tighter measure, sticky progress, share via the native share sheet, TOC in a bottom sheet. Same body content as desktop.

## Free-tier budget
Static generation keeps runtime cost at zero; image optimisation counts against Hobby limits (verify at use). Vercel Hobby is for non-commercial personal use; client and business sites need Pro or the client's own account.

## Quality bar
Every post has an author, a date, a real description and no AI-filler openings; slop-scan passes on the MDX content, not just components.

## Content to request
Five to ten launch posts or a content calendar, author bios, topics to own, a house style note, newsletter provider choice.

## Handoff
How to add a post, frontmatter schema, draft workflow, feed URL, gate report.
