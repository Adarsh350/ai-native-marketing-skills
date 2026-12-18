# Blender pre-rendered 3D

Use Blender only for non-interactive 3D that is rendered once: scroll-scrub product turns, hero renders, assembly sequences. Interactive 3D stays in three.js (`three-r3f.md`). The output is a frame sequence (see `image-sequence-scrub.md`) or a short video, shipped as ordinary media.

## Locate Blender
Blender 5.3 is installed portable (native win-arm64, no admin), not on PATH:
`%LOCALAPPDATA%\Programs\Blender\blender-5.3.0-windows-arm64\blender.exe`
The env var `BLENDER_EXE` overrides it. `scripts/setup.mjs` resolves this; do not assume `blender` exists on PATH.

## Fallback rule
If the render fails (crash, missing exe, import error), do not retry with the same settings. Fall back to three.js for the object, or a CSS/photographic treatment, and state the fallback in the build report.

## Minimal headless command (tested 2026-12-04, Blender 5.3.0)
```powershell
$exe = $env:BLENDER_EXE; if (-not $exe) { $exe = "$env:LOCALAPPDATA\Programs\Blender\blender-5.3.0-windows-arm64\blender.exe" }
& $exe -b --factory-startup -P turntable.py -- "$env:TEMP\bt-test\out\f_" 8 320 240 16
```
`-b` background, `--factory-startup` ignores user prefs, args after `--` go to the script. Measured: 8 frames at 320x240, Cycles CPU, 16 samples, no denoise = about 1-2s total including startup.

## Script pattern (`turntable.py`)
- Read args: `sys.argv[sys.argv.index("--") + 1:]` gives out path, frame count, width, height, samples.
- `bpy.ops.wm.read_factory_settings(use_empty=True)`, then set `scene.render.engine = "CYCLES"`, `scene.cycles.device = "CPU"`, `scene.cycles.samples`, resolution, `image_settings.file_format = "PNG"`, `render.filepath`.
- Subject: `bpy.ops.import_scene.gltf(filepath=...)` for a real GLB (the stand-in used in the test was a primitive).
- Parent the subject to an empty "pivot". Keyframe `rotation_euler.z` from 0 at frame 1 to `tau * (N-1) / N` at frame N, so the last frame is one step short of the first and the loop has no duplicate frame. Set interpolation to LINEAR.
- Camera and one sun light plus a dim world colour. Add an area light only if the product needs it.
- `bpy.ops.render.render(animation=True)` writes `f_0001.png` and so on.
- API drift: Blender 5 moved action fcurves under layers/strips/channelbags and deprecates `World.use_nodes` (it is on by default). Wrap fcurve access defensively; if setting interpolation fails, set it via the keyframe's own property or accept Bezier by using more frames.

## Quality settings for the real pass
Cycles CPU, 64-128 samples with OpenImageDenoise (`scene.cycles.use_denoising = True`), 1280x720 desktop plus a separate 720x540 mobile pass, 72-120 frames for a full turn. Eevee headless is unreliable here (needs a GPU context); do not use it. Budget: CPU Cycles is minutes per sequence; render once, commit the frames or encoded output, not the .blend scratch.

## Then
Encode frames with ffmpeg to WebP (12fps source, see `image-sequence-scrub.md`) or all-intra H.264 for the scrub-video path. Add the render source and licence of the model to `ASSETS.md`.

## States
- **Reduced motion:** show the best single frame as a still.
- **No JS:** the first frame as `<img>` with alt text.
- **Mobile:** the smaller render pass; never fetch the desktop sequence.

## Verify
Frame count equals request; no frame is blank (check file sizes vary); first and last frames differ; the page loads the sequence from `public/`, not from a render path.
