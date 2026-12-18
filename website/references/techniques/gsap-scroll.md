# GSAP scroll (T4)

Use only for pin, scrub or timelines that native CSS cannot do. GSAP is free including every plugin (ScrollTrigger, SplitText, Flip, MorphSVG and the rest), commercial use included, via the plain `gsap` npm package (verified 2026-12-04, https://webflow.com/blog/gsap-becomes-free). The one restriction: no building a competing visual animation builder; check the licence text at https://gsap.com/community/standard-license/ for odd cases. Do not claim a paid GSAP seat in budgets.

## Setup rules
- Register plugins **once** (`gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)`) in a single client module, not per component.
- React: `useGSAP(() => {...}, { scope: ref })`. It wraps `gsap.context()`, so tweens and triggers revert on unmount. Never raw `useEffect` plus manual kill.
- Wrap every scroll effect in `gsap.matchMedia()`:
```ts
const mm = gsap.matchMedia();
mm.add({ ok: "(prefers-reduced-motion: no-preference) and (min-width: 1024px)" }, (ctx) => {
  if (!ctx.conditions?.ok) return;
  gsap.timeline({ scrollTrigger: { trigger: el, pin: true, scrub: 0.6, end: "+=120%" } })
    .to(".layer", { yPercent: -20, autoAlpha: 1 });
});
```
- Animate `transform` (`x`, `y`, `scale`, `rotate`) and `autoAlpha` only. No `top`, `left`, `width`, `height`.
- `ScrollTrigger.refresh()` after fonts and images settle (`document.fonts.ready`, image `decode()`); set explicit `aspect-ratio` so refresh does not shift layout.
- Mobile tree: no pinned scrub by default (mobile-native.md); matchMedia above keeps it desktop-only.

## Smooth scroll (Lenis)
Optional; skip unless the brief asks. Lenis 1.3.x (1.3.29 noted 2026-11-26, verify at use: https://github.com/darkroomengineering/lenis/releases). Drive it from GSAP, one RAF loop:
```ts
const lenis = new Lenis({ autoRaf: false, allowNestedScroll: "smooth" });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
```
- `allowNestedScroll: "smooth"` (1.3.29+) smooth-scrolls nested scrollable elements; `Lenis.get(element)` returns their instances. Pin lenis >= 1.3.29 to use it.
- Destroy on unmount; disable entirely under reduced motion (`lenis.destroy()` inside the matchMedia branch).

## SplitText
Free and rewritten. Create inside `useGSAP`, call `split.revert()` on cleanup and before re-splitting on resize (`autoSplit: true` handles it). Give the element its own accessible text; see `motion-tiers.md` split-text note.

## Reduced motion (prefers-reduced-motion)
The matchMedia condition above is the gate. In the `reduce` branch set final state with `gsap.set` (visible, un-pinned, rest frame), per the TF section 5 map in `motion-tiers.md`. A fade may remain.

## No JS (works without JavaScript)
Server-render content in its final visible state. Hide initial state with a script-added class (`html.js`), never in static CSS, so a failed or blocked bundle leaves a readable page. GSAP is `next/dynamic` or route-scoped; keep it out of the shared bundle.

## Do not
- Combine with CSS `animation-timeline` on the same element.
- Create triggers in render; always inside `useGSAP`.
- Leave `markers: true` or `will-change` site-wide.
