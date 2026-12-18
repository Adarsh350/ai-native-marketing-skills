# Image-sequence scrub

A pre-rendered sequence driven by scroll: a product turning, an object assembling. Frames are images, so playback is exact and reliable, unlike video seeking. Source frames come from `blender-turntable.md`, a render, or extracted video. Reusable component: `templates/media/ScrollScrub.tsx`.

## Encode (ffmpeg, PowerShell)
```powershell
# extract or take frames at 12fps, then size and compress
ffmpeg -i turn.mp4 -vf "fps=12,scale=1280:-2" -c:v libwebp -quality 72 desk\f_%03d.webp
ffmpeg -i turn.mp4 -vf "fps=12,scale=720:-2"  -c:v libwebp -quality 70 mob\f_%03d.webp
```
- Desktop 1280w, mobile 720w, 12fps. ≤60 frames at ≤40KB mobile; ≤85 at ≤70KB desktop; total within MD §5.
- Two separate frame sets and two trees: mobile never requests the desktop set.
- The poster is a real `<img>` in server HTML and is the LCP; frame 1 and the poster are the same image.

## Playback
1. Render the poster `<img>` on the server. A canvas sits over it, hidden until frame 1 is drawn.
2. After `load` and idle, preload in chunks: first 6 frames, then the rest in batches of ~10 with `decode()`. Never preload all at window load.
3. Progress comes from native scroll: an `IntersectionObserver` on a tall section, and a single rAF loop while visible, reading the section's `getBoundingClientRect` for 0..1. No second scroll engine.
4. Map progress to a frame index, draw only when the index changes, lerp slightly for smoothness (0.15-0.2).
5. Draw with `drawImage` into a canvas sized to host x min(dpr,1.5).
6. Hold the section sticky; its height in `vh` sets scroll length (about 250-400vh).

## Alternative: all-intra video
For a long, high-detail sequence encode H.264 with every frame a keyframe so seeks are instant (see `video-scrub-chapters.md`): `ffmpeg -i in.mp4 -c:v libx264 -g 1 -crf 22 -an -movflags +faststart out.mp4`. Desktop only; it is large. Prefer frames for short turns.

## States
- **Reduced motion:** show the final (resolved) frame as a still; no scrub.
- **Save-data (`navigator.connection.saveData`) or slow connection:** poster only; do not preload frames.
- **No JS:** the server poster `<img>` with alt text and the product copy in HTML.
- **Failed frame load:** keep the last good frame; do not blank the canvas.

## Gotchas
- Cache headers: frames are immutable, serve with long cache and hashed names.
- Memory: 100 decoded 1280x720 frames is about 360MB if all are held as bitmaps. Keep `Image` elements and let the browser manage decode, or limit the window of live bitmaps.
- Aspect: letterbox with `object-fit: cover` math in the draw call, not CSS on the canvas.
- Do not pin with a library when sticky CSS does it.

## Verify
Network panel: frames arrive after `load`, none on mobile from the desktop set; LCP element is the poster; scroll to 0, 0.5 and 1 and screenshot to confirm the frames; reduced-motion run shows the final frame.
