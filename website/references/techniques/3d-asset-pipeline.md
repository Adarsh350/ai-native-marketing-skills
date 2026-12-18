# 3D asset pipeline

Get a model from licence to a page-ready GLB, with provenance recorded.

## Sources (CC0 first)
Poly Haven (models, HDRIs, textures), ambientCG (materials), Kenney (low-poly kits). Record every asset as a row in `ASSETS.md`: name, source URL, licence, date, file path, size. A model with no row does not ship. Client-supplied CAD or scans go through the same optimiser but keep their own licence note.

## Optimise
Run from a scratch folder, never the site root: `@gltf-transform/cli` pulls its own `sharp` and crashes when the project already has a different one.
```powershell
New-Item -ItemType Directory -Force $env:TEMP\gltf | Out-Null
Set-Location $env:TEMP\gltf
npx --yes @gltf-transform/cli@4.5.1 optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024
```
(verify at use (checked 2026-12): the `@gltf-transform/cli@4.5.1` pin; `optimize --help` lists `--compress <method>` with Draco / Meshopt / quantization, `--texture-compress` with KTX2 / AVIF / WebP / auto, `--texture-size` default 2048, `--meshopt-level` medium|high.)
- Meshopt needs the decoder at runtime: three's `GLTFLoader.setMeshoptDecoder(MeshoptDecoder)`; drei's `useGLTF` handles it.
- Draco needs a decoder path and a worker; prefer Meshopt for simplicity.
- **No KTX2 on win-arm64**: the toolchain's basis encoder is not available, so use WebP. KTX2 is fine if the build runs on another machine (verify at use).
- Useful extras: `--simplify true --simplify-error 0.001` when polys are excessive (needs `--weld`), `--instance true` for repeated parts, `--palette true` for flat-colour kits.

## Budgets
GLB <=1.5MB over the wire, textures <=1024px unless the model fills the screen, <=100k triangles for a hero object. Inspect with `npx @gltf-transform/cli@4.5.1 inspect out.glb`. Check there is one material per visual need, no unused UVs/animations.

## Delivery
- Preload only the hero GLB, after `load`; never in `<head>` blocking.
- Serve with long cache and a hashed name. Gzip/brotli does little on meshopt output; skip the double work.
- Pair every GLB with a poster (a render from the same camera) and, for mobile, a turntable video or sequence from `blender-turntable.md`.

## Mobile
The mobile tree gets the poster or turntable video, never the GLB, and does not import three.

## States
- **Reduced motion:** the poster or one fixed angle.
- **No JS:** the poster `<img>` with alt text carries the information; the model is enhancement.
- **Load fail:** poster stays, no spinner loop; log once.

## Verify
`inspect` output saved to the build report; ASSETS.md row present; transfer size of the GLB <=1.5MB in the network panel; no GLB request in a 390px mobile run.
