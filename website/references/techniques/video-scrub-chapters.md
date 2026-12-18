# Video scrub with chapters

Pattern: a tall sticky section; the scroll position seeks a pre-rendered video, and timed captions (chapters) change as the frame advances. Reads as a story told by scrolling. Learned from a production homepage; written fresh here. For short turns prefer frames (`image-sequence-scrub.md`); use video when the sequence is long.

## Structure
`<section>` is several viewports tall; inside it a `position: sticky` stage holds the `<video>` (muted, `playsinline`, `preload="auto"`, no controls) and the chapter list. Progress `k` = section top travelled / (section height - viewport height), clamped 0..1.

## Encode
- **All-intra:** every frame a keyframe, so a seek lands without decoding from a distant keyframe: `ffmpeg -i in.mp4 -c:v libx264 -g 1 -crf 22 -pix_fmt yuv420p -an -movflags +faststart out.mp4`. Files are big; keep clips <=15s and 1280w.
- **Mobile encode:** a second, smaller file (<=720w, higher crf) used at viewport <=760px; pick it by `matchMedia` and set `src` in JS so only one downloads.
- Constant frame rate, known fps (e.g. 25). Fade the final fraction of a second to black only if the design wants it, and subtract that from the scrub range.
- A poster frame (JPEG) matching frame 1, and a "resolved" poster for reduced motion.

## Seek loop
- One rAF loop that runs only while the section is on screen; restart it from a passive `scroll`/`resize` listener. No loop when offscreen.
- Ease: `shown += (target - shown) * 0.2`, snap when within half a frame so it lands instead of crawling.
- Seek by whole frames: compute `f = round(shown * fps)`, remember the last requested frame, and set `currentTime = (f + 0.5) / fps` only when `f` changed and `!video.seeking`. Comparing against `currentTime` re-seeks forever in browsers that report a snapped value.
- Never call `play()` for scrubbing.

## iOS unlock
iOS Safari does not paint seeks until the element has played once. On `loadedmetadata` do `video.play().then(() => video.pause()).catch(() => {})` once. Needs `muted` + `playsinline`.

## Chapters
A list of `{ start, title, text }` where `start` is a fraction (0..1) of the scrub range, matched to the footage by looking at frames, not guessed. The active chapter is the last one with `start <= shownFraction`, using the eased frame position so captions follow the picture, not the raw scroll. Set state only when the index changes. Toggle a `data-active` attribute and animate with opacity/transform only. Keep a visible progress indicator.

## States
- **Reduced motion:** do not attach a source or scrub; show the resolved poster, with every chapter's copy visible as a normal list.
- **No JS:** the poster plus the full chapter list in HTML (chapters are content, not script-generated).
- **Save-data:** poster, no video download.
- **Metadata fails:** the progress indicator and captions still advance from `k`.

## Gotchas
- `video.duration` is NaN until metadata; guard it.
- Safari throttles seeks; the frame-change guard keeps it from queueing.
- Two trees: scrub video is desktop-first; the mobile tree can use this at the small encode or a chaptered still sequence. Decide per brief.
- Do not pin with a second scroll engine; sticky + one rAF is enough.

## Verify
Both encodes exist; only one is requested per viewport; scroll to chapter boundaries and screenshot the right caption; iOS Safari (or WebKit via Playwright) seeks paint; reduced-motion and JS-off show the poster and full copy.
