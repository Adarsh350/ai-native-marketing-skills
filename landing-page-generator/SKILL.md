---
name: "landing-page-generator"
description: "Writes the conversion copy for landing pages, homepages and campaign pages using proven frameworks (AIDA, PAS, BAB, 4Ps), plus comparison and alternative page copy and an SEO meta and structured-data checklist. Use for the words of a landing page, marketing page, homepage, lead capture page or promo page, or to test copy variants. The page build itself (layout, components, styling, performance) belongs to the `website` skill."
metadata:
  priority: 72
  promptSignals:
    phrases:
      - landing page
      - marketing page
      - homepage
      - hero section
      - lead capture
      - conversion page
      - promo page
      - build a page for
      - create a landing
    minScore: 4
---

# Landing Page Generator

> **Stop:** a landing page or homepage is a `website` job. Invoke `website` and load `website/references/taste-floor.md` first. From this skill take only the copy: the four frameworks (AIDA, PAS, BAB, 4Ps in `references/copy-frameworks.md`) and `references/comparison-pages.md`; do not copy any component, class list, variant list, layout, proof, badge or pricing pattern, or performance target from this file.

Write high-converting landing page copy from a product description: proven frameworks, SEO meta and structured data. Not lorem ipsum; actual copy that converts.

**Output:** copy variants for COPY.md + SEO meta; the build and its performance targets come from `website`

---

## Core Capabilities

- Copy frameworks (AIDA, PAS, BAB, 4Ps) and headline and CTA formulas, applied to the page's IA visitor questions
- Comparison and alternative page copy
- SEO meta and structured-data checklist

Layout, sections, styling, pricing, proof and performance belong to `website`; this skill supplies words, not components.

---

## Copy Workflow

1. **Gather inputs**: product name, tagline, audience, pain point, key benefit, pricing tiers and copy framework (trigger format below). Ask only for missing fields.
2. **Voice** (recommended): if the user has existing brand content, use `human-writing` to extract a voice profile and let it pick the framework:
   - formal + professional: **AIDA**
   - casual + friendly or casual + conversational: **BAB**
   - professional + authoritative: **PAS**
   - a promise that needs its proof stated: **4Ps**
3. **Write the copy** with the chosen framework, one section per IA visitor question (heading states the claim, first sentence carries the fact), matching the voice profile.
4. **Validate against the SEO checklist** below; fix gaps inline.
5. **Hand the copy to `website`** (COPY.md) for the build.

---

## Triggering This Skill

```
Product: [name]
Tagline: [one sentence value prop]
Target audience: [who they are]
Key pain point: [what problem you solve]
Key benefit: [primary outcome]
Pricing tiers: [free/pro/enterprise or describe]
Copy framework: AIDA | PAS | BAB | 4Ps
```

---

## Copy Frameworks

**PAS (Problem → Agitate → Solution)**
- H1: Painful state they're in
- Sub: What happens if they don't fix it
- CTA: What you offer
- *Example — H1:* "Your team wastes [N] hours a day on manual reporting" / *Sub:* "Every hour spent on spreadsheets is an hour not closing deals. Your competitors are already automated." / *CTA:* "Automate your reports in [M] minutes"

**AIDA (Attention → Interest → Desire → Action)**
- H1: Bold attention-grabbing statement → Sub: Interesting fact or benefit → Features: one in depth, then one line per item; proof = named quote → CTA: Clear action

**BAB (Before → After → Bridge)**
- H1: the after state, stated as a claim → Sub: "Here's how [product] bridges the gap" → Features: How it works (the bridge; one in depth, then one line each)

**4Ps (Promise → Picture → Proof → Push)**
- H1: the promise as a claim → Sub: the picture of life after → Proof: a named quote first (TF §1) → CTA: the push

---

## SEO Checklist

- [ ] `<title>` tag: primary keyword + brand (50–60 chars)
- [ ] Meta description: benefit + CTA (150–160 chars)
- [ ] OG image: 1200×630px with product name and tagline
- [ ] H1: one per page, includes primary keyword
- [ ] Structured data: FAQPage, Product, or Organization schema
- [ ] Canonical URL set
- [ ] URL slugs and file names use hyphens (`summer-clothing`), never underscores or unseparated words (source: https://developers.google.com/search/docs/crawling-indexing/url-structure, 2026-10-23)
- [ ] Image alt text on all `<Image>` components
- [ ] robots.txt and sitemap.xml configured
- [ ] Core Web Vitals per TF §9.7 (desktop) and MN §7 (mobile)
- [ ] Mobile viewport meta tag present
- [ ] Internal linking to pricing and docs

> **Validation step:** Before handing off, verify every checklist item above is satisfied. Fix any gaps inline.

---

## Performance and Common Pitfalls

Performance budgets, hero image loading (`loading="eager"` plus `fetchPriority="high"`, `preload` only per `website/references/media.md` §6) and mobile bundle (≤170KB gzipped first-load JS, `website/references/mobile-native.md` §7) live in `website`. Copy pitfalls: a vague CTA (name the action; the offer goes in the primary button label only, TF §6) and no visible primary button on a 390px first screen.

---

## Next.js 16.4+ Notes (2026-10)

- **Security first:** pin `next` to `>=16.4.1` (or `>=15.5.28` on 15.x). Those releases fix critical unauthenticated RCE (`use cache` functions returning typed arrays; Image Optimization with SVG files) and a high-severity Server Actions DoS. Flag any older version in the project. (source: https://github.com/vercel/next.js/releases/tag/v16.4.1, 2026-10-14)
- **Cache Components is the recommended model** and `create-next-app` enables it by default. For new scaffolds set `cacheComponents: true` and `partialPrefetching: true` in `next.config.ts`; use `'use cache'` with `cacheLife` for cached components instead of implicit App Router caching. It becomes the default in Next 17. (source: https://nextjs.org/blog/next-16-4, 2026-10-06)
- **Static guard for marketing pages:** `export const ensureStatic = 'navigation'` (other values: `'shell'`, `'prefetch'`) fails the build if dynamic content enters the page or layout. Use `'navigation'` on a landing page or root layout to block accidental request-time rendering; `navigation()` defers heavy cached sections to a real navigation; `prefetch()` excludes shell content from the initial prefetch. (source: https://nextjs.org/blog/next-16-4, 2026-10-06)
- **Bundle audits:** `npx skills add vercel/next.js --skill next-bundle-optimizer` plus the interactive `next analyze` (saved snapshots, critical-path filter, `next analyze export`; requires Turbopack, default since Next 16). `lazy()` defers nothing if any other module statically imports the same target. (source: https://nextjs.org/blog/ship-less-javascript-with-ai, 2026-10-28)
- **Prefetch tuning:** the `next-partial-prefetching-optimizer` skill (Next 16.4). `prefetch={true}` on every visible card multiplied requests 2.9x in v0; trigger it on hover, focus or touch instead. (source: https://nextjs.org/blog/improving-navigation-experience-in-v0-with-nextjs-16-4, 2026-10-16)
- **Scaffolding (canary, not stable):** 16.5.0-canary.32 makes `create-next-app` always use the App Router and drops the router prompt. Keep passing `--app` explicitly so older versions still work. (source: https://github.com/vercel/next.js/releases, 2026-10-29)
- **`'use cache'` exports (canary 16.5.0-canary.28):** non-function exports from `'use cache'` files are not available to Client Components; export only functions. (source: https://github.com/vercel/next.js/releases, 2026-10-26)

---

## Modern CSS and Tailwind Notes

- **Tailwind v4.3+:** prefer the `scrollbar-*` utilities (scrollbar-width, scrollbar-color, scrollbar-gutter) over hand-written `::-webkit-scrollbar` CSS; `zoom-*` and `tab-*` utilities also exist. (source: https://tailwindcss.com/blog/tailwindcss-v4-3, 2026-05-08)
- **Dark mode images (Safari 27+):** `light-dark()` accepts images, e.g. `background-image: light-dark(url(day.png), url(night.png))`; `image(<color>)` makes a solid color a sized, positioned, clipped image layer. Keep a fallback (media-query or class-based swap) for browsers without support. (source: https://webkit.org/blog/18325/webkit-features-for-safari-27-0/, 2026-09-17)
- **Styleable select (Safari 27+):** `appearance: base-select` with `::picker-icon`, `::checkmark` and `<selectedcontent>` lets pricing-toggle or plan dropdowns match the design with a real form control. Keep the native select as the fallback for older browsers. (source: same, 2026-09-17)
- **Selected text (Safari 27.2+):** style it with `::field-content`; `::picker-icon` stays visible without `<selectedcontent>`. Keep the native fallback. (source: https://webkit.org/blog/18515/webkit-features-for-safari-27-2/, 2026-10-26)

---

## Honest-Copy Gate and Section Plan

Before coding: list every section with its one job and drop any section without one. Never invent testimonials, customer logos, user counts, ratings or awards; use a clearly marked placeholder (`[REAL QUOTE NEEDED]`) and say what is missing. Before handoff, check the page at 375px, 768px and 1440px by rendering it, not by reading code. (adapted from sickn33/agentic-awesome-skills `landing-page`, 2026-10-31)

## Free Tools and Quiz Lead Magnets

For lead-gen pages built around a calculator, scoping tool or quiz, see [references/landing-page-patterns.md](references/landing-page-patterns.md) (Free Tool Concepts, Shareable Generator Design).

---

## Comparison and Alternative Pages

Website jobs: use only the copy in comparison-pages.md; layout and styling follow TF.

For `X vs Y`, `X alternative` and `X alternatives` pages, use the four formats, section orders and modular competitor-data approach in [references/comparison-pages.md](references/comparison-pages.md) (adapted from alirezarezvani/claude-skills/marketing-skill/skills/competitor-alternatives).

---

## Related Skills

- **human-writing** — voice analysis and copy quality for all landing page text
- **ui** (taste-skill mode) — design token and visual direction guidance
- **website** — owns landing-page builds; its taste floor replaces the ui soft-skill layer
- **ui** (impeccable mode) — pre-delivery quality gate for code and copy
