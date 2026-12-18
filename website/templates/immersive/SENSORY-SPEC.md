# Immersive template spec (shared contract for every template)

Goal: a website that feels like walking into a dark room of living light. Seeing, touching and hearing work as one system: every touch changes the light AND makes a sound, the space answers your body (pointer, fingers, phone tilt), and the world keeps breathing when you stand still. Otherworldly, calm, never gimmicky.

## Hard format rules
- One self-contained `index.html`. Vanilla JS. Canvas2D or raw WebGL1/2 (no libraries, no CDN scripts, no remote images, no audio files). Google Fonts `<link>` is the only external request.
- No `fetch`, `XMLHttpRequest`, `alert`, `confirm`, `window.open`, `localStorage`.
- `<head>` order: charset, viewport, `<title>`, then immediately `<meta name="claude:search" content="one-line description">`, then fonts, then `<style>`.
- One `<script>` as the LAST element of `<body>`, its whole body wrapped in a block `{ ... }`.
- Original work for a fictional brand. Never mention teamLab, any real artist, venue or artwork, and do not reproduce a specific known installation. Inspired by the feeling, not copied.

## Sensory contract (all five required)
1. **No entry gate (user rule, 2026-12-13).** No veil, splash or "Enter with sound / Enter quietly" dialog: the page loads straight into the world, sound OFF, with a 1.2-2s fade up out of black (a plain fade under reduced motion). The nav holds the sound toggle and it invites the click: `<button class="snd" aria-pressed="false" aria-label="Sound">` with a dot and the visible label "Turn sound on" (off) / "Sound on" (on); while off the dot pulses softly (~2.6s box-shadow ring, none under reduced motion), while on it glows in the accent. The toggle click is the only thing that creates or resumes the AudioContext. iOS `DeviceOrientationEvent.requestPermission()` is asked from a one-time `pointerdown` listener. Exactly one `<h1>` (the hero), and no visible focus ring on `main`.
2. **Sound (Web Audio, generated).**
   - Nothing plays until the user clicks the nav toggle. The persistent sound toggle in the nav (`aria-pressed`, visible label or `aria-label`) turns it on and off at any time with a 0.5s fade.
   - Chain: voices -> bus -> generated convolution reverb (noise impulse, 2-4s decay) + dry -> `DynamicsCompressor` -> master gain (max ~0.3). Cap polyphony (about 12 live voices, steal the oldest).
   - **Gentle by default (user feedback, 2026-12-13: the FM-bell dome was "jarring" and the water bed was "way too loud").** Master 0.15-0.26, faded in over 1-3s. Tonal voices use harmonic partials only (sine plus quiet 2x/3x): no FM, no inharmonic ratios, no detuned pairs that beat. Attacks of 25ms or more, lowpass at or below ~3kHz. A noise bed (wind, water) sits under the music: per-layer gain at or below ~1 before the master, swell on motion by less than 2x. Automatic or ambient triggers (idle chimes, ripple hits) play at a third of a tapped note or quieter.
   - An ambient bed (drone/pad/filtered noise) that reacts to state: pointer speed, scroll position, view direction.
   - Every discrete visual event has its own sound, 1:1: a touch, a ripple reaching a neighbour, a bloom. Pitch comes from position; use one scale or mode so everything is consonant, and let the mode shift slowly with the world's colour.
   - Spatial: pan by on-screen x (StereoPannerNode) or by direction (PannerNode HRTF for 3D scenes). Far or deep events are quieter and darker (lowpass).
   - Suspend the context when the tab is hidden; resume on return if sound is on.
3. **Touch.** Pointer events for everything, multi-touch (each finger is its own influence), `touch-action` set so canvas gestures do not fight page scroll (the hero may own gestures; content sections must scroll normally). Haptics: `navigator.vibrate(8-20)` on discrete touch events, guarded by `'vibrate' in navigator`, only after the first user gesture.
4. **Body and space.** The camera/parallax follows the pointer with smoothing; on phones it follows device orientation (gamma/beta) after permission, with a pointer fallback.
5. **Presence.** Idle: the world keeps moving on its own with slow, autonomous events (and their sounds, softly). Dwell (pointer or finger still for ~1s): the world gathers or blooms around that spot. The canvas is fixed behind the whole page and changes state as you scroll, so the page reads as one continuous space, not a hero plus a website.

## Site content
A complete single-page site for the fictional brand: nav (logo, 3-4 anchors, sound toggle, CTA), hero, 3-5 real sections (concrete copy, plausible details, prices or dates where natural), a closing CTA, footer. Short sentences. No filler words ("elevate", "seamless", "unlock", "immersive journey", "curated"), no lorem ipsum. Text over the canvas must stay readable AND feel native to the scene, never a box laid on top (user rule, 2026-12-13): no cards, panels, bordered rows, glass/backdrop-filter containers, nav or footer bars. Use a soft radial shade behind text blocks (`::before`, `radial-gradient(ellipse closest-side, rgba(bg,.55), transparent)`, negative inset, z-index -1), a double text-shadow (`0 1px 3px rgba(bg,.85), 0 2px 22px rgba(bg,.95)`), gradient hairlines that fade at both ends to separate list items, underline-only form inputs with a visible focus state, and a nav that is a top-to-transparent gradient fade. CTA buttons may stay pills. Body text still meets WCAG AA against the darkest scene behind it.

Sticky/fixed nav rules (learned 2026-12-13): never put `overflow-x:hidden` on `body` (it makes body the scroll container and `position:sticky` silently stops sticking); use `overflow-x:clip` on `html` and `body`. The nav backdrop is a gradient that stays ~.9 opaque for ~75% of its height, then fades over ~28px. At 360px the logo, sound toggle and CTA must fit in one row, with the links row below (verify at 360 and 390, mid-scroll).

## Quality floor
- 60fps on a mid laptop. Scale particle or element counts to screen area; if the average frame time stays above 22ms, step the count down.
- DPR capped at 2 (1.5 for heavy WebGL). Pause rendering when the tab is hidden.
- `prefers-reduced-motion`: one composed still frame, no auto motion, and interactions give gentle, local changes only. Sound still works if chosen.
- Works from 360px wide. The phone layout is designed for thumbs, not a shrunken desktop.
- Keyboard: every control reachable, focus visible, the skip-to-content link works.
- Pleasing at rest: the first frame must already look beautiful before anyone touches it.

## Self-check before handoff (run it, report the output)
```
node -e "const s=require('fs').readFileSync(process.argv[1],'utf8');const m=[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)];m.forEach(x=>new Function(x[1]));if(!s.trim().endsWith('</html>'))throw 'no </html>';if(/teamlab/i.test(s))throw 'brand leak';if(/<script[^>]+src=|<img[^>]+src=\"http/i.test(s))throw 'remote asset';console.log('ok',m.length,s.length)" <file>
```
Do NOT use any browser or Playwright tool: the lead verifies visually.

## Return (max 150 words)
Path, concept in one line, interaction list, sound design list, known limits.
