# WebGL text

Rule: real DOM text always exists. WebGL text is a visual layer on top, never the only copy. Search engines, screen readers, selection and translation all read the DOM.

## When it earns its place
A headline that must warp, melt or sit inside a 3D scene. If a CSS transform, `mix-blend-mode`, `clip-path` or SVG filter does the same, use that and skip WebGL.

## Options
- **troika-three-text** (0.54, verified 2026-12-04, npm view): SDF text for three.js or R3F, generated in a worker, any font file (TTF/OTF/WOFF). Good for a few words or lines. It parses fonts at runtime, so preload the one file you use and subset it.
- **MSDF atlas** (msdf-bmfont-xml or similar, then a shader): sharper corners at small sizes and works in raw OGL; you pre-generate the atlas per font and per charset, so it suits fixed copy.
- **Canvas-to-texture** for single static strings: cheapest, but blurs under scale.

## Pattern
1. Render the headline as normal DOM, styled and visible.
2. Measure its box (`getBoundingClientRect`, after fonts are ready: `document.fonts.ready`).
3. Mount the canvas beneath/over it, place the text mesh at the same box, then hide the DOM text visually (`color: transparent`) but keep it in the accessibility tree. Never `display: none` or `aria-hidden` on the only copy.
4. On resize or font swap, re-measure and update; do not trust cached rects.

## Gotchas
- Fonts: the DOM text and the GL text must use the same file and metrics, or the swap jumps. Same weight, same letter-spacing.
- Troika outputs one draw call per Text; batch lines into one Text with line breaks.
- `sync()` is async; the first frame is empty. Keep the DOM text visible until sync resolves, then swap.
- Dispose the Text object on unmount (`text.dispose()`).
- Hit-testing and selection are lost on the GL layer: keep links as DOM.
- Contrast: effects that lower letterform contrast still have to pass the contrast check on the DOM text.

## Budget
Counts inside the three chunk budget (`three-r3f.md`); desktop only. Mobile tree uses the DOM text with CSS effects.

## States
- **Reduced motion:** the DOM text, no animated distortion; a still GL frame is optional.
- **No JS:** the DOM text is the page; it must read well alone.
- **WebGL failure:** restore the DOM text colour immediately.

## Verify
Disable JS and WebGL: headline still visible and selectable. Screenshot with GL on and off: positions match within 2px. The headline appears in the HTML source.
