# UI field updates (2026-10-18)

Extended 2026-10-31 (sections below dated 2026-10-31).
Dated corrections and additions that sit on top of the vendored modes. They win on conflict with a mode's GUIDE.md. Dated items are source-checked.

## taste-skill (motion / React)
- Motion 14: use v14 imports. `animateLayout` now lives in `motion` (vanilla JS layout animation, since 14.1.0), not Motion UI; Motion UI 4.x needs `motion@^14.1.0`. (source: https://motion.dev/changelog, 2026-10-09)
- Motion 13+: `@emotion/is-prop-valid` is no longer bundled. Filter non-DOM props with `<MotionConfig isValidProp={isPropValid}>`; do not install the emotion package for Motion. (source: https://motion.dev/changelog, 2026-08-05)
- Motion 14.2+: independent transforms (`x`, `y`, `scaleX`) are hardware accelerated, so prefer them over the `transform` string. Motion 14.3+: `stagger()` takes `grid` and `from: "edges" | "random"`, and `scaleZ` is supported. State the version floor when recommending these. (source: https://motion.dev/changelog, 2026-10-13 / 2026-10-15)
- Tailwind 4.3+: use `scrollbar-*` utilities instead of hand-written `::-webkit-scrollbar` CSS; `zoom-*` and `tab-*` utilities also exist. Check the project's Tailwind version first. (source: https://tailwindcss.com/blog/tailwindcss-v4-3, 2026-05-08)

## impeccable / ui-ux-pro-max / soft-skill (CSS platform, Safari 27.0; keep fallbacks for older browsers)
- `width|height|min-*|max-*|flex-basis: stretch` fills the axis and accounts for margins (unlike `100%`); replaces `-webkit-fill-available`.
- Customizable select: `select { appearance: base-select }`, plus `::picker-icon`, `::checkmark`, HTML inside `<option>` and `<selectedcontent>`. Still a real form control (keyboard, a11y, validation kept).
- Anchor positioning follows transformed and animated anchors. `position-anchor` default changed `auto` to `normal`. `anchors-valid` / `anchors-visible` renamed `anchor-valid` / `anchor-visible` (old keywords still work).
- Color: `alpha(from var(--c) / 80%)` changes only alpha; `color-mix()` takes more than two colors (equal weights when percentages are omitted); `image(<color>)` makes a solid color a real image layer (sizable, stackable); `light-dark()` accepts images and gradients, not only colors.
- Selectors/cascade: `:heading` and `:heading(1, 2)` replace `h1, h2, ...` lists; `revert-rule` rolls back to the cascade as if the current rule were absent (overrides in design systems); `:host:has()` lets a shadow host style itself from its shadow content; `progress(... no-clamp)` stops clamping at 0..1.
(source for all: https://webkit.org/blog/18325/webkit-features-for-safari-27-0/, 2026-09-17)

## impeccable (AI-output UI practice)
- For UI that shows AI-generated output: lead with competence over human-like personality on factual tasks, make errors easy to spot (show sources, make output checkable), onboard first-time users, and explain how personalization works. (source: https://www.nngroup.com/articles/ai-functionality-study-guide/, 2026-09-25)

## taste-skill / website (Motion and Three.js, 2026-10-31)
- Motion 14.4+: the `drag` gesture is in the vanilla JavaScript API, not only React components. 14.5+: `scopeMotion` / `useScopeMotion` scope animations and gestures to a root element with default transitions, media matching and automatic cleanup. 14.6+: `Reorder` supports keyboard grab-and-move (make reorder lists keyboard-operable, not drag-only); `processFrame` / `stepFrames` give manual frameloop control for deterministic animation tests. 14.7+: `useScroll` takes `scrollXLength` / `scrollYLength` (horizontal scroll-linked animation), `transition.out` sets exit-state transitions, and timeline sequences are mutable with relative label offsets. State the version floor when recommending any of these. (source: https://motion.dev/changelog, 2026-10-18 to 2026-10-27)
- Three.js r187: removes r177-deprecated code, adds EON rough diffuse BRDF and iridescence thickness min/max on `MeshPhysicalMaterial`, and replaces the PMREM CubeUV atlas with cube render targets. Pin r187+ for those options; recheck any PMREM / environment-map code and removed r177 APIs when upgrading. (source: https://github.com/mrdoob/three.js/releases/tag/r187, 2026-10-30)
- Lenis v1.3.27: SVG elements are valid `scrollTo` targets and the `lenis` class is restored after `destroy()`. The taste-skill scenes pin (`lenis@1.3.26` in `references/scenes.md` and `assets/scenes/stage.js`) was not bumped here because those vendored files are refresh-managed; bump to 1.3.27 when touching them. (source: https://github.com/darkroomengineering/lenis/releases/tag/v1.3.27, 2026-10-15)

## impeccable / ui-ux-pro-max / soft-skill (CSS platform, Safari 27.2; keep fallbacks for older browsers)
- Customizable select: style the selected option text with `::field-content`. From Safari 27.2 `::picker-icon` stays visible without `<selectedcontent>`; keep the native `<select>` fallback for older browsers.
- Grid Lanes: `flow-tolerance` is renamed `fit-tolerance` (default `1em`). Use `fit-tolerance` in new code; `flow-tolerance` still works as a deprecated alias and should not be recommended.
- Alignment: `safe` and `unsafe` keywords now combine with `normal`. `safe` keeps large select pickers inside the viewport and absolute/fixed boxes inside their original containing block, so overflow-safe alignment advice can rely on it in 27.2+.
(source for all: https://webkit.org/blog/18515/webkit-features-for-safari-27-2/, 2026-10-26)

## Router-level techniques (apply with any mode)

### Throwaway prototypes (adapted from mattpocock/skills/skills/engineering/prototype)
Use when the question is "what should this look like?" or "does this state model feel right?" before committing to real code.
- Look question: build several radically different variants on one route, switched by a URL search param and a floating bottom bar. Follow the project's existing routing convention; name the files so they read as prototypes.
- Logic question: one double-clickable HTML file with free-play buttons and guided walkthroughs that push the state machine through hard cases, rendering the full state after every action.
- Rules: throwaway from day one, one command to run, in-memory state only, no tests or abstractions. When done, fold the validated decision into real code and keep only the decision on main (prototype lives on a throwaway branch).

### Rams audit lens (adapted from thedotmack/claude-mem/plugin/skills/design-is)
Alternative to the Nielsen scoring in impeccable critique when the ask is "is this good design?" with a plan to follow. Score each of Rams' ten principles 0-3 with at least one cited piece of evidence (file:line, screenshot region, measured value): innovative, useful, aesthetic, understandable, unobtrusive, honest, long-lasting, thorough in detail, environmentally friendly (bundle weight, attention, cognitive load), as little design as possible. Gather evidence first (interactive-element count, spacing and type scales, distinct colors, lowest contrast, states present: empty/loading/error/success/focus/disabled), then score. Verdict: NEW (nothing exists yet), REFINE, or REDESIGN, followed by a plan prompt for that outcome.

### React/Tailwind pre-build guardrails (adapted from Leonxlnx/taste-skill/skills/taste-skill-v1)
Before writing code in a React/Tailwind project:
- Read `package.json` before importing any third-party library; if it is missing, give the install command first.
- Lock the Tailwind version: no v4 syntax in v3 projects. In v4 use `@tailwindcss/postcss` or the Vite plugin, not `tailwindcss` as a PostCSS plugin.
- Use one icon library with one global `strokeWidth`; no emojis in markup.
- Hero height `min-h-[100dvh]`, never `h-screen`; CSS Grid instead of flex percentage math.
- Magnetic or cursor-follow effects: drive them with `useMotionValue` outside the render path, not `useState` on mousemove.

### Motion review rubric (adapted from sickn33/agentic-awesome-skills review-animations, 2026-10-31)
Use when reviewing changed animation code (alongside impeccable animate). Default to flagging; give a Block or Approve verdict with a fix per finding. Justify exceptions, and never force fades when the user asks for no motion.
- Frequency gate first: keyboard-initiated and 100+/day actions get no animation; tens/day get reduced motion; occasional gets standard; rare or first-time moments can carry delight. "It looks cool" on a frequently seen element is a block.
- `ease-out` or a custom curve for enter/exit (`ease-in` on UI delays the moment the user watches); UI motion under ~300ms unless justified.
- Popovers, dropdowns and tooltips scale from their trigger via `transform-origin`, not center (modals stay centered). Never start from `scale(0)`; use `scale(0.9-0.97)` plus opacity.
- Rapid or gesture-driven motion (toasts, toggles, drags) must be interruptible and retarget from current state.
- No `transition: all`; animate `transform` and `opacity`, profile anything else (`width`, `height`, `margin`, `top`, `left`).
- Honor `prefers-reduced-motion` and gate hover animation behind `@media (hover: hover) and (pointer: fine)`.
- Asymmetric timing: deliberate actions (press, hold, destructive confirm) run slower, system responses snap.

### Narrow-width overflow gate (adapted from sickn33/agentic-awesome-skills design-spatial, 2026-10-31)
- Do not call a web UI done until `document.documentElement.scrollWidth - document.documentElement.clientWidth` is `0` at a dev width and again at <=1024px and ~390px, measured in the same turn. Any change that adds an item to a horizontal row (nav tab, toolbar button, chip) re-arms the check.
- Header, nav and toolbar rows use `flex-wrap: wrap`, not `nowrap`. Treat `overflow-x: clip` (preferred over `hidden`, it keeps `position: sticky` working) as a net, not the fix: find the offender (`getBoundingClientRect().right > innerWidth`).
- Judge the rendered screenshot with a separate subagent that did not write the page and is told to hunt for collisions, edge tangents, lopsided weight and breakage at some width; fix, re-render, re-judge.

### Async state rules (adapted from sickn33/agentic-awesome-skills react-ui-patterns, 2026-10-31)
- Show a loading indicator only when there is no data to display (`loading && !data`); a spinner on refetch flashes stale UI.
- Skeleton for known content shape (lists, cards, initial page load); spinner for unknown shape, modal actions, button submits and inline operations.
- Error hierarchy: inline field error, toast (recoverable, retry), banner (page-level, data still usable), full screen (unrecoverable). Never swallow an error silently; disable the trigger during async work; every list gets an empty state with a next action.

### AI-tell checklist for review (adapted from sickn33/agentic-awesome-skills styleseed-design-review, 2026-10-31)
Add to impeccable audit when a UI "looks AI-generated". Cite file:line, respect the project's real design system (deliberate high-contrast or mixed-radius designs are not defects), and put accessibility and task completion before cosmetics.
- Coherence: mixed corner radii, two or more accent colors, emoji used as UI icons, mixed shadow languages, mixed icon families or stroke weights, inconsistent control heights.
- Color: pure `#000` text (use roughly `#2A2A2A`), a normal/OK state shown in a status color instead of neutral grey, status color on most rows (color should mark the minority needing attention), decorative hues (gold stars, rainbow dots), status by color alone.
- States and copy: missing empty/loading/error state on a data surface, buttons that do not name the action ("Submit" vs "Send $2,400"), blaming or system-speak errors.

### Default-fail visual acceptance (adapted from sickn33/agentic-awesome-skills ui-visual-validator, 2026-10-31)
- Assume the change has not met its goal until observed pixels prove it: compare baseline vs candidate screenshots (Playwright visual comparison) across breakpoints, dark mode, and loading/error states.
- A screenshot cannot prove alt text, accessible names, keyboard order, focus trapping or screen-reader behavior; inspect the DOM/accessibility tree and test interaction, and label untested criteria unknown. Measure contrast from computed colors, not from the image.
