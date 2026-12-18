# Walkthrough video

A scripted tour of a live page, recorded and finished as a short product video. Pipeline: record, optionally frame-capture, compose in HyperFrames, encode.

## Pipeline
1. **Record.** `scripts/record-walkthrough.mjs` drives Playwright with `recordVideo` sized to the viewport, an eased DOM cursor and steps from `walkthrough.json`: `[{ action, selector, text?, waitMs }]`. Use the built production site (`next start`), not the dev server, so there is no overlay and timings are real. Write the steps to show one idea each; 20-45s total.
2. **Choose a source.**
   - *Video mode:* the raw `.webm`, downscaled if needed. Simple, but the screen recorder's timing is not exactly repeatable.
   - *Frames mode:* run the script with `--frames` to write deterministic 30fps PNGs. Same input always gives the same frames, so HyperFrames can seek them exactly. Prefer this when a zoom or cut must land on a specific frame.
3. **Compose in HyperFrames** (`hyperframes` skill): lay the footage in an HTML composition, add GSAP zooms (scale + translate toward the element being discussed, ease in/out, 0.6-1.0s), captions as real text, and cuts at chapter boundaries. HyperFrames renders locally; paid cloud engines stay off unless the brief records a yes.
4. **Encode** per `references/media.md` §5 (H.264, AAC off if silent, `+faststart`, poster frame, WebM optional). Make a second smaller encode for mobile (<=760px wide).
5. **Embed** per media.md §6: poster `<img>`, `preload="none"` or `metadata`, `muted playsinline`, no autoplay with sound, captions or a transcript in HTML.

## Remotion (optional)
Remotion is an alternative compositor for React-based motion graphics. It is x64-only here (no win-arm64 build of its renderer), so run it on another machine or skip it. Default to HyperFrames.

## Craft
- Zoom to what is being said; never leave the full page for more than ~3s without a move.
- Cursor: eased, with small overshoot, hides when idle. No jitter from raw coordinates.
- Hide real personal data in the recorded page; use seeded demo content.
- Keep text legible after scaling to the mobile encode: test at 390 wide.

## Gotchas
- Recording at DPR 1 and then zooming 2x looks soft. Record at the larger of the two, or zoom less.
- Fonts/images must be loaded before step 1 (`waitMs` after navigation, or wait for `document.fonts.ready`).
- Animations in the page that loop will make frames mode non-repeatable; pause them with `prefers-reduced-motion` emulation only if the real page respects it, else freeze via the script.

## States on the page
- **Reduced motion:** poster image only, plus a transcript or caption text; no autoplay.
- **No JS:** poster `<img>` linking to the video file, with the transcript in HTML.
- **Save-data / mobile:** poster, or the small encode on tap.

## Verify
Duration and size of both encodes; poster exists; transcript present in HTML; a frame grab at each chapter boundary shows the intended element zoomed.
