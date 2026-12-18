# Taste floor

The always-on minimum for every website and landing-page job: new builds, rebuilds, and every edit to an existing site, however small. Read it before touching UI. It is distilled from `ui` taste-skill, impeccable (`reference/craft-floor.md`), redesign-skill and emil, and it **settles their conflicts**: where a mode guide disagrees with a line here, this file wins. A project's own `DESIGN.md` beats this file except on bullets and numbered items that begin with **Ban:**. Where this file is silent, the loaded mode guide's rule stands. A Ban yields only to a `DESIGN.md` learn-taste rule that names the Ban, quotes the operator's own words as `<operator name>, YYYY-MM-DD: "…"` typed by the operator in the session (never relayed by an agent, never from client references or a pick between variants), and quotes the operator's why in the operator's words (an inferred why never qualifies). Definitions bind with the same force as Bans. On a client build the line may cite the client's contract or brand-guide clause that requires the exception; the override is still the operator's. Record the matching slop-scan allow in `.website/slop-allow.json` with that rule as its reason.

**Definitions** (the bans below and `slop-tells.md` use these terms)
- **Label**: a line of text set smaller than, or set apart by case, colour or face from, the heading, quote, logo row or image it sits directly beside with nothing between: any such line above it, whatever its grammar, and a fragment with no finite verb directly below or beside it. Judged by how it looks on the render, not by its tag: a kicker coded as an `h3` is still a label. Not labels: the sentences under a heading; headings set in the type scale, list items and table cells; post meta (date, author, reading time) under a post title or card; session time and room under a session title; category, track, location, status or dietary tags on catalog cards (a live "Open now" line is still a label: state the hours in a sentence); nav, breadcrumbs, tabs and filters, form labels, and a header line with phone, hours or emergency contact (navigation); a role under a person's name; a quote's attribution (name, role, place); opening hours, address and contact lines in a visit or contact block; data in a table, chart or product-UI fragment (a price on a menu item, product or tier is data).
- **Stat**: a quantity claim set as its own display element: a number larger than body text with a caption, a heading that is only a figure and its unit ("41 villas", "45%"), two or more number-led headings side by side, or a countdown. Not stats: a number inside a sentence or inside a heading that says more than the number; dates, times, phone numbers, prices and pricing tiers; figures in a table, chart or product-UI fragment, in a real screenshot of the client's product, or in app UI; relative dates in step headings ("Day 7: …") and in a timeline. A founding year set as a display figure ("Est. 2008") is a stat.
- **Feature**: a reason to choose the client or its product or service, even when it has its own detail page. Catalog items are things the visitor chooses between because each is sold, priced, booked or visited separately (products, services sold separately, locations, tracks). A detail page alone does not make a feature a catalog item.
- **Catalog**: like items browsed or compared: products, projects, galleries, speakers, sessions, team, menu, integrations, logos, article indexes, and the catalog items above. Catalogs may sit in a grid; features may not.
- **Offer**: a free item, discount, trial, bonus or limited-time term the page asks the visitor to act on. A pricing page's billing toggle may name the annual saving in its own plain text ("Annual (save 20%)"); that is price data, set with no pill, badge or accent.
- **Primary button**: the accent button for the page's conversion goal in IA.md, in every instance (hero, closing section, mobile sticky bar). On a pricing page it is the recommended tier's button; each other tier's own button may carry that tier's offer without the accent.
- **Terms**: the conditions of an offer (duration, card required, cancellation, eligibility), never what is free.
- **Callout**: a short note, guarantee or selling point that is not the section's heading, lead claim or a quote. A strip that holds only a callout or offer and no heading answering an IA visitor question (an announcement bar, a promo band) is a banner. A section whose heading states a claim and whose button carries the primary action is not a banner.
- **Glow**: a blurred shadow, drop-shadow, blurred layer or radial gradient lighter than the surface it sits on, or saturated in a hue other than that surface's. A darker offset shadow tinted to the background is not glow; a focus ring without blur is not glow.
- **Product-UI fragment**: one real piece of the client's own product UI at true size (on the mobile tree, a mobile-width piece or a crop, never scaled down), no device frame (a plain rounded rectangle for a phone app is allowed), per `ui/modes/taste-skill/references/imagery.md` §7; mark its root with `data-ui`. A whole invented dashboard or KPI grid is a stat (banned). A full real screenshot is imagery (§4), not a fragment.
- **App UI**: dashboards and signed-in routes of a web app.
- **Utility surfaces**: docs, legal pages, articles (a dated post with a byline whose body is running prose), app UI, forms (the form itself, not the page around it), and status and error messages. On utility surfaces, §1's topic-heading, section-number (numbered clauses on legal and docs pages), feature, lead-element and padding rules do not apply; topic headings and compact spacing stay, and articles and docs may use question headings. The label ban still holds there: the only labels are post meta, session time or room, catalog-card tags and dietary tags. A landing page set as an article is a marketing page.
- **Marketing page**: any public route that is not a utility surface.
- **Lead claim**: the one sentence the section exists to say; a price, or a catalog item's name or image, does not count.

It sets the floor, not the direction. With every check green, spend the page on one committed visual world.

**The test behind every rule.** Slop is what a template reaches for when nobody decided: the emoji icon, the rounded bordered box around every item, the row of big numbers, the gradient headline, the colored glow, oversized section padding. Re-skinning it is not the fix (a softer glow is still glow), and neither is deleting it and leaving nothing in its place. Drop the container and let a decision carry the content: a specific claim, a named quote, a typeface with character, a clear order of importance. Where neither this file nor the mode guide covers it: if it is the move a template makes by default here, or the page does not say what matters most, choose differently.

## 0. Before editing an existing site
- Read the project's `DESIGN.md` / `PRODUCT.md` if present (plus any `learn-taste` rules in them) and the tokens already in code: fonts, colors, radii, spacing scale, easing. New work uses the existing system; do not invent a parallel one.
- Screenshot the area at 390 and 1440 before changing it, so you compare against the real before.
- Scope: change what was asked, but fix any floor violation inside the touched component.

## 1. Layout and composition
- **Ban:** a label (Definitions) above, below or beside any heading, quote, logo row or image, informational ones included. Moving it does not fix it.
- **Ban:** a section heading (h1, h2) on a marketing page that names a topic instead of stating the claim ("Our services", "Features", "Why choose us"). The FAQ section's own heading and a catalog's heading may name the topic ("Questions", "Menu", "Team"), and so may a menu's subsection headings and pricing tier names; a pricing page's h1 still states a claim. FAQ entries are buyer questions. The heading carries the claim ("Kitchens built around how you cook"); the fact a label would have held (service, place) goes into the first sentence under it ("We fit out kitchens in Leeds terraces and new builds").
- Each section's heading or first sentence answers the visitor question `IA.md` assigns to that section (edit mode with no research: the question its current copy answers). Turn SEO or GEO advice to phrase headings as questions into a claim heading whose first sentence answers the question (articles and docs may keep question headings). The fact goes in the first sentence, not only the heading; a countdown is a stat (Definitions), so state the date there.
- Section headings stay within two lines at 390px; the h1 within three lines at the `DESIGN.md ## Mobile` display size (MN §3). When h1 copy the client supplied, marked `fixed: true` on the line under it in COPY.md, cannot fit, step the h1 down the mobile type scale; never reword it. A section heading that cannot fit is shortened through a `human-writing` amendment.
- **Ban:** section numbers (01/02/03). Where order is the information (the steps of a process), show it as a real ordered list, dated step headings ("Day 7: …") or a timeline drawn to scale, inside the section.
- Not the default scaffold: three same-size icon+heading+text cards, nested cards, centered-everything. An asymmetric bento of rounded bordered cards is still that scaffold. Vary rhythm: asymmetry, a full-bleed moment, one dense section against one airy one.
- **Ban:** feature or benefit items (Definitions) at equal weight, side by side, or as three or more successive sections with the same layout (image, heading, paragraph; mirroring left and right still counts), each carrying one feature. Lead with the feature that answers the section's visitor question (edit mode with no research: the feature named in the h1 or first sentence) and tell it in depth (an image, a specific claim, a product-UI fragment); then the rest as a plain list, one sentence each, one line at 1440, in rank order. Catalogs, pricing tiers and comparisons keep their own form. A process is an ordered list, dated step headings ("Day 7: …") or a timeline drawn to scale. Testimonials follow the same rule: one named quote leads, larger, with no card or icon per quote; the rest smaller, quote plus attribution separated by space.
- **Ban:** outside catalogs, pricing tiers and comparisons, a card, box, tint, border, icon or tile per feature item or process step. A real photo of a step is allowed. Highlight one catalog item ("Chef's pick") in its name or description, never with a badge. Third-party certification and award marks are proof logos, not badges.
- **Ban:** a pill, badge, ribbon, raised card or tint on a recommended pricing tier. Mark it with the accent primary button and the tier's own heading naming the pick, backed by `PROOF.md` or phrased by fit ("Growth: for teams of 5-50"); on mobile, where tiers sit behind a plan switcher (MN §4), it is the default selection; stacked, it comes first.
- Every section shows its order of importance at a glance with one lead element: a heading or lead claim at least one type-scale step above all other text in the section, or an image larger than any other element (a catalog item's image may lead only a section that features that one item). Removing ornament never leaves a run of same-size paragraphs.
- **Ban:** a stat (Definitions), one or several, in any arrangement, anywhere.
- **Ban:** a proof number (a count or result of the client's own work or customers, offered as evidence; a number sizing the visitor's problem or market is context, not proof) set larger than a named, specific quote, placed before or above it on the page, or used where a confirmed quote for the same claim exists in `PROOF.md`. Facts that define the offer (dates, prices, capacity, lead time) are not proof numbers. Order: the named quote (who, where, what changed) first; then a before/after image, a concrete before/after, or a sourced number stated in a sentence (`PROOF.md`).
- One idea per section. On desktop, top and bottom section padding each sit between `py-16` and `py-28` (64-112px, so 128-224px between sections, replacing taste-skill's 120-220px). `DESIGN.md ## Tokens` picks the site's value in that range from the brief (compact for utility and catalogs, airy for premium and editorial) and the page varies within it. One section per page (the hero or the signature) may exceed it, up to `py-40` (160px). Tight groups inside. More space above a heading than below it. Equal outer edges.
- `min-h-[100svh]` for heroes, `100dvh` for app shells and sheets, never `h-screen`. Every layout survives 390px with the real copy.
- **Phones get their own design, not a reflow.** Greenfield builds follow `mobile-native.md` (separate mobile tree, own type scale, thumb-zone actions, sheets, touch baseline); edits apply the MN sections the change touches (MN §0a), always §5 and §11.

## 2. Type
- Never Inter, Roboto, Arial, Open Sans, Helvetica, Geist or a system face as the display voice (slop rule S04). Self-host a face with character (`@fontsource-variable` files through `next/font/local`, `build.md` P8); pair with a quiet text face.
- Body 65-75ch; display max ~6rem; tracking no tighter than -0.04em; `text-wrap: balance` on headings, `pretty` on body. Clear scale and weight steps.
- Emphasis comes from the type scale's size and weight steps on whole elements (heading, lead claim); no bold runs, highlights or boxes inside running text outside utility surfaces (Definitions; §3, §6).
- **Ban:** gradient text (S25).
- Monospace only for code, `<time>`/`<data>` values and figures in tables or charts (S19), and only when `DESIGN.md ## Tokens` names a mono face; never for labels or headings. A mono face named in `DESIGN.md ## Tokens` does not count toward taste-skill's two-typeface limit. (Overrides taste-skill's "No monospace outside real code blocks".)
- Lit or light-reveal headlines are solid real text plus a masked duplicate layer (`templates/visuals/follow-spot`), never `background-clip:text`.
- Tabular numerals (`font-variant-numeric: tabular-nums`) wherever numbers align or change.

## 3. Color, surface, depth
- One accent, used sparingly.
- **Ban:** gradients on backgrounds, buttons and borders, including violet, indigo or purple to pink or blue (S05, S30), except an image scrim, the §9 signature and a `mask-image` fade on a rail or truncated text. Mark each `slop-ok: <ID> scrim`, `slop-ok: <ID> signature` or `slop-ok: <ID> mask`, with `<ID>` the rule that fires (S05, S28 or S30).
- Light or dark chosen from the use scene, not the category.
- Contrast: body ≥4.5:1, large ≥3:1. Secondary text on a colored surface is tinted from that hue, never flat gray.
- Things at rest get no shadow; a tone step separates surfaces. Floating elements (menu, dialog, sheet, sticky bar) may take an offset shadow with soft blur, tinted to the background. No hard offset block shadow unless `DESIGN.md ## Concept` names a brutalist aesthetic.
- **Ban:** glow (Definitions; S26, S28), except the §9 signature's light (a spotlight, bloom or radial gradient brighter than its surface, motivated by the brief's subject; mark `slop-ok: <ID> signature`) and glass (backdrop blur) on fixed or overlay elements.
- Blur/glass only on fixed or overlay elements with a reason, never as decoration on scrolling cards.
- **Ban:** a border or bar on the left or right edge only of a content box, quote or list item, including the `prose` blockquote default (S27). Active nav and tab indicators, timeline rails joining steps, and plain step markers are not side bars; mark them `slop-ok: S27 nav`, `tab`, `timeline` or `step`.
- Set a quote apart by size and its attribution; separate items with space.
- **Ban:** a box, tint, border, icon, bold, highlight, badge or banner on a callout (Definitions), except on utility surfaces (Definitions); sold-out and ended notices count as status messages anywhere and may keep a tint or full border. State the point plainly in the heading or the sentence it belongs to (offers: §6). A section's own surface tone is not a callout tint.
- Theme the browser surfaces: `::selection`, `caret-color`, scrollbar (`scrollbar-*`), focus ring, link underline offset. The cheapest signal the page was built, not assembled.

## 4. Imagery and icons
- Real client photography first; any stock, including taste-skill's stock and photo scripts, is ask-first per `media.md` §3. Otherwise explicit `PlaceholderImage` slots the client fills. Never picsum/unsplash-random URLs in shipped code, never AI-stock people.
- No caption lines under images; information about an image goes in the sentence beside it (a sentence with a finite verb is not a caption).
- One icon library, one stroke weight (Phosphor, Tabler, Radix or authored SVG; not Lucide by default).
- **Ban:** emoji or unicode glyphs as icons. Allowed: → on a link that leaves the page, and table ticks and rating stars drawn as authored SVG.
- No geometric masks faking an organic cut-out; use a real alpha matte or skip it.

## 5. Motion (emil's values are the defaults)
- First ask whether it should animate at all. High-frequency or keyboard-initiated actions get no animation.
- **One authored moment per page.** It IS the §9 signature on the page that carries it; other pages get at most 1-2 reveals.
- **Ban:** the same fade-up on every section, parallax on text, scroll-jacking, auto-rotating carousels or timed tabs, tilt cards.
- Easing tokens: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for enter and exit; `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for on-screen movement; `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` for sheets. Never `ease-in` on UI.
- Durations: press 100-160ms, tooltip 125-200ms, dropdown/popover 150-250ms; UI transitions under 300ms; drawers, sheets and modals up to 500ms. Exit faster than enter. Stagger 30-80ms.
- Press feedback `scale(0.97)` on `:active`. Never enter from `scale(0)`: start at 0.95 + opacity. Popovers scale from their trigger (`transform-origin`); modals stay centered.
- Interruptible UI uses CSS transitions, not keyframes. Enter animations via `@starting-style` where supported. A 2px blur hides a crossfade seam.
- Animate `transform` and `opacity` (plus blur, clip-path, mask when smooth). Never `transition: all`. `will-change` only on an element that is about to animate and stutters without it, never site-wide.
- Hover effects only inside `@media (hover: hover) and (pointer: fine)`. Hover micro-moves are small: lift 2px, image zoom 1.02-1.03 written in that CSS block, not as a `hover:scale-*` utility (S09).
- `prefers-reduced-motion`: keep opacity and color fades, drop movement. Gentler, not zero.
- Reduced-motion mapping (canonical; the signature moment keeps its static state, section 9):

  | Motion | Under `prefers-reduced-motion` |
  |---|---|
  | Video | Poster, never fetched |
  | Spotlight | Static lit position |
  | WebGL | One static frame |
  | Sweeps | Static rest frame |
  | Fades | Stay |
- Motion 14.2+: animate `x` / `y` / `scale` props (hardware accelerated) rather than a `transform` string.

## 6. States and copy
- Every interactive element: hover, focus-visible, active, disabled, loading; every data view: empty and error. Test worst-case content (emil `break-ui`).
- Copy in the product's own words; buttons name their action ("Book a site visit"). CRO findings that ask for badges or banners become the button label (offers) or the heading or first sentence (other points), never styling. The banned-word list lives in `slop-rules.json` C02 and the `human-writing` skill; do not restate it here.
- **Ban:** an em dash in UI copy.
- **Ban:** an offer anywhere but the primary button label (Definitions). Keep the label on one line at 390px by cutting the action words ("Get free audit"), never by moving the offer out of the button. A section about the offer describes what the visitor gets and how, and leaves the offer itself to the button; a section holding only the offer is a banner. An FAQ answer may explain the offer and its terms.
- **Ban:** the offer repeated on any line outside the button (above, beside or below). The one plain line under the button holds only its terms (Definitions), never the offer itself.
- **Ban:** a box, tint, border, icon, bold, highlight, badge or banner on an offer, beyond the button that carries it.

## 7. Verify (on the render, not the code; enforced by the P12 gate)
One batched look per change: screenshot at 390 (Playwright `isMobile` + `hasTouch`, per `mobile-native.md` §9) and 1440, then check contrast, spacing, type overflow, the motion against section 5, focus states, and each ban above. If motion changed, run emil `review-animations`. If anything stutters, emil `animation-performance`. Report what you checked; say plainly if you could not render.

## 8. Close the loop
When the operator corrects a design call in the session, run emil `learn-taste` before finishing so the rule lands in the project's `DESIGN.md` with its why. Rules from picks between variants or concepts, or from client references, never override a Ban; a Ban override uses the intro format.

## 9. Signature moment (every build) + desktop budget
Media rules: `media.md`. Visual entries: `templates/visuals/MANIFEST.md`.
1. **One idea per tree.** Exactly one composed signature idea per tree, tied to the brief's subject noun (`media.md` §2): video, a native visual, or a photographic / typographic / layout idea. A photo, type or layout idea passes only with a composition or behaviour a builder template cannot produce (item 5). Video and WebGL are never required. Video + WebGL + a lit headline together still count as one idea, or pick one.
2. **Fit gate.** The chosen `templates/visuals` or `templates/immersive` entry's use-when covers the subject noun and its never-when does not match.
3. **Logo-swap test.** If the moment still makes sense under another company's logo, it is generic: reject. Specific example (a trades firm: a map of its completed jobs from its own records).
4. **Variation.** At least 3 of geometry, trigger, timing, colour (from tokens), mask (from a brand motif) differ from the entry's last LEDGER use. The same signature never ships on two consecutive builds.
5. **AI-builder criterion.** It needs client data bound to content, or code/composition coupled to the brand motif. A per-site asset counts only together with one of those; an asset alone never passes. With zero client input it is templatable: flag and rework. The brief answers in one line (`media.md` §2): "what a builder or competitor template would do with the same assets, and what this does that it can't".
6. **Ban:** default particles, aurora/gradient blobs, shader-gradient meshes, grain as a default, generic Spline blobs, a logo marquee as "the motion". Sole exception: a `templates/immersive/MANIFEST.md` entry picked through its fit gate, where the brief's subject is itself an experience (a venue, light, sound, water, nature, an event), re-authored to the brand motif so item 3 passes; mark `slop-ok: <ID> signature`. Tilt cards stay banned (§5). Cursor trails, magnetic buttons and glassmorphism only with a reason, never for their own sake.
7. **Desktop budget.** Lighthouse desktop LCP ≤2.5s, CLS ≤0.05, INP ≤200ms; first-load JS ≤230KB gz (R08). Signature JS ≤12KB gz excluding a lazy WebGL chunk; the WebGL chunk ≤40KB gz for raw WebGL / ogl. three.js only for a desktop 3D-object signature, as a ≤180KB gz lazy chunk loaded after load + idle with the CSS / poster state painted first; never in the mobile tree. Any WebGL mounts only after load + idle. DPR cap ≤1.5; pause offscreen and on a hidden tab; handle `webglcontextlost`. Pointer handlers are passive and rAF-throttled, write CSS vars only, never set React state per frame. Media sizes follow `media.md` §5.
8. **Score 1-5; 4 or higher required.** 1 = banned or generic; 3 = on-brief but templatable; 4 = passes items 2-5 with evidence; 5 = a competitor could not reproduce it without the client's assets or code. Scored at P12 by a fresh-context Opus reviewer from desktop + mobile screenshots, the 6-frame signature strip and the brief, quoting evidence. The judge scores the BRIEF first: is the subject noun quoted from client material, and does the logo-swap answer hold? If the brief fails, the moment fails before any scoring.
9. **Protected** through FREEZE: picked at P5 (brief), P10 (still), P12 (render); re-checked at P12.

## 10. Executable floor
- `gate.mjs` runs the machine-checkable rules above against the render and the source at P12.
- Exit 0 pass, 1 findings, 2 usage or environment error, 3 freeze or tree mismatch. Only 0 ships.
- It writes `.website/GATE.json`; nothing ships without a `GATE.json` whose `deterministic` is `pass`. On the non-Next path (no Next build, such as Vite), `GATE-url.json` from `--url` plus the findings new against `.website/baseline-checks.md` stand in for it, with no FREEZE and no `--check-freeze`.
- A rule needing human judgement stays a `manual:` item and is reported, never silently skipped.
