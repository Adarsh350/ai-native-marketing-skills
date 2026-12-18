# Archetype: multilang

Recipe for a site served in two or more locales, Arabic/English being the common pair. Pages, data and features only; look and feel come from the brief and tokens.

## Pick when / not when
- Pick when: the brief names 2+ languages, an Arabic-market client, or locale-specific URLs for search.
- Not when: one language plus a translate widget, or a machine-translated afterthought. Then ship single-locale.
- Combines with any other archetype; this one adds the locale layer on top.

## Stack ladder (free first, paid opt-in last)
1. `next-intl` with locale-prefixed routes, wired through `proxy.ts` (Next 16 name for middleware) (verify at use).
2. Plain JSON message files per locale, committed to the repo.
3. Paid, opt-in only: a translation-management service, if the client already owns one.

## Data model
- `messages/<locale>.json`: one flat-ish namespace per page, identical key sets across locales.
- A `locales` list with `defaultLocale`, `dir` (ltr/rtl) and a human label per locale.
- Slugs: translated per locale only when COPY.md supplies them; otherwise the same slug.

## Pages & routes (route, schema type, indexable)
| Route | Schema type | Indexable |
|---|---|---|
| `/[locale]` | Organization + WebSite | yes |
| `/[locale]/<page>` | per page archetype | yes |
| `/` (no locale) | none | `x-default`: a language chooser (or drop the prefix for the default locale so `/` is that locale's home; never serve it in place as a copy of `/en`, and never redirect by `Accept-Language` or IP) |
| `/[locale]/404` | none | no |

Every locale tree exists for both the mobile and desktop trees; locale never changes which tree serves.

## Features (each with done-when)
- Locale routing through `proxy.ts`: done when every locale lives on its own subdirectory URL, `/` is crawlable without a redirect (Googlebot sends no `Accept-Language`), and a visitor's stored choice may redirect `/` only after they picked it. Offer a "view in <language>" banner instead of auto-redirecting (`../indexability.md` §3).
- Switcher: done when it links to the same page in the other locale, not the homepage, and works without JS.
- `hreflang`: done when each page lists every locale plus `x-default`, reciprocal on both sides.
- Sitemap: done when each entry carries `alternates.languages` for all locales.
- RTL: done when the page mirrors correctly using logical properties only (see Mobile delta).
- Copy: done when COPY.md has one section per locale, written by `human-writing`, and no string is hardcoded in components.

## Next 16 notes
- Read the active locale in Server Components with `import { lang } from 'next/root-params'` when the root segment is `[lang]`, instead of threading a prop down; it is not available in route handlers or Server Actions there, so pass the locale explicitly in those (verify at use).
- Set `<html lang dir>` in the root layout from the locale, never client-side.
- Statically generate each locale with `generateStaticParams`; keep `proxy.ts` matcher excluding assets and `_next`.
- Dates, numbers and plurals go through the `next-intl` formatters, not hand-built strings.
- Language-switch and footer legal links get `prefetch={false}`. Through a rewrite-based locale, their segment prefetch 404s and fails R04.
- Localised 404, the next-intl way: put `not-found.tsx` inside `app/[locale]/` (it renders with that locale's messages), add `app/[locale]/[...rest]/page.tsx` that only calls `notFound()` so unknown paths under a locale reach it, and call `notFound()` in `i18n/request.ts` for an unknown locale. Paths the `proxy.ts` matcher skips (assets, `_next`) carry no locale and fall to `global-not-found.tsx` (build.md), which stays in the default language.

## Indexability delta
- `<link rel="alternate" hreflang>` in metadata `alternates.languages`, with `x-default` pointing at the default locale.
- Canonical is self-referential per locale; never canonical one locale to another.
- Open Graph `locale` and `alternateLocale` set per page; JSON-LD `inLanguage` set.
- Sitemap `alternates.languages` mirrors the on-page hreflang exactly; mismatches fail the check.

## Mobile delta
- Use logical properties everywhere: inline-start/end margin and padding, `text-align: start`, `inset-inline-*`; in Tailwind use `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`. No `left`/`right` for layout.
- Directional icons (arrows, chevrons) flip under RTL; logos, media controls and numerals do not.
- Mixed-direction strings (English brand inside Arabic) get `dir="auto"` or an isolate wrapper.
- Check the mobile tree separately in RTL at 390 wide; gestures and swipe directions follow the writing direction.

## Free-tier budget
- No runtime cost: messages bundled at build. Extra locales multiply build time and page count; budget ~1x build time per locale (verify at use).
- Vercel Hobby only for the operator's own non-commercial sites; client and agency sites go on Pro or the client's account.

## Quality bar
- Zero untranslated keys: a script diffs key sets across locales and fails on any gap.
- RTL screenshots at 390 and 1440 pass the same critique as LTR.
- Every locale scores on the slop-scan separately; translated copy is not exempt.
- hreflang round-trip check passes on all page pairs.

## Content to request
- Final copy per locale from the client or a named translator, or approval to draft and have it reviewed by a native reader.
- Locale list, default locale, and preferred URL form (prefix always vs default unprefixed).
- Proper-noun and glossary decisions (brand names, product terms).
- Locale-specific proof (testimonials, addresses, phone formats).

## Handoff
- List locales, default, and the URL scheme.
- Say who reviewed each non-default locale; if nobody, mark it unreviewed.
- Document how to add a locale: message file, locales entry, COPY.md section, sitemap check.
- Note the `proxy.ts` matcher and any `next/root-params` limits hit.
