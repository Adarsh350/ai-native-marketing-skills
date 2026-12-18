# Mobile-native floor

Read this with `taste-floor.md` on every website job. Standing rule from the operator (2026-12-02): **every site built from the ground up is designed and built for phones as its own product, on its own presentation architecture, never the desktop layout squeezed into 390px.** The bar: a phone visitor feels they opened something made for their hand, and nothing on the page gives away that a desktop version exists.

Distilled from `ui` emil (`mobile-native/`, `gestures/`, `apple-design/`, `choreograph/`), impeccable (`reference/adapt.md`, `ios.md`, `android.md`, `harden.md`, critique persona "Casey"), taste-skill (tap-size check), `imagegen-frontend-mobile` (app-native composition), Google Search Central's mobile-first indexing docs, and the hover:none verification landmine in global memory. Where any `ui` guide disagrees on phone layout, **this file wins**. A project's `DESIGN.md` `## Mobile` section beats it except on **ban** lines.

## 0. Why impeccable says "avoid separate codebases", and how this file answers it

impeccable's `reference/adapt.md` ends with a bare "**Avoid**: ... Separate mobile/desktop codebases ..." and gives no reason. The reason is the industry's experience with m-dot sites (`m.example.com`, a second app). **There is no ranking penalty for serving a different mobile design.** Google supports responsive design, dynamic serving and separate URLs. It recommends responsive only because it is the easiest to get right. Every real penalty comes from a specific mistake:

| Failure mode | What it costs | Our answer |
|---|---|---|
| Mobile shows less content, structured data, alt text or meta than desktop | Google indexes the **mobile** version. Whatever mobile lacks drops out of search | One `content/` source both trees render, plus the IX09 parity check (§9) |
| Separate URLs (m-dot) with broken `canonical`/`alternate`, redirect bugs | Split signals, wrong pages ranking, redirect loops | **Same URL** for both trees. No m-dot, ever |
| Missing `Vary` on device-dependent HTML | Shared caches serve desktop HTML to phones and vice versa | Caching keyed by rewrite destination (§1); `Vary` set as a hint, though Next 16 replaces it on prerendered pages. IX07 is a warning only when BRIEF.md records `hosting: vercel` or `cache: device-keyed`; on any other host it is an error until the cache keys on the device signal and BRIEF records it |
| User-agent misdetection (Safari sends no client hints, iPad reports a desktop UA, UA reduction freezes the strings) | Wrong tree for some visitors, with no way out | Detection ladder, a one-shot client safety net, and a "view desktop/mobile" override (§1) |
| Two codebases drift: a fix, feature or copy change lands in one only | Inconsistent product, double the bugs | **One repo, one deploy.** Shared content, tokens, data, analytics and forms. Only presentation forks, the import fence keeps it honest, and parity runs in CI |
| Tablets, foldables, landscape and resized windows fall between the two designs | Broken in-between layouts | Explicit tablet policy, and each tree holds together off its home device (§1) |
| Double the build and QA effort | Cost | Accepted deliberately. It buys a phone experience a reflow cannot reach |

So this file is not the "separate codebases" impeccable warns against. It is **one codebase with two presentation trees**, and it closes every hole that made m-dot sites fail. Separate means separate **layout, navigation, components, motion and interaction model**. It never means separate content.

## 0a. When to load

| Phase | Read |
|---|---|
| P0-P1 intake and extraction | §0, §1 (skim) |
| P3 IA | §2 |
| P5 media and signature brief | §3, §6 |
| P6 tokens | §3, §4 |
| P8 setup | §1 |
| P9 media production | §7 |
| P10 build | §3-§8, §11 |
| P11 audit | §8, §9 |
| P12 gate | §9, §10 |
| P13 ship | §9 |
| Edit mode (`phases/edit.md`) | The sections the change touches, always §5 and §11 |

## 1. Architecture

```
(site root; no `src/` folder)
  content/              # SHARED: copy, page data, metadata, JSON-LD builders (single source of truth)
  design/tokens.css     # SHARED: the one token source, a Tailwind v4 `@theme` block: color, font faces, easing, radii. Not sizes: each tree owns its own type/spacing scale
  design/tokens.ts      # SHARED: the same values for next/og, app/icon and the manifest (P6)
  lib/                  # SHARED: data fetching, analytics, server actions, validation
  ui/desktop/           # desktop-only components and layouts
  ui/mobile/            # mobile-only components and layouts
  app/
    (desktop)/...       # public routes, desktop tree, own root layout
    (mobile)/m/...      # mobile tree, same route shape, own root layout, reached only through the proxy rewrite
                        # two root layouts need both trees in route groups; a bare app/m beside app/[locale] fails
  proxy.ts              # Next 16 (middleware.ts before 16, now deprecated): picks the tree per request
  app/global-not-found.tsx  # two root layouts leave no shared not-found: add this plus `experimental: { globalNotFound: true }`
```

**Tree selection.** Read the signals in order. First the `tree` cookie (a user override or the safety net), then `Sec-CH-UA-Mobile` (Chromium sends it by default; Safari never does), then `userAgent(req).device.type === 'mobile'`. Anything else, including tablets, gets desktop.

```ts
// proxy.ts
import { NextResponse, userAgent, type NextRequest } from 'next/server';

type Tree = 'mobile' | 'desktop';

function pickTree(req: NextRequest): Tree {
  const forced = req.cookies.get('tree')?.value;
  if (forced === 'mobile' || forced === 'desktop') return forced;
  const hint = req.headers.get('sec-ch-ua-mobile');
  if (hint === '?1') return 'mobile';
  if (hint === '?0') return 'desktop';
  return userAgent(req).device.type === 'mobile' ? 'mobile' : 'desktop';
}

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  // The mobile tree is never a public URL: one canonical address per page.
  if (pathname === '/m' || pathname.startsWith('/m/')) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(2) || '/';
    return NextResponse.redirect(url, 308);
  }
  const res =
    pickTree(req) === 'mobile'
      ? NextResponse.rewrite(new URL(`/m${pathname === '/' ? '' : pathname}${search}`, req.url))
      : NextResponse.next();
  // A hint only: Next 16 (verified 16.5) replaces Vary on prerendered pages. Safety comes from the rewrite-keyed cache below.
  res.headers.set('Vary', 'User-Agent, Sec-CH-UA-Mobile, Cookie');
  return res;
}

export const config = { matcher: ['/((?!api|_next|.*\\..*).*)'] };
```

- **Matcher backslash.** The source must contain `\\.` exactly as above. With a single backslash the JS string becomes `.*..*`, the matcher catches only `/`, and every other route 404s. If the gate shows every non-root route failing, check this first.

- With i18n (`next-intl`, `[locale]`), resolve the locale first, then rewrite to `/m/{locale}/...`. Compose the two proxies; never run them as two competing files.
- **Caching:** Vercel caches per rewrite destination, so both trees stay static. On another CDN (Amplify/CloudFront), add the device signal to the cache key before shipping and write `cache: device-keyed` in BRIEF.md. If the host can do neither, use the fallback below and say so.
- **Client safety net.** Each tree's root layout gets one tiny inline script that runs once per session (`sessionStorage` guard):
  - The mobile tree checks `matchMedia('(min-width: 1024px) and (pointer: fine)')`.
  - The desktop tree checks `matchMedia('(max-width: 600px) and (pointer: coarse)')`.
  - On a mismatch it sets a session `tree` cookie and reloads once. Crawlers never match these conditions, so indexing is unaffected.
- **Override:** the footer of each tree has "View desktop site" / "View mobile site". It sets the `tree` cookie (30 days). This mirrors a browser's own "Request desktop site".
- **Tablet policy:** tablets get the desktop tree. The desktop tree must therefore be fully touch-complete: hover gated, `(pointer: coarse)` tap sizes, no hover-only content.
- **Off-device tolerance:** the desktop tree holds together from 320 to 767 (narrow windows, split view) and the mobile tree from 600 to 900 (landscape, foldables). Holding together, not designed for.
- **Import fence** (ESLint flat config). Mirror the same rule on `ui/desktop/**` and `app/(desktop)/**`, blocking the mobile folders:

```js
{
  files: ['ui/mobile/**', 'app/(mobile)/**'],
  rules: { 'no-restricted-imports': ['error', { patterns: [{
    group: ['@/ui/desktop/*', '**/ui/desktop/**'],
    message: 'Mobile tree cannot import desktop UI. Move shared code to content/, design/ or lib/.',
  }] }] },
},
```

- **Marker:** `<body data-tree="mobile|desktop">` in each tree's root layout. Tests and analytics read it (send `tree` as an analytics property so conversion is reported per tree).
- **Fallback (static export, or a CDN that cannot vary):** prefer a host that runs the proxy; use this only when the client's hosting rules it out, and record it in BRIEF.md as `trees: css-switch` with the reason. The gate refuses to run this without `--url` (no `next start`), so gate it on a deployed preview. IX07, IX08, IX12 and IX16 assume a per-request proxy, so `check-indexability.ts` skips them under `trees: css-switch`; the manual key `tree-override` then needs the operator's written sign-off that both trees render and the CSS switch picks the right one. One route renders `<MobilePage/>` in `md:hidden` and `<DesktopPage/>` in `hidden md:block`. These are still two independent trees, with the switch moved to CSS. Keep IDs unique, give only the visible tree an `h1`, mount heavy client islands only in the tree whose `matchMedia` matches, and budget for the heavier HTML.
- Under the fallback both trees mount: media and visual components must not attach sources or start loops in the non-matching tree (`media.md` §6).
- **Migrating an existing single-tree site** (full revamp only; small edits keep the single layout, see `phases/edit.md` legacy rule): the proxy rewrites only routes listed in `MOBILE_ROUTES` that already have an `app/(mobile)/m` version. The split ships as one release, never page by page: two trees are mandatory and a partial release fails IX08. Build it on a branch, highest-traffic page first, and release when every public route has both trees.

## 2. Content parity (non-negotiable, because Google indexes mobile)

- Same primary text, the same H1 and H2 wording, the same internal links (IX09 compares every site link path in each tree's server HTML, so drawer, sheet and sidebar links must render on the server in both trees; `tel:`, `mailto:` and external links may differ), title, description, robots meta, canonical (the public URL), JSON-LD, image alt text, and hreflang.
- The **presentation** may differ: section order, accordions, rails, sheets, image crops. Content collapsed in an accordion or tab still counts, provided it is in the HTML on load. Never fetch primary content only after a tap.
- No mobile-only copy rewrites. If a sentence is too long for the phone, fix it in `content/` for both trees.
- Crawl architecture for both trees (static HTML, sitemap, robots, IndexNow, the two-UA crawl check) lives in `indexability.md`.

## 3. Design the phone first, as its own comp

- **P10 produces a separate 390×844 mobile still of signature + hero, user-confirmed**; `ui` imagegen-frontend-mobile may supply reference comps (TF §1, §3, §4, §9.6 win over that guide: no stat strips, gradient fog or badges; grain is TF §9.6). Never derive them by stacking the desktop comp. Review mobile and desktop side by side.
- **DESIGN.md `## Mobile`** owns these, with nothing inherited from desktop: type scale, spacing scale, gutters, nav model, section order, which desktop sections become rails, accordions or sheets, the sticky action, image crops, and the **mobile signature moment**.
- **Default mobile scale** (DESIGN.md may override):

  | Element | Size |
  |---|---|
  | Display | `clamp(2.5rem, 11vw, 3.5rem)`, line-height 1.02-1.08 |
  | H2 | 28-32px |
  | H3 | 20-22px |
  | Body | 17px, line-height 1.5 |
  | Secondary | 15px |
  | Meta | never under 13px |
  | Inputs | 16px |

  On a 4pt grid: gutter 20px (24 from 400px wide), section padding 56-80px per side, list and tap rows 52-56px tall.
- **First screen:** at 390×664 (the viewport left after browser chrome), the visitor sees what this is, who it is for, and one primary action, without scrolling. No more than that.
- **Composition:** one idea per thumb-scroll. Imagery full-bleed edge to edge, text on the gutter. Art-directed crops via `<picture>` / `next/image` with a mobile source, never the desktop image scaled down. Vary rhythm the same way the taste-floor demands on desktop.
- **Reach:** primary actions in the bottom half, secondary at the top. Nothing important only in the top-right corner.

## 4. The native pattern library (reach for these; they are what make it read as an app)

| Need | Mobile pattern | Implementation |
|---|---|---|
| Primary CTA | Sticky bottom action bar, appears once the hero CTA scrolls away | `IntersectionObserver` on the hero CTA; safe-area padded; hidden while the keyboard is open |
| Site nav | Compact header that condenses on scroll, plus a full-height sheet menu with 56px rows | Scroll-driven CSS (`animation-timeline: scroll()`) as progressive enhancement, else a passive scroll listener; Vaul or `<dialog>` for the sheet |
| App-like product | Bottom tab bar, 2-5 top-level sections (sections, never actions) | Fixed, safe-area padded, active state by route |
| Catalogs (TF Definitions); features stay a lead feature plus a plain list (TF §1). Testimonials: the lead named quote sits full width above the rail with no card; the rail holds the rest as uncarded quote plus attribution (TF §1) | Horizontal rail with a visible peek of the next item | `scroll-snap-type: x mandatory`, `scroll-padding-inline` = gutter, `overscroll-behavior-x: contain` |
| Dropdown, popover, modal, filter panel | Bottom sheet with drag-to-dismiss | Vaul (`ui` emil `pick-ui-library/`), `--ease-drawer`, focus trapped, background inert |
| Restaurant menu (local-business) | Sectioned list with a sticky section index; canonical for any menu on mobile | `position: sticky` index of anchor links, one `<section>` per menu section, all in HTML |
| Dense specs, FAQ | Accordion with large rows | `<details name="group">` (exclusive) or Radix Accordion; content stays in HTML |
| Tables, pricing matrices | Stacked cards, or one plan per swipe with a segmented plan switcher | Segmented control is a real radio group |
| Filters, categories | Chips in a horizontal rail | `role="radiogroup"` or toggle buttons |
| Long lists | Sticky section headers | `position: sticky` per group |
| Page and state changes | Push slide for drill-down, crossfade for tabs | `<ViewTransition>` (`references/techniques/view-transitions.md`) |
| Contact | One-tap actions | `tel:`, `https://wa.me/<number>`, maps deep link, `mailto:`; WhatsApp first where BRIEF's audience mainly uses it (e.g. UAE, India, Brazil), otherwise `tel:` first |
| Sharing | Native share sheet | `navigator.share` when present, copy-link fallback |
| Toggles | Native switch | `<input type="checkbox" switch>` (Safari 17.4+, platform switch styling) with a styled fallback |
| Forms | Single column, labels above, keyboard-aware | §5 form rules; submit stays reachable with the keyboard open |

## 5. Touch and the platform layer (emil `mobile-native/` baseline, always)

Ship this before the first mobile component:
- **Viewport:** `width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content`, set through Next's `viewport` export, with `themeColor` per `prefers-color-scheme` matched to the header color. Set `color-scheme`.
- **Page-level CSS:** `-webkit-tap-highlight-color: transparent` and `-webkit-text-size-adjust: 100%` on `html`. Never `user-scalable=no` or `maximum-scale=1`.
- **Press feedback** on every tappable: `:active` `scale(0.97)`, 100-160ms, `--ease-out`, starting on pointer-down. Add `touch-action: manipulation` on controls, and `user-select: none` plus `-webkit-touch-callout: none` on controls only.
- **Hover:** every `:hover` sits inside `@media (hover: hover) and (pointer: fine)`. No hover-only content, and no tooltip that carries meaning.
- **Tap targets:** at least 44×44px (48 for Android-heavy audiences) with at least 8px between them. Links inside running text are exempt. Small icons get an invisible hit area, not a bigger icon.
- **Heights:** `100svh` for heroes, `100dvh` for shells and sheets. Never `h-screen` or `100vh`.
- **Safe areas:** `env(safe-area-inset-*, 0px)` on the fixed header, bottom bar, sheets, toasts and the landscape gutters.
- **Scroll:** `overscroll-behavior: contain` on inner scrollers, `touch-action: pan-y` on horizontal gesture rails, and native scroll-snap over JS carousels. Never use a `touchmove` + `preventDefault` hack.
- **Forms:**
  - Every input has the right `type`, `inputmode`, `autocomplete` (`one-time-code` for OTPs, `tel`, `email`, `street-address`) and `enterkeyhint`.
  - `autocapitalize` and `autocorrect` are off for emails, codes and usernames.
  - Inline validation fires on blur, never on every keystroke.
  - Errors are announced (`aria-live`) and scrolled into view above the keyboard.
- **Install surface:** an `apple-touch-icon` (180px), plus a manifest with `theme_color` and `background_color` matching `themeColor`. Standalone mode must still lay out correctly (safe areas, no browser back button, so keep in-app back affordances).

## 6. Motion and gesture on the phone

- **Timing:** use the taste-floor §5 easing tokens, shorter. UI motion stays under 250ms and exits run faster than enters. Sheets use `--ease-drawer`, or a spring with no bounce for UI and only slight bounce for playful brands.
- **Gestures** follow `ui` emil `gestures/` and `apple-design/`:
  - 1:1 tracking, interruptible at any moment.
  - Velocity handoff on release, with momentum projection deciding where it settles.
  - Rubber-banding at the edges.
  - Every gesture has a tap or button equivalent. Never drag-only.
- **One authored mobile moment** per page (taste-floor's cap applies per tree). It IS the mobile signature on the page that carries it; other pages get at most 1-2 reveals. It should use what a phone has and a desktop lacks: a thumb-driven rail with real physics, a sheet reveal, a scroll-snapped story sequence, a press-and-hold.
- When the signature is a `templates/visuals` entry, its `Mobile.tsx` is the starting point; otherwise author a phone-native moment (never a cursor, never three.js). Autoplaying video either shows a visible pause control whenever it plays or plays once for 5s total or less and rests on its final frame (WCAG 2.2.2; `media.md` §6).
- **Banned on phones:** scroll-jacking, pinned horizontal-scroll sections, parallax, cursor effects.
- **Heavy desktop effects:** the desktop's WebGL/3D signature gets a light mobile version (a static poster, a short muted `playsinline` loop, or a CSS effect) unless it is measured at 60fps on a mid-range Android; raw WebGL/ogl only, three.js never ships in the mobile tree (TF §9).
- **Reduced motion and haptics:**
  - `prefers-reduced-motion`: fades stay, movement goes, gestures still work.
  - Haptics only through platform controls (the native switch). Use `navigator.vibrate` only for meaningful confirmations, and it is Android-only.

## 7. Performance budgets (mobile tree, mid-range Android on throttled 4G)

| Metric | Budget |
|---|---|
| LCP | ≤2.0s lab, ≤2.5s field |
| INP | ≤200ms |
| CLS | ≤0.05 |
| First-load JS per route | ≤170KB gzipped (Next 16 framework is ~140KB of it; motion-qa R08) |
| Hero image | ≤150KB AVIF/WebP, served from the mobile crop |
| Lazy chunk after load | ≤40KB gzipped (motion-qa R08 `lazyCap`; desktop tree 180KB, `taste-floor.md` §9 item 7) |

- The hero image is the mobile crop, loaded `loading="eager"` + `fetchPriority="high"` (`priority` is deprecated in Next 16; see `media.md` §6), sized for 390-430 at 2-3x DPR. Fonts: two families plus one mono face when `## Tokens` names it, subset, `display: swap`, the display face preloaded, via `next/font/local` over the `@fontsource-variable/<family>` files (one way: self-hosted, and its fallback metrics stop the swap shifting layout). Size text measures in `em`/`rem`, not `ch`: `ch` changes when the face swaps and moves CLS past 0.05.
- Heavy client code (3D, maps, charts, editors) is never imported by the mobile tree unless that tree renders it, and then only through `next/dynamic` below the fold.
- Video: ≤1.5MB loop, H.264 default; the AVIF poster ≤150KB is the LCP (`media.md` §5). three.js never ships in the mobile tree.
- Check per-tree bundles with `next analyze`. The mobile tree should be the lighter one; if it is not, find out why.

## 8. Accessibility on the phone

- **WCAG 2.2 AA on the mobile tree on its own merits:**
  - reflow at 320 CSS px (1.4.10)
  - text resize to 200% without loss (1.4.4)
  - orientation never locked (1.3.4)
  - target size (2.5.8, exceeded by the 44px rule above)
  - focus not obscured by the sticky bar or header (2.4.11)
  - moving content (2.2.2): autoplaying video has a visible pause whenever it plays, or plays once for 5s total or less and rests on its final frame; "decorative" is no exemption, and a repeating loop counts as over 5s
  - text over video measured against the worst frame; content video has captions and a transcript
- **Sheets and menus:** moving focus in on open, trapping it, returning it on close, restoring scroll position, and closing on Escape and on backdrop tap.
- **RTL (Arabic and other RTL locales):** `dir="rtl"` on the tree root, logical properties throughout. Rails, swipe directions and drag-to-dismiss mirror, but a sheet's vertical drag does not.
- **Screen readers:** one VoiceOver pass (iOS) and one TalkBack pass (Android) through the primary flow before handoff, or state that it was not done.

## 9. Verify (both trees, on the render, every build)

**Playwright projects:**
```ts
projects: [
  { name: 'iphone',  use: { ...devices['iPhone 15'], browserName: 'chromium', channel: 'chrome' } },
  { name: 'iphone-webkit', use: { ...devices['iPhone 15'] } },   // closest to Safari; run it if WebKit installs on this machine
  { name: 'android', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome', viewport: { width: 1440, height: 900 } } },
]
```

Device profiles set `isMobile` + `hasTouch`, so `(hover: none)` and `(pointer: coarse)` really match. The Chrome device toolbar does not. If TLS to localhost or the CDN fails, see the operator's Node/TLS notes.

**Parity** is IX09 in `check-indexability.ts`, the one parity check (it runs in the gate on every build): for every sitemap URL it fetches the server HTML as Googlebot Smartphone and as desktop Bingbot and requires the title, description, canonical, `h1`, every `h2`, the site link paths and the JSON-LD to match. No separate parity test.

**Per page, on the mobile tree:**
- No horizontal overflow (measure in a plain context).
- Tap targets at least 44px.
- The sticky bar clears the home indicator and never covers a focused field.
- The sheet opens, drags and closes; focus returns to the trigger.
- Each form works with the keyboard open.
- Landscape once.
- The safety net and the override cookie each flip the tree.
- Reduced-motion Playwright test (`media.md` §8): no video requests, and the signature shows its static state.

**Budgets:** Lighthouse mobile preset on the mobile tree meets §7.

**Real hardware before handoff:** run the dev server on `0.0.0.0` and open it by LAN IP. Use the iOS Safari Web Inspector and `chrome://inspect`, and test on a phone a few years old. If no device is available, list exactly which checks ran only in emulation.

## 10. World-class gate (pass or fail before handoff)

Six rows are judged on the render and recorded in the critic's `mn10` as `pass` (you would score it 4 or 5) or `fail`, with one line of evidence each in the handoff (`critique.md`, `phases/gate.md`). Any `fail` blocks the ship. The other four rows (Response, Performance, Parity and SEO, Accessibility) are not judged: scripts or manual keys check them, as the last column says.

| Dimension | 5 looks like | Checked by |
|---|---|---|
| First screen | What, for whom and one action, clear in 3 seconds at 390×664, with nothing extra | judged: `first_screen` |
| Reach and flow | Every primary action in the thumb zone; the primary flow completes one-handed | judged: `reach_flow` |
| Response | Every tap answers on pointer-down; no grey flash, no stuck hover, no 300ms lag | scripts and manual keys (R05, R10) |
| Native patterns | Sheets, rails, sticky action and one-tap contacts where they belong; nothing reads as a shrunk desktop | judged: `native_patterns` |
| Type and composition | Its own scale, comfortable reading, full-bleed moments, deliberate rhythm | judged: `type_composition` |
| Motion and gesture | One authored moment, gestures interruptible with velocity, nothing decorative | judged: `motion_gesture` |
| Performance | §7 budgets met, smooth on a mid-range Android | scripts (R05, R08, R10) |
| Parity and SEO | IX09 parity green, one URL, caching keyed by tree, mobile renders all primary content | `check-indexability` |
| Accessibility | §8 checks green; screen-reader pass done or declared | `a11y.mjs`; manual keys block prod only |
| Signature moment | One authored idea from the brief's subject; passes `taste-floor.md` §9 fit gate + logo-swap; any autoplay has a pause control or is play-once ≤5s | judged: `signature_moment` |

## 11. Bans (mobile)

- **Ban:** the desktop layout reflowed to one column as the mobile design (same cards, same order, same crops, only narrower).
- **Ban:** m-dot or any separate public mobile URL. One URL per page.
- **Ban:** mobile with less primary content than desktop.
- **Ban:** hover-dependent content or navigation; centered modals on the phone; tables wider than the screen; any horizontal page overflow.
- **Ban:** a hamburger that opens the desktop nav as a list of tiny links.
- **Ban:** user-agent sniffing for *capability* (hover, touch, features). Capability is always a media query or feature check. The UA only picks the tree, in `proxy.ts`.
- **Ban:** a desktop component reused in the mobile tree by shrinking it, or an import across the fence.
- **Ban:** declaring mobile done from Chrome's device toolbar.
