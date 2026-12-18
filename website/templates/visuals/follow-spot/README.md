# follow-spot

Light finds the subject. A pool of light follows the pointer across a dark image and reveals the headline as it passes; an optional WebGL rig relights the image itself. Mobile gets a lit still band and one short sweep, no pointer.

## Use when
- The subject is literally light: stage, AV, events, a venue at night, photography.
- Reveal or inspection: jewellery, product detail, a loupe on a surface.
- The story is darkness to clarity.

## Never when
- SaaS, finance, healthcare, a generic agency.
- Any subject noun that is not about light or reveal.
- No other starter fits either? A bespoke signature is the expected path, at the BRIEF tier's normal budget; do not bend this one.
- The cursor would be decoration. If a logo swap leaves the hero unchanged, the brief failed (TF §9).

## Required props, and what to vary (TF §9 item 4)
Brand-bearing fields are required and have no defaults. Only `dprCap` (1.25), `plateSrc`, `headline`, `rig`, `rig.look.dust` (0) and `className` are optional.
- Desktop: `look` (radius, core, shade, dim, follow, idle, idleAfterMs), `plate`, `children`; optional `headline`, `rig`.
- Mobile: `sweep` (colour, angle, band, travel, period, passes, blend, restOpacity), `shade`, `plate`, `children`.
- Vary at least 3 of geometry (radius, core), trigger (pointer, idle, scroll), timing (follow, periods, cueMs), colour (shade, litColor, fixture colours), mask (headline radius, plate crop). Read LEDGER so the values are not the last build's.
- Logo-swap example: a jeweller gets `radius [14, 14]`, `core 0.35`, a warm `shade` and `follow 0.12` (a loupe). An AV hire gets `radius [38, 28]`, `core 0.2`, slow `follow 0.05` and a rig with its own fixtures. Same code, different hero.
- `.headline` needs `padding: 0` (wrap padding outside): the lit layer is exactly the heading box.
- `rig.look.dust` (motes in the beams) is off unless set. Use it only when the subject is literally haze/stage atmosphere; on a jeweller or a product it is decoration.
- Pass `look`, `rig` and `sweep` as module constants. Desktop compares `look` and `rig` by value, so an inline literal does not restart the drift or retry a failed rig; module constants still save the stringify. A rig failure is remembered for the component's lifetime.

## Install (PowerShell) from the installed skill (`$HOME\.claude\skills\website`)
```powershell
$V = "$HOME\.claude\skills\website\templates\visuals\follow-spot"
$S = "<project>"   # no src/ (build.md P8 step 1): `@/design/...` resolves from the project root
New-Item -ItemType Directory -Force "$S\ui\desktop\visuals\follow-spot","$S\ui\mobile\visuals\follow-spot","$S\design\visuals" | Out-Null
Copy-Item "$V\Desktop.tsx","$V\Desktop.module.css","$V\LightRig.tsx" "$S\ui\desktop\visuals\follow-spot\"
Copy-Item "$V\Mobile.tsx","$V\Mobile.module.css" "$S\ui\mobile\visuals\follow-spot\"
Copy-Item "$V\types.ts" "$S\design\visuals\follow-spot.ts"
```
Then rewrite the `from './types'` imports in `Desktop.tsx`, `LightRig.tsx` and `Mobile.tsx` to `from '@/design/visuals/follow-spot'`. Leave `./Desktop.module.css` and `./LightRig` alone.

## Usage
`page.tsx` stays a server component: the image is server-rendered and the headline text comes from `content/`. The values below are placeholders; set your own.
```tsx
import Image from 'next/image';
import FollowSpotDesktop from '@/ui/desktop/visuals/follow-spot/Desktop';
import { home } from '@/content/home';

const look = { radius: [30, 22], core: 0.18, shade: 'var(--ink)', dim: [0.45, 0.8], follow: 0.07,
  idle: { center: [58, 48], amplitude: [26, 16], periodMs: [5600, 7300] }, idleAfterMs: 3200 } as const;

export default function Page() {
  return (
    <FollowSpotDesktop look={look} plate={<Image src={home.hero} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" />}
      headline={{ text: home.headline, as: 'h1', litColor: 'var(--paper)', radiusPx: 320 }}>
      <p>{home.sub}</p>
    </FollowSpotDesktop>
  );
}
```
Next 16 deprecates `priority`. Use `loading="eager"` + `fetchPriority="high"` (media.md §6), not `preload`: the LCP image differs per tree/viewport (media.md §6). Under the CSS-switch fallback, give the hidden tree's hero a non-eager loading (or <picture> with media) so only one hero fetches eagerly. On Next 15 or older, use `priority`.

Add `rig={...}` only with a lights-off plate (`plateSrc`, same-origin or CORS) and fixture positions in plate uv (1 to 8). Mobile has the same shape on the mobile tree, with `sweep` and `shade`. The mobile trigger is an intersection threshold of 0.5, so keep that host about one viewport tall.

## States
| State | Desktop | Mobile |
|---|---|---|
| no-JS | lit at `idle.center` | lit still band |
| reduced motion | static lit, no loop | static band |
| coarse pointer | one 5s drift, then rest | no pointer |
| saveData, low-end, no WebGL, context lost | CSS spot only | static band |
| forced-colors | layers hidden | layers hidden |
| offscreen or hidden tab | paused (rAF and rig) | paused (CSS) |
| settled spot | rAF stops; wakes on pointermove, scroll, resize or drift start | n/a |
| sweep re-arm | n/a | once per entry: replays only after the host has fully left the viewport |
| auto-motion length | All automatic motion lands by first visibility + 5s. CSS spot: one 5s drift episode whose amplitude eases to 0 over the last 600ms while the follow factor rises to 1, so the spot sits on centre at the deadline with no glide after it. Rig: haze, fixture pulse and aim wobble run until the cue + 5s or the drift deadline, whichever is first, and ease out over the last 600ms; the heads snap to their aim at that deadline, then the loop sleeps and draws only when the aim changes. Pointer following is user-initiated and continues | `periodMs * passes` clamped to 5s |

Rig gate: a displayed host (a `display:none` tree under the CSS-switch fallback never loads the rig chunk or the plate), `(hover: hover) and (pointer: fine)`, `hardwareConcurrency >= 4`, `deviceMemory >= 4` when reported, no saveData, no forced-colors, a working WebGL1 context, then idle time after load. A plate larger than the GPU's `MAX_TEXTURE_SIZE` is downscaled on a canvas before upload. A shader error, plate error or lost context drops back to the CSS spot (`webglcontextlost` is never restored). With a plate, the rig redraws it relit, so the DOM plate and CSS spot hide once it is live.

Harvest: type-check with a scratch tsconfig outside the skill dir (SKILL P14 harvest). Install: `npx tsc --noEmit` in the host project.

## Budgets
Gzip, esbuild minified, react external. LightRig is a lazy chunk, measured on its own.

| File | Measured | Cap |
|---|---|---|
| Desktop.tsx | 2432 B | 5120 B |
| LightRig.tsx | 4310 B | 9216 B |
| Mobile.tsx | 953 B | 1536 B |

## Licence
Original code generalised from an earlier operator build. No client assets. Raw WebGL1, no dependencies, no three.js. Confirm the client contract does not assign the pattern (A3).
