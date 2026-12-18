# three.js and react-three-fiber

Interactive 3D objects only, desktop tree only. Pre-rendered turns, hero renders and assembly sequences belong to `blender-turntable.md` / `image-sequence-scrub.md`. three.js never ships in `ui/mobile`.

## Versions (verified 2026-12-04, npm view)
three 0.187 (r187), @react-three/fiber 9.8, @react-three/drei 10.7, troika-three-text 0.54. R3F v9 pairs with React 19 (v8 with React 18). Recheck with `npm view` at use; pin exact versions.

## Renderer
- `three/webgpu` exports `WebGPURenderer`, which uses WebGPU where available and falls back to WebGL2 automatically (source: threejs.org/manual webgpurenderer, 2026-12-04). The fallback only covers standard features: compute shaders do not run on it. If the effect needs compute, it needs a poster fallback too.
- Materials for that path are written with TSL (node materials), not `onBeforeCompile` strings. Do not mix the two in one scene.
- Plain `WebGLRenderer` is still fine and smaller when no TSL or compute is needed. Default to it unless the brief says otherwise. Browser coverage of WebGPU varies by platform (verify at use).
- r186+ renames (source: FIELD-UPDATES): `PCFSoftShadowMap` is removed (use `PCFShadowMap` or `VSMShadowMap`); `renderer.dispose()` is async, so `await` it; `Source` is now `TextureSource`.

## Budget
three chunk <=180KB gz, lazy, desktop only, counted once with the TF §9 desktop budget. Import named exports from `three` (it tree-shakes); do not pull all of drei: import the single helper you use.

## Loading in Next
`next/dynamic(() => import('./Scene'), { ssr: false })` is invalid in a Server Component. Put it in a small `'use client'` wrapper and render that wrapper from the page. Render the poster `<img>` on the server, mount the canvas after `load` and idle.

## R3F v9 rules
- `<Canvas dpr={[1, 1.5]} frameloop="demand">`. Use `frameloop="always"` only when something animates continuously; otherwise call `invalidate()` on pointer, scroll or state change.
- Never `setState` inside `useFrame` (re-render at 60Hz). Mutate refs, uniforms and object properties directly.
- Repeated objects (particles, grids, bolts): `InstancedMesh`, one draw call. Never map 500 `<mesh>` elements.
- Dispose on unmount what you create by hand (geometries, materials, textures, render targets). R3F disposes declarative children; it does not dispose objects you built in `useMemo`, and shared assets from `useGLTF` are cached, so do not dispose those on a single unmount.
- Context loss: handle `webglcontextlost` on `gl.domElement` (`preventDefault`), show the poster, and rebuild on restore. R3F does not decide that for you.
- Pause offscreen: `IntersectionObserver` flips `frameloop` between `"never"` and `"demand"`.
- Pointer events on meshes use raycasting: keep it to the few meshes that need it (`raycast={() => null}` on the rest).
- Splats (Gaussian) are opt-in only, always with a poster and a loading state; they are heavy and not a default.

## Lighting and look
One key light plus an environment map beats five lights. Use a baked or small HDR (<=256KB) for reflections. Tone mapping on, `outputColorSpace` sRGB. Soft shadows cost the most; bake a contact shadow into a plane when the object does not move much.

## States
- **Reduced motion:** no autorotate or inertia; render one frame at a composed angle, controls still allowed if user-driven. Or swap to the poster.
- **No JS:** server poster `<img>` with real alt text and the same copy in HTML.
- **Mobile / save-data / no WebGL:** poster or turntable video (`3d-asset-pipeline.md`); never mount three.

## Verify
Chunk gz size; Lighthouse with the canvas mounted; `renderer.info` shows draw calls and geometries stable after route change (no growth = disposed); console free of context warnings.
