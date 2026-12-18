# SVG motion

Tier T1-T2: line draws, path reveals, morphs and path-following with inline SVG and CSS. Cheapest way to give an icon or illustration life, with no runtime.

## Recipes
- **Line draw** (stroke reveal): set `pathLength="1"` on the path, then animate the dash.
```css
.draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 1.2s var(--ease-out) forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
```
Tie it to scroll with `animation-timeline: view()` inside `@supports` (`scroll-driven-css.md`).
- **Path-following**: `offset-path: path("M...")` plus `offset-distance` keyframes moves an element along a curve in plain CSS.
- **Shape morph**: CSS `d: path("...")` transitions between two paths with the same command structure (Chromium; verify at use). Otherwise GSAP MorphSVG (free, `gsap-scroll.md`) for cross-structure morphs.
- **Mask / clip reveal**: animate a `clip-path` or an SVG `<mask>` rect; cheaper than animating the artwork.
- **Hover**: transition `stroke`, `fill`, `transform` on the SVG's own classes; hover only inside `@media (hover: hover) and (pointer: fine)`.

## Authoring
- Inline the SVG (not `<img>`) when CSS must reach inside it; use `<img>` or `next/image` for static art.
- Optimise with SVGO (keep `viewBox`, drop fixed `width` / `height`); give it a `viewBox` and CSS sizing so it never shifts layout.
- One icon library and one stroke weight across the site (taste-floor section 4); do not mix drawn and library icons carelessly.
- Use `transform-box: fill-box; transform-origin: center` so transforms rotate around the shape, not the SVG origin.
- Animate `transform`, `opacity`, `stroke-dashoffset`, `clip-path`. Avoid animating the `d` of large paths per frame, and avoid SVG `filter` on scrolling content.
- Informative graphics get `role="img"` plus `<title>`; decorative ones get `aria-hidden="true"`. Charts belong to the `dataviz` skill.

## Reduced motion
```css
@media (prefers-reduced-motion: reduce) {
  .draw { animation: none; stroke-dashoffset: 0; }
  .follow { animation: none; offset-distance: 100%; }
}
```
Show the finished drawing at rest (the rest-frame row of the TF section 5 map). Fades may stay.

## No JS
Everything above is CSS and markup, so it runs without JavaScript. Make the default CSS state the finished artwork (dash offset 0) and apply the start state only inside the animation or `@supports (animation-timeline: view())`, so a blocked stylesheet feature never leaves an empty graphic.
