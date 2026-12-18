# WebGL plate relight

Pattern: a photograph of a room with the lights off acts as the albedo. A fullscreen fragment shader adds beams, light pools and haze driven by the pointer, so the real surfaces of the room appear lit. Learned from a production AV-hire homepage; the primitive is already in this skill.

## Use the primitive
`templates/visuals/follow-spot/` (Desktop.tsx, LightRig.tsx, Mobile.tsx, README.md) is the implementation. Install and props are in its README; do not rewrite them here. Read its LEDGER row first and vary at least three of geometry, trigger, timing, colour and mask so two sites do not share one hero.

## Fit
Only when the subject is literally light (stage, AV, events, venue at night). On other subjects it is decoration; the logo-swap test in TF §9 would fail.

## Pattern in short
- **Plate.** Shoot or generate the room with fixtures off or dimmed: even, low exposure, no baked highlights. The shader reads the plate as reflectance when light lands on it, so a plate with baked glow double-lights.
- **Fixtures** are a short list (about 1 to 8) of origin, direction, colour, intensity in plate uv. Each head follows the pointer with its own lag so the rig trails the cursor like real heads.
- **Per pixel:** a cone falloff for the visible shaft, an elliptical pool where it lands (as on a floor plane), and a light gain multiplying plate colour. Haze is a slow noise term to make shafts readable; motes are off unless the subject is atmosphere.
- **Cover-fit.** Compute the plate scale in the shader or JS so it crops like `object-fit: cover`; map pointer from canvas space to plate space.
- **Headline.** The same pointer lights the headline through a clipped duplicate layer; hand it the pointer in its own px space.

## Gotchas
- Cue lights on only after the plate texture is uploaded, not after the DOM `<img>` decodes; fall back after a few seconds so a failed texture never leaves a black hero.
- Texture must be same-origin or CORS-enabled.
- Adaptive resolution: if frames drop, lower the render scale instead of skipping frames. Keep the plate sharp; haze-only mode can render small.
- Idle drift after a few seconds of no pointer, so touch and idle desktops still show life.
- Pass look/rig configs as module constants so a React re-render does not restart the drift.
- Rig failures are remembered for the component lifetime; do not retry in a loop.

## States
- **Reduced motion:** a still, evenly lit frame (the lit poster); no pointer follow or drift.
- **No JS:** the server-rendered lit poster `<img>` plus the headline text.
- **Mobile tree:** no WebGL; a lit still band and one short sweep (follow-spot Mobile).
- **WebGL fail or save-data:** poster only.

## Verify
Plate is a real file with alt text; poster visible with JS and WebGL off; lights-on cue fires once; drag the pointer and screenshot three positions to confirm the pools move; bundle follows `webgl-shaders.md` (<=40KB gz).
