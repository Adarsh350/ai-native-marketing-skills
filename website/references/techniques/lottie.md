# Lottie (playback only)

Use when a designer-authored vector animation must ship (icon animation, small illustration loop). Tier T3-ish; load lazily. Not for the signature moment unless it passes the taste-floor section 9 checks.

## Scope
- **Playback only.** Use `@lottiefiles/dotlottie-react` (or `dotlottie-web`) to play `.lottie` / `.json` files that are client-supplied or carry a Lottie Simple License / CC0 / own-authored. Record the source and licence in `ASSETS.md`.
- **Excluded:** Rive and Spline runtimes (watermark, splash screen, heavy runtime, paid removal). Do not add them. If the client insists, flag it as a cost decision for the operator.
- Do not build a Lottie authoring pipeline. For custom motion write SVG (`svg-motion.md`) or CSS.

## Recipe
```tsx
"use client";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
export function Spot({ src, poster }: { src: string; poster: string }) {
  return <DotLottieReact src={src} loop autoplay={false} renderConfig={{ autoResize: true }} />;
}
```
- Load with `next/dynamic` in a client wrapper, only when the element nears the viewport (`IntersectionObserver`). Pause offscreen and on hidden tab.
- Keep files small: prefer `.lottie` (compressed), under ~100 KB; no embedded raster images. Fixed `width` / `height` or `aspect-ratio` on the container to avoid CLS.
- Render a poster `<img>` (or the first frame as inline SVG) in the container; that is the LCP-safe state. Swap to the player after idle.
- Accessible text: decorative loops get `aria-hidden="true"`; informative ones get a text alternative next to them.
- Runtime is WASM-based; confirm the version and bundle size before shipping (verify at use: https://developers.lottiefiles.com).

## Reduced motion
Under `prefers-reduced-motion: reduce` do not mount the player: show the poster (the TF section 5 rule for video-like motion). If a loop must stay for meaning, play once and stop on the last frame.

## No JS
The poster image is plain HTML inside a `<noscript>`-safe container, so without JavaScript the first frame shows and nothing is broken. Never put essential copy inside the animation.

## Do not
- Autoplay several Lotties at once, or loop one forever beside body text.
- Ship a Lottie where a CSS transition or inline SVG does the job.
