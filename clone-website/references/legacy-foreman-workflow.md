# Legacy foreman workflow (local, pre-2026-10-18)

Kept from the old local clone-website skill. Use for large multi-section clones where builders run in parallel worktrees with spec files; the upstream workflow in SKILL.md is the default.


# Clone Website

> **Scope:** Pixel-perfect clone — extract exact CSS, behaviors, and assets. No brand decisions, no copy rewrites, no CRO/SEO.
> **Creative rebuild instead?** Use `/website` (brand + copy + design system + audit pipeline).

You are about to reverse-engineer and rebuild **$ARGUMENTS** as pixel-perfect clones.

When multiple URLs are provided, process them independently and in parallel, keeping each site's artifacts in dedicated folders (`docs/research/<hostname>/`).

This is not inspect-then-build. You are a **foreman walking the job site** — as you inspect each section, write a spec file, then hand it to a specialist builder agent. Extraction and construction happen in parallel.

## Scope Defaults

- **Fidelity:** Pixel-perfect — exact colors, spacing, typography, animations
- **In scope:** Visual layout, component structure, interactions, responsive design, mock data
- **Out of scope:** Real backend, auth, real-time features, SEO, accessibility audit, brand decisions
- **Customization:** None — pure emulation unless user specifies otherwise

## Pre-Flight

1. **Browser:** Use Playwright MCP (`mcp__playwright__` tools) — it is always available.
2. Parse `$ARGUMENTS` as one or more URLs. Validate and verify each is accessible via Playwright.
3. Verify the base project builds: `npm run build`. Requires Next.js + shadcn/ui + Tailwind v4 scaffold. If not in place, tell the user to set it up first.
4. Create output directories: `docs/research/`, `docs/research/components/`, `docs/design-references/`, `scripts/`.

## Guiding Principles

### 1. Completeness Beats Speed
Every builder must receive everything it needs: screenshot, exact CSS values from `getComputedStyle()`, downloaded assets with local paths, real text. If a builder has to guess anything, extraction failed. Take the extra step now rather than debugging an approximation later.

### 2. Small Tasks, Perfect Results
One agent per component/sub-component. A simple banner = one agent. A section with 3 card variants + hover states = one agent per card variant + one for the wrapper.

**Complexity budget:** If a builder prompt exceeds ~150 lines of spec content, split the section. Mechanical rule — don't override it.

### 3. Real Content, Real Assets
Extract actual text (`element.textContent`), download every `<img>` and `<video>`, extract inline `<svg>` as React components. Generate content only when it's clearly server-side unique.

**Layered assets:** A section is often multiple layers — background + foreground mockup + overlay icon. Enumerate ALL `<img>` elements and `background-image` values in each container, including absolutely-positioned overlays.

### 4. Foundation First
Global CSS (colors, fonts, spacing), TypeScript types, and global assets must exist before any component builder runs. This phase is sequential. Everything after it can be parallel.

### 5. Extract Appearance AND Behavior
Extract exact computed CSS AND behavioral specs: what changes, what triggers it, how the transition works. Not "the nav changes on scroll" — exact trigger (scroll position px, IntersectionObserver rootMargin), before/after CSS values, transition property.

Behaviors to catch (not exhaustive — catch anything the page does):
- Navbar shrink/shadow/background change at scroll threshold
- Viewport-entry animations (fade-up, slide-in, stagger delays)
- `scroll-snap-type` sections
- Parallax layers
- Hover state transitions (duration + easing matter)
- Dropdown/modal/accordion enter+exit animations
- Scroll-driven progress indicators
- Auto-playing carousels
- Tabbed/pill content switching
- Scroll-driven sidebar tab switching (IntersectionObserver, NOT click handlers)
- Smooth scroll libraries: Lenis (`.lenis`), Locomotive Scroll

### 6. Identify Interaction Model First
The #1 most expensive mistake: building click-driven when the original is scroll-driven (complete rewrite, not a CSS fix). Before writing any builder prompt for an interactive section:
1. Scroll through slowly first — observe if things change without clicking
2. If yes → scroll-driven. Extract mechanism: IntersectionObserver, `scroll-snap`, `position: sticky`, `animation-timeline`, JS listeners
3. If no → then click/hover to test

Document explicitly in every component spec: "INTERACTION MODEL: scroll-driven with IntersectionObserver" or "INTERACTION MODEL: click-to-switch with opacity transition."

### 7. Extract Every State
Click every tab/pill and capture content + styles per state. Capture computed styles at scroll position 0 AND after scrolling past triggers. The diff between states IS the behavior spec.

### 8. Spec Files Are the Contract
Every component gets a spec file BEFORE any builder is dispatched. No exceptions. The builder receives spec contents inline — the file is also an auditable artifact. Dispatching without a spec = shipping incomplete instructions from memory.

### 9. Build Must Always Compile
Every builder verifies `npx tsc --noEmit` before finishing. After merging, verify `npm run build` passes. Never leave a broken build even temporarily.

## Phase 1: Reconnaissance

Navigate to the target URL with Playwright MCP.

### Screenshots
- Full-page at desktop (1440px) and mobile (390px)
- Save to `docs/design-references/` with descriptive names

### Global Extraction

**Fonts** — `<link>` tags for Google Fonts or self-hosted; computed `font-family` on headings, body, code, labels. Configure in `layout.tsx` via `next/font/google` or `next/font/local`.

**Colors** — Computed styles across the page. Update `globals.css` `:root` and `.dark` blocks with actual values. Map to shadcn token names; add custom properties for anything that doesn't map.

**Favicons & Meta** — Download to `public/seo/`. Update `layout.tsx` metadata.

**Global UI patterns** — Scrollbar hiding, scroll-snap on page container, global keyframe animations, backdrop filters, gradient overlays, smooth scroll libraries.

### Mandatory Interaction Sweep

Run AFTER screenshots, BEFORE anything else. Purpose: discover every behavior invisible in a static screenshot.

**Scroll sweep:** From top to bottom, pause at each section. Record: header appearance changes + scroll position trigger; elements animating into view; sidebar/tab auto-switches; scroll-snap points; smooth scroll libraries.

**Click sweep:** Every button, tab, pill, link, card. Record: content changes, modals, dropdowns. For tabs/pills — click EACH and record content per state.

**Hover sweep:** Every interactive element. Record: what changes, color/scale/shadow/opacity.

**Responsive sweep** at 1440px, 768px, 390px: which sections change layout and at which breakpoint.

Save all findings to `docs/research/BEHAVIORS.md`.

### Page Topology

Map every section top to bottom with: visual order, fixed/sticky vs flow, scroll container structure, z-index layers, dependencies between sections, interaction model (static/click/scroll/time).

Save as `docs/research/PAGE_TOPOLOGY.md`.

## Phase 2: Foundation Build

Do this yourself (not delegated — touches many shared files):

1. Update fonts in `layout.tsx`
2. Update `globals.css` with color tokens, spacing, keyframes, global scroll behaviors
3. Create TypeScript interfaces in `src/types/`
4. Extract SVG icons → named React components in `src/components/icons.tsx`
5. Write and run `scripts/download-assets.mjs` to download all images/videos/assets to `public/`
6. Verify: `npm run build` passes

### Asset Discovery (run via Playwright `browser_evaluate`)

```javascript
JSON.stringify({
  images: [...document.querySelectorAll('img')].map(img => ({
    src: img.src || img.currentSrc, alt: img.alt,
    width: img.naturalWidth, height: img.naturalHeight,
    parentClasses: img.parentElement?.className,
    siblings: img.parentElement ? [...img.parentElement.querySelectorAll('img')].length : 0,
    position: getComputedStyle(img).position, zIndex: getComputedStyle(img).zIndex
  })),
  videos: [...document.querySelectorAll('video')].map(v => ({
    src: v.src || v.querySelector('source')?.src, poster: v.poster,
    autoplay: v.autoplay, loop: v.loop, muted: v.muted
  })),
  backgroundImages: [...document.querySelectorAll('*')].filter(el => {
    const bg = getComputedStyle(el).backgroundImage; return bg && bg !== 'none';
  }).map(el => ({ url: getComputedStyle(el).backgroundImage, element: el.tagName + '.' + el.className?.split(' ')[0] })),
  svgCount: document.querySelectorAll('svg').length,
  fonts: [...new Set([...document.querySelectorAll('*')].slice(0, 200).map(el => getComputedStyle(el).fontFamily))],
  favicons: [...document.querySelectorAll('link[rel*="icon"]')].map(l => ({ href: l.href, sizes: l.sizes?.toString() }))
});
```

Write `scripts/download-assets.mjs` that fetches all discovered assets to `public/`. Use batched parallel downloads (4 at a time) with error handling. Use Node.js `fetch` + `fs` — no curl/wget.

## Phase 3: Component Specification & Dispatch

Core loop. For each section in the topology: **extract → spec file → dispatch**.

### Step 1: Extract

1. **Screenshot** the section (scroll to it, screenshot the viewport). Save to `docs/design-references/`.

2. **Extract CSS** — run via Playwright `browser_evaluate`. Load the script from `references/css-extractor.js` in this skill's directory, replace `'SELECTOR'` with the actual container selector, and pass the full script to `browser_evaluate`.

3. **Multi-state styles** — capture State A (default), trigger the state change (scroll/click/hover), capture State B. The diff IS the behavior spec. Record: "Property X: VALUE_A → VALUE_B, trigger: TRIGGER, transition: TRANSITION_CSS."

4. **Real content** — `element.textContent` per text node. For tabs: click each and extract content per state.

5. **Asset inventory** — which downloaded files from `public/`, which icon components. Check for layered images.

6. **Complexity assessment** — count distinct sub-components. If >2, break into sub-component builders.

### Step 2: Write the Component Spec File

Path: `docs/research/components/<component-name>.spec.md`

```markdown
# <ComponentName> Specification

## Overview
- **Target file:** `src/components/<ComponentName>.tsx`
- **Screenshot:** `docs/design-references/<screenshot-name>.png`
- **Interaction model:** <static | click-driven | scroll-driven | time-driven>

## DOM Structure
<Element hierarchy>

## Computed Styles (exact getComputedStyle values)

### Container
- display: ...
- padding: ...
- maxWidth: ...

### <Child element>
- fontSize: ...
- color: ...

## States & Behaviors

### <Behavior name>
- **Trigger:** <exact mechanism>
- **State A:** property: value, ...
- **State B:** property: value, ...
- **Transition:** transition: ...
- **Implementation:** <CSS transition + scroll listener | IntersectionObserver | animation-timeline>

### Hover states
- **<Element>:** property: before → after, transition: value

## Per-State Content (if applicable)

### State: "<name>"
- Title: "..."
- Cards: [{ title, description, image, link }, ...]

## Assets
- Background: `public/images/<file>.webp`
- Overlay: `public/images/<file>.png`
- Icons: <ArrowIcon> from icons.tsx

## Text Content (verbatim)
<All text, copy-pasted from live site>

## Responsive Behavior
- **Desktop (1440px):** ...
- **Tablet (768px):** ...
- **Mobile (390px):** ...
- **Breakpoint:** ~<N>px
```

### Step 3: Dispatch Builders

**Simple** (1-2 sub-components): one builder for the whole section.  
**Complex** (3+ sub-components): one builder per sub-component + one for the wrapper. Sub-components first.

Every builder receives:
- Full spec file contents inline (never "go read the spec file")
- Screenshot path
- Which shared imports to use (`icons.tsx`, `cn()`, shadcn primitives)
- Target file path
- Instruction to verify `npx tsc --noEmit` before finishing
- Responsive breakpoints and what changes

**Don't wait** — dispatch each section's builder(s) as soon as the spec is written, then move to extracting the next section.

### Step 4: Merge

As builders complete:
- Merge their worktree branch; resolve conflicts using your full context of what each agent built
- Verify `npm run build` passes after each merge
- Fix any type errors immediately

## Phase 4: Page Assembly

Wire everything in `src/app/page.tsx`:
- Import all section components
- Implement page-level layout from `PAGE_TOPOLOGY.md`
- Connect real content to props
- Implement page-level behaviors: scroll snap, scroll-driven animations, IntersectionObserver, smooth scroll
- Verify: `npm run build` clean

## Phase 5: Visual QA Diff

Take side-by-side screenshots at 1440px and 390px. Compare section by section. For each discrepancy: check if the spec had it wrong (re-extract and fix) or the builder got it wrong (fix to match spec). Test all interactions: scroll, click, hover. Only declare complete after this pass.

## Pre-Dispatch Checklist

Before dispatching ANY builder, every box must be checked. If you can't check it, extract more.

- [ ] Spec file written with ALL sections filled
- [ ] Every CSS value from `getComputedStyle()`, not estimated
- [ ] Interaction model identified (static / click / scroll / time)
- [ ] For stateful components: every state's content and styles captured
- [ ] For scroll-driven: trigger threshold, before/after styles, transition recorded
- [ ] For hover states: before/after values and transition timing recorded
- [ ] All images identified including overlays and layered compositions
- [ ] Responsive behavior documented for desktop and mobile
- [ ] Text content verbatim from the site
- [ ] Builder prompt under ~150 lines; if over, split the section

## What NOT to Do

- **Don't build click tabs when original is scroll-driven.** Scroll before clicking. Getting this wrong = complete rewrite.
- **Don't extract only the default state.** Click every tab, scroll past every trigger.
- **Don't miss overlay images.** Background + foreground mockup = 2 images. Walk the full DOM tree.
- **Don't build HTML mockups for video/Lottie/canvas content.** Check the element type first.
- **Don't approximate CSS.** "Looks like `text-lg`" is wrong if `line-height` differs. Extract exact values.
- **Don't reference external docs from builder prompts.** Every builder gets the spec inline; it should need nothing else.
- **Don't skip asset extraction.** Wrong CSS is fixable; missing images make the clone look empty.
- **Don't give a builder too much scope.** Long prompt = signal to split.
- **Don't skip responsive extraction.** Desktop-only extraction always breaks at mobile.
- **Don't forget smooth scroll libraries.** Lenis vs. native scroll is immediately noticeable.
- **Don't dispatch without a spec file.** It's not optional.

## Completion Report

- Total sections built
- Total components / spec files written
- Total assets downloaded
- Build status
- Visual QA results and any remaining discrepancies
