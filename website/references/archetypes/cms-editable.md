# Archetype: cms-editable

Recipe for a site whose owner edits text and images without touching code. Pages, data and features only.

## Pick when / not when
- Pick when: the client will update copy, posts or listings themselves, at least monthly.
- Not when: the site changes a few times a year; hand edits through us are cheaper and safer.
- Combines with `blog-mdx`, `portfolio`, `local-business`, `events`.

## Stack ladder (free first, paid opt-in last)
1. Keystatic in git mode: content lives as files in the repo, edits become commits, build-time rendering (verify at use). This is the default.
2. Keystatic cloud mode for editors without GitHub accounts (verify at use; check its current free allowance).
3. Paid or runtime CMS: opt-in only, and a BRIEF exemption with the risk stated in the handoff, because runtime content bypasses the build-time checks.

## Data model
- One Keystatic collection or singleton per content type; fields typed and required, no free-form HTML.
- Images stored in the repo with required alt text and an enforced size cap.
- Each entry has `title`, `slug`, `summary`, `publishedAt`, `draft`.

## Pages & routes (route, schema type, indexable)
| Route | Schema type | Indexable |
|---|---|---|
| `/keystatic` | none | no (noindex, disallowed in robots, auth-gated in production) |
| `/<collection>` | CollectionPage | yes |
| `/<collection>/[slug]` | Article or per type | yes |
| `/<singleton>` (e.g. about) | WebPage | yes |

## Features (each with done-when)
- Editing UI: done when a non-developer edits and previews a page with no terminal.
- Publish flow: done when an edit becomes a commit and a deploy with no manual step.
- Draft state: done when drafts are excluded from pages, sitemap and feeds.
- Editor guardrails: done when required fields, length limits and alt text are enforced in the schema.
- Slop-scan on content: done when the site's `prebuild` runs the slop-scan over editor content and fails the build on a hit.

## Next 16 notes
- Keystatic's admin UI is a route handler plus a client page; keep it outside the marketing layout and out of both trees' public navigation.
- Read content on the server at build time; do not fetch it on the client.
- The freeze check is never in `prebuild`: only the slop-scan runs there, so CMS commits can deploy. The freeze check runs locally before release.
- Editor content committed to the repo is inside the freeze hash (every tracked file outside the gate's excluded paths is hashed, content markdown and JSON included), so a CMS commit fails `--check-freeze` until the gate is re-run. That is why the check stays out of `prebuild`. Editor content is never exempt from the slop-scan.

## Indexability delta
- Admin routes noindex and blocked in robots; confirm the admin path is not in the sitemap.
- Sitemap and feeds regenerate from content at build, with `lastModified` from the entry.
- Editors cannot set canonical or robots fields unless the brief says so.

## Mobile delta
- Editors work on desktop; the mobile tree only needs the rendered output correct for long editor-written text (wrapping, no overflow from long words or tables).
- Check a worst-case entry (very long title, no image) on the mobile tree.

## Free-tier budget
- Git mode costs nothing beyond the host; each edit triggers a build, so count builds per month against the host limit (verify at use).
- Cloud mode limits (seats, projects) must be checked at use.

## Quality bar
- Worst-case entry renders cleanly on both trees.
- A deliberately sloppy test entry is caught by the prebuild slop-scan.
- Alt text, title and summary are required; the build fails without them.
- Admin cannot be reached anonymously in production.

## Content to request
- Who edits, and their GitHub or email access.
- The list of editable content types and which fields they own.
- Editorial rules: tone, length, image sizes, who approves.
- An example of three real entries to seed the content.

## Handoff
- Give editors a one-page how-to: log in, edit, preview, publish, undo.
- State that the slop-scan can block a publish and what its messages mean.
- Record whether any runtime CMS exemption was used, with the risk.
- List where content files live and how to roll back an edit.
