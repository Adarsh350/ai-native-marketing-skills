# Scroll-driven CSS

Tier T2: scroll-linked effects in pure CSS, off the main thread, zero JS. Use for progress indicators, section reveals and media parallax (parallax is the desktop tree only). Anything needing pin, snap-to-timeline or sequencing is GSAP (`gsap-scroll.md`).

## Recipe
```css
@supports (animation-timeline: view()) {
  .reveal {
    animation: rise linear both;
    animation-timeline: view();
    animation-range: entry 0% cover 30%;
  }
  .progress {
    animation: grow linear both;
    animation-timeline: scroll(root block);
  }
}
@keyframes rise { from { opacity: 0; translate: 0 24px } to { opacity: 1; translate: 0 0 } }
@keyframes grow { from { scale: 0 1 } to { scale: 1 1 } }
```
- Put the animation inside `@supports`; outside it the element simply renders in its final state. That is the whole fallback.
- `view()` timelines track an element crossing the viewport; `scroll()` tracks a scroller. Name a timeline with `view-timeline-name` / `animation-timeline: --name` when the animated element is not the observed one.
- `animation-range` picks the slice (`entry`, `exit`, `cover`, `contain`). Tune per element; do not reuse one range everywhere.
- Use individual transform properties (`translate`, `scale`, `rotate`) so effects compose.
- Animate `opacity`, `translate`, `scale`, `clip-path`, `filter` only. No layout properties.
- Support: Chromium 115+, Safari 26+; Firefox is behind a flag (verify at use: caniuse `css-scroll-timeline`). Treat as progressive enhancement and test the unsupported state.

## Reduced motion
```css
@media (prefers-reduced-motion: reduce) {
  .reveal, .progress { animation: none; opacity: 1; translate: none; scale: none; }
}
```
Keep a plain opacity fade at most (taste-floor section 5). A progress bar may stay: it is information, not movement of content.

## No JS
Nothing here needs JavaScript, so the no-JS state equals the supported-browser state. Verify that without JavaScript every revealed element is visible at its final position.

## Do not
- Mix this with ScrollTrigger on the same element (one scroll engine).
- Parallax on text, or scroll-jacking.
- Rely on `animation-timeline` for essential content visibility.
