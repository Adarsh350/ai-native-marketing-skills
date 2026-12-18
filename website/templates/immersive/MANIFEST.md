# Immersive library manifest

Whole-page sensory experiences: living light that answers the body, sound generated in code, touch and haptics, gyro on phones, and one 360° dome. Each entry is a complete single-file HTML reference site for a fictional brand. You never ship it as-is: you take its mechanic and re-author it to the client's motif, palette and copy.

`SENSORY-SPEC.md` (in this folder) is the shared contract every entry meets. Read it before porting or before adding an entry.

## When to look here
Check this file whenever a brief says immersive, experiential, multisensory, installation, or "feel/touch/hear", or names a venue, spa, festival, night event, sound brand, hospitality house, nature trust or conference. The signature still passes TF §9: the fit gate, the logo-swap test and LEDGER variation. An entry picked through its fit gate is the one sanctioned exception to the TF §9 item 6 particle ban (mark `slop-ok: <entry> signature`).

## Selection
1. Open the entry's live HTML (the artifact link or `<entry>/index.html` locally) before you propose it. The feel is the point, and a table row can't show it.
2. Fit gate: the subject noun matches `use when` and nothing in `never when` matches.
3. Logo-swap: re-author the mechanic to the brand's own motif, such as its logo geometry, its product, its place or its data. A starling flock forms the client's word, not MURMUR.
4. Record it in `templates/visuals/LEDGER.md` like any signature.

## What every entry already does (the contract)
- **Sight:** a Canvas2D or WebGL field that reacts to the pointer, to touch, to dwell (holding still) and to idle time. The DPR is capped at 2, and the field pauses offscreen and on hidden tabs.
- **Sound:** Web Audio synthesised in code (no audio files). The chain is reverb (ConvolverNode) → compressor → master gain, with at most about 12 voices. There is no entry gate: the page loads straight in with sound off, and a nav toggle reading "Turn sound on" (pulsing dot) / "Sound on" (`aria-pressed`) starts and stops it.
- **Touch:** multi-touch, plus `navigator.vibrate` haptics on Android. iOS has no vibrate, so it shows only a visual pulse.
- **Gyro:** `deviceorientation` tilts the field on phones. The iOS permission is requested on the first pointerdown.
- **Reduced motion:** a calm still state that still uses the same palette. Copy is boxless and native to the scene: radial shading, text-shadow halos, gradient hairlines, underline inputs, a gradient-fade nav (SENSORY-SPEC "Site content").
- **Real site:** nav, hero, 3-5 sections, CTA and footer, with no lorem ipsum. Google Fonts is the only external request.

## Entries
gz = gzip size of the whole single file (HTML + CSS + JS + copy). The JS alone is smaller.

| entry | reference brand | mechanic | use when | never when | phone treatment | gz | artifact |
|---|---|---|---|---|---|---|---|
| `current/` | Undertow, a motion studio | a flow field of light streams that bends into a vortex around the pointer, with a low drone that swells as you move | motion, AV, creative and design studios; anything about flow, water, wind or energy | finance, legal, healthcare, anything that needs calm reading | the latest touch is the vortex and gyro tilts the flow; the vortex follows one pointer only | 11.5 KB | https://claude.ai/artifact/ADbutYRdA97SzywgY6fuqi |
| `void/` | Umbra, a sound object | a dark field where the cursor is the only light; the product emerges from shadow and hums as light finds it | a product launch (audio, hardware, fragrance), reveal, mystery or one hero object | multi-product catalogues, bright brands, information-dense pages | touch is the torch and gyro sways the light; the nav is tight at 360px | 10.9 KB | https://claude.ai/artifact/TFQ3NXErsjigYFU8AEZCda |
| `bloom/` | Nightbloom, a night festival | flowers that bloom where you tap, scatter petals and play pentatonic notes; dwell grows a cluster | festivals, gardens, florists, seasonal events, celebrations | B2B, tools, anything sombre | tap to bloom, haptic on bloom, gyro drifts the petals | 14.0 KB | https://claude.ai/artifact/CbDwZ8XBNqi7tNghhWq8KQ |
| `lanterns/` | Ember House, a tea house | floating lanterns that brighten when touched and pass their glow to neighbours with soft chimes | tea houses, restaurants, hotels, evening hospitality, quiet rituals | high-energy brands, SaaS, anything with a daytime identity | touch lights a lantern; the nav scrolls away on phones | 10.8 KB | https://claude.ai/artifact/LL6WWGAgEQX8VHVJJ3usXy |
| `resonance/` | Ovale Sound Rooms, a sound bath | egg-shaped forms that tip, sing a bowl tone and pass their colour on; scrolling cracks the great egg open and you drift inside its nacre rings; text sits boxless in the scene | spas, sound baths, wellness, meditation, rest, yoga | fast commerce, anything loud, children's brands | tap an egg, haptic on tone, gyro tilts them all | 15.5 KB | https://claude.ai/artifact/GHe44yM2nq7kyYJwqrNKVR |
| `confluence/` | Seiran Springs, a bathing house | thousands of water streaks flowing downhill that part around the pointer, with a quiet river murmur and droplet notes | hot springs, onsen, spas, rivers, coastal hotels, water brands | dry or industrial subjects, dense product grids | touch parts the water and gyro tilts the slope; a two-row nav at 390px | 16.0 KB | https://claude.ai/artifact/V7dhV4EFuJbCCYXv16RWDT |
| `prism/` | Prism Hall, a live venue | a dozen coloured beams in a dark room that track the pointer and pulse to a generated beat | clubs, venues, concerts, fashion shows, nightlife, light design | daytime brands, healthcare, anything needing calm | beams follow touch and gyro sweeps the rig | 14.9 KB | https://claude.ai/artifact/PJj8XimRCCE4j7WgtDDquj |
| `lattice/` | Lattice, an AI and design conference | a lit node grid: moving steers a glow, a tap sends a wave with a rising arpeggio, and stillness gathers light | tech conferences, AI and data brands, research labs, networks | warm hospitality, organic or nature subjects | tap sends the wave and gyro steers it; a two-row nav at 390px | 13.9 KB | https://claude.ai/artifact/4MF5agGpf4QrFUjMgxw5tK |
| `murmuration/` | Murmur, a wetland trust | a starling flock (boids) that follows the cursor, scatters on fast moves and forms the brand word, over a wind and birdsong bed | nature trusts, conservation, eco-tourism, birding, anything collective or about "together" | finance, legal, urban nightlife | touch leads the flock, hold to gather, tap for a ripple; a two-row nav at 390px | 15.9 KB | https://claude.ai/artifact/VjJQ69xAVUpoQsRtoMuWz2 |
| `halo/` (the flagship) | Aurelia Dome, a planetarium-style sky dome | **a 360° WebGL sphere you stand inside**: raymarched aurora threads, stars and a sky gradient. Drag to look around with inertia; tap sends a ring along great circles with a soft glass tone placed in 3D (HRTF) over a breathing root-fifth drone (all harmonic partials, nothing beats or clangs); hold still and the threads swirl in toward you; constellation hotspots turn the view and lead to sections; scrolling dims the sky and shifts the palette | planetariums, domes, observatories, desert or stargazing retreats, immersive venues, any "step inside" experience, light-and-sound evenings | anything that needs a calm reading surface on first load, low-end-device audiences, B2B | swipe to look, a tilt-to-look toggle chip, pinch to zoom, a bottom tab bar | 20.0 KB | https://claude.ai/artifact/CRQitaXyBwdTPio1pDNkEd |
| `portrait/` | Avery Sol, a creative technologist | **the owner's own photo as WebGL stars**: the face (sampled from `assets/face.jpg` by luminance, edges and depth) assembles from scattered stars, parts around the cursor with light trails and turns toward the pointer; scrolling dissolves it into a galaxy that re-forms as a full-body constellation (`assets/body.png`) pinned beside the content, recolouring and redrawing its outline per section; generated pentatonic sound per section | personal portfolios, founders, speakers, artists, consultants, about pages: anyone whose face is the brand | brands with no person at the front, catalogues, anything that cannot ship a portrait | the face sits above the copy, the figure dims to the right edge, work becomes a swipe rail with a sticky CTA, a two-row nav at 390px; gyro turns the face (iOS asks on first touch) | 23.7 KB | https://claude.ai/artifact/HMEZXn4tRr7UEThmVGPvER |

**Live public demos** (Vercel Pro team `jaidev-jayakumars-projects`, projects `iyara-demo-<name>`; safe to show prospects): `https://iyara-demo-{aurelia-dome,ovale,seiran-springs,prism-hall,lattice,murmur,undertow,umbra,nightbloom,ember-house}.vercel.app`. To redeploy one, run `vercel deploy --prod --yes --scope jaidev-jayakumars-projects` from a folder named after the project that holds only its `index.html`.

All entries are original. Each is inspired by the language of walk-in digital art (living light, presence-reactive rooms, sound), but no entry names a studio or copies an artwork. Never describe an entry to a client as "like" a named studio.

## Porting into the two-tree Next build
1. **Split the file.** The `<canvas>` loop and audio go into one client component, for example `Experience.tsx` with `'use client'`. The page copy becomes server-rendered sections, which keeps it indexable (IX §2) and SSR text-first.
2. **Mount late.** Paint the static poster state (a reduced-motion frame or a CSS gradient) first. Mount the canvas after load + idle, and pause on `visibilitychange` and when offscreen (IntersectionObserver).
3. **Budget.** The field is roughly 8-12 KB gz of JS, so it fits TF §9 item 7's ≤12 KB signature budget only after the copy and CSS move out of the script. WebGL entries go in a lazy chunk of ≤40 KB gz. Lower the DPR cap from 2 to ≤1.5 for production.
4. **Two trees.** `ui/desktop` keeps pointer, dwell and the hover sound. `ui/mobile` gets its own touch moment: tap and haptic as the primary input, gyro permission on the first pointerdown, and fewer particles (about half). The phone version is designed separately, not shrunk.
5. **Sound.** No entry gate and never autoplay: sound is off until the nav toggle ("Turn sound on") is clicked. Keep the master gain at ≤0.5 and the polyphony cap, and remember the mute choice in `localStorage`.
6. **Re-author.** Replace the palette with brand tokens and the motif with the client's own, such as the flock word, the lantern shape or the grid geometry. Copy goes through `human-writing` into COPY.md.
7. **Verify.** Run Playwright screenshots at 1440 and 390 straight after load (no click needed), check that the console is clean, and check reduced motion. Have a human listen at least once: none of the sound here has been checked by ear yet.

## Known limits
- No entry's sound has been listened to by a person. Tune levels by ear before a client sees it.
- Gyro assumes portrait orientation in several entries.
- `current/` steers with one pointer only.
- `halo/` is the one WebGL entry: it needs the lazy-chunk path (TF §9 item 7) and a poster frame for `webglcontextlost`. A plain mouse wheel scrolls the page rather than zooming (zoom is ctrl+wheel or a pinch). The dwell swirl can show a stepped seam where the threads are anti-aliased away.
- These are single-file references, not typed `Desktop.tsx`/`Mobile.tsx` starters. They do not meet the `templates/visuals` entry contract until one is harvested through a real build (P14).
