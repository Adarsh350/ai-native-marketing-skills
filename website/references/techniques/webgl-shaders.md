# WebGL shaders (OGL or raw)

Use for one fullscreen or single-mesh fragment effect: a relit plate, a displacement. A shader-gradient mesh or gradient field is banned (TF §9.6). If you need scene graphs, loaders or physics, see `three-r3f.md`. Desktop tree only; `ui/mobile` gets a still, a CSS effect or a short video.

## Choose
- **Raw WebGL2**: one quad, one program, a few uniforms. Smallest. Pick this when you will write the shader anyway.
- **OGL** (npm `ogl`, 1.0.x, verified 2026-12-04, npm view): tree-shakes to a few KB; use for a Mesh/Program/Renderer without hand-rolling buffers. Budget: whole WebGL chunk <=40KB gz (TF §9 desktop budget, counted once).
- Anything bigger than that is three.js, which has its own 180KB line.

## Contract
1. **Poster first.** The server renders a real `<img>` (the LCP). The canvas fades in over it after the first frame is drawn. The poster stays the final state when WebGL fails.
2. **Capped DPR.** `dpr = Math.min(devicePixelRatio, 1.5)`. Full-screen fragment work at 2-3x is the usual jank source. Drop to 0.75x on a sustained slow frame (average over ~30 frames), never mid-gesture.
3. **Pause when unseen.** `IntersectionObserver` on the host stops the rAF loop; also stop on `document.hidden`. One rAF for the whole page, not one per effect.
4. **Context loss.** Listen for `webglcontextlost` (call `preventDefault()` so restore can fire), stop drawing, show the poster; on `webglcontextrestored` rebuild program, buffers and textures. Never assume the old handles are valid.
5. **Own the lifecycle.** On unmount: cancel rAF, remove listeners, delete program/buffers/textures, and call `WEBGL_lose_context.loseContext()`. Strict-mode double mount must not leak a second context.
6. **Texture loads** are async and CORS-bound: cross-origin textures need `crossOrigin="anonymous"` and a matching header, or the upload throws a security error.
7. **No time in the shader without a clock.** Drive `uTime` from a value you pass in, not `performance.now()` inside the loop, so capture can set it.

## Capture hook (QA and HyperFrames)
Expose `window.__renderFrame = (t) => { uTime = t; draw(); }` and create the context with `preserveDrawingBuffer: true` only when a `?capture` flag is present (it costs memory). The review harness then steps frames deterministically instead of racing the live loop; put `data-signature` on the signature section so the strip scrolls it into view first (else it captures from the page top).

Headless Chromium on this Windows ARM box has no real GPU. Launch with `--use-angle=d3d11-warp` (software D3D11) so WebGL2 exists at all; frame rate there says nothing about real hardware, only that the output is correct.

## Gotchas
- Premultiplied alpha: a transparent canvas over a photo needs `premultipliedAlpha` set to match what the fragment writes, or edges halo.
- Float precision: use `precision highp float;` in fragment shaders when doing uv math over large plates; mobile GPUs default to mediump.
- Resize: observe the host with `ResizeObserver`, not `window.resize`, and re-set the viewport and uniforms in the same tick.
- Do not branch on pointer type inside the shader; branch in JS and pass a uniform.

## States
- **Reduced motion:** render one still frame (fixed `uTime`, no pointer follow) or keep the poster; no loop.
- **No JS / pre-hydration:** the server `<img>` poster plus real text. Nothing depends on the canvas.
- **Save-data or weak GPU (`navigator.deviceMemory` <=2, or failed shader compile):** poster only.
- **Touch / no pointer:** a slow scripted drift, or poster.

## Verify
Bundle size of the chunk <=40KB gz; poster present in the HTML; console clean after forcing `loseContext()` and restoring; frame step via `__renderFrame` produces identical pixels twice.
