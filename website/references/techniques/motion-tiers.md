# Motion tiers (T0-T5)

Ladder from cheapest to heaviest. Start at the lowest tier that delivers the idea; climb only with a reason written in the brief. Native CSS first. GSAP only for pin, scrub or multi-step timelines. **One scroll engine per page** (native `animation-timeline` or GSAP ScrollTrigger, never both fighting over the same element).

| Tier | What | Typical cost | Use when |
|---|---|---|---|
| T0 | Static, states only (hover, focus, `@starting-style` enter) | 0 KB JS | Every element by default |
| T1 | CSS transitions and keyframes | 0 KB JS | Micro-interactions, reveals |
| T2 | Scroll-driven CSS (`scroll-driven-css.md`) | 0 KB JS | Progress bars, scroll reveals, parallax on media only, desktop tree only |
| T3 | `motion/react` (secondary motion), View Transitions | ~5-18 KB gz | Layout, presence, gestures, route changes |
| T4 | GSAP + ScrollTrigger (`gsap-scroll.md`) | ~30-45 KB gz | Pin, scrub, timelines, SplitText |
| T5 | WebGL / three (`webgl-shaders.md`, `three-r3f.md`) | 40-180 KB gz lazy | The signature moment only, desktop |

Budget: signature JS <=12 KB gz excluding the lazy WebGL chunk (taste-floor section 9). Total motion stays inside the Lighthouse targets: LCP <=2.5s, CLS <=0.05, INP <=200ms. Animate `x`, `y`, `scale`, `opacity` (Motion 14.2+ accelerates the independent props; prefer them to a `transform` string). Never animate layout properties. (verify at use: motion.dev/changelog)

## Reduced-motion map (canonical, from taste-floor section 5)
| Motion | Under `prefers-reduced-motion: reduce` |
|---|---|
| Video | Poster, never fetched |
| Spotlight | Static lit position |
| WebGL | One static frame |
| Sweeps | Static rest frame |
| Fades | Stay (opacity and colour only, no movement) |

The signature moment keeps its static state. Implement with `@media (prefers-reduced-motion: reduce)` in CSS, `gsap.matchMedia()` for GSAP, and `useReducedMotion()` or `<MotionConfig reducedMotion="user">` for Motion.

## No-JS state
Content must be readable without JavaScript. Reveals start visible and are hidden only by a class added by script (`html.js .reveal`), or by `@starting-style` / scroll-driven CSS that degrades to visible. A `<noscript>` rule that forces final states is the backstop.

## Secondary motion with `motion/react`
Import from `motion/react` (package `motion`). Motion+ is a paid licence: use it only after an explicit yes from the operator. Version floors (source: https://motion.dev/changelog, noted 2026-10; verify at use):
- 13+: filter non-DOM props with `<MotionConfig isValidProp={...}>`; do not add `@emotion/is-prop-valid`.
- 14.1+: `animateLayout` (vanilla layout animation) lives in `motion`.
- 14.2+: hardware-accelerated `x`, `y`, `scaleX`. 14.3+: `stagger()` takes `grid` and `from: "edges" | "random"`; `scaleZ` supported.
- 14.4+: drag gesture in the vanilla API. 14.5+: `scopeMotion` / `useScopeMotion` scope animations to a root with automatic cleanup.
- 14.6+: `Reorder` supports keyboard grab and move, so lists must never be drag-only. `processFrame` / `stepFrames` give deterministic frames in tests.
- 14.7+: `useScroll` `scrollXLength` / `scrollYLength` for horizontal scroll effects; `transition.out`; mutable timeline sequences.
- Motion UI 5.x FX (WebGPU canvas of live HTML) is Motion+ licensed, not MIT; needs `motion` 14.14+.

Working notes: `motion` components for entrances; `useInView` for scroll-triggered reveals; `layout` / `layoutId` for shared elements and reorders; `useMotionValue` + `useTransform` for scroll- or cursor-linked values; `AnimatePresence` only for presence inside a page (routes use `view-transitions.md`). Query Context7 for the current API before advanced hooks.

## Split text accessibility
SplitText (GSAP) and Motion UI `splitText` wrap characters in spans. Motion UI 5.1 removed the container `aria-label` it used to add, so give the element its own accessible text (`aria-label` on the heading, spans `aria-hidden`), call `revert()` on unmount and before resize re-splits, and keep a plain-text fallback for no-JS and reduced motion.
