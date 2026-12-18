# Media (video, stills, loops): real first, small, never blocking

Floors this file plugs into: `taste-floor.md` (TF, esp. §4, §5, §9), `mobile-native.md` (MN, esp. §1, §7, §8, §10), `indexability.md` (IX, esp. §1, §7, §8). It adds media rules only; it does not restate them.

## §0. When to load

| Phase | Read |
|---|---|
| P5 Media and signature brief | §1-§3 |
| P9 Media production | §3-§10 |
| P10 Build | §6-§7 |
| P13 Verify and ship | §8, §11 |
| Edit mode | whole file, whenever a change touches media |

## §1. Anti-slop media

- Real over generated. Harvest the client's own photos and footage first (§4). Stock footage or imagery, free or paid, is never a default: ask first (§3).
- Never generate proof: team, venue, product, results, testimonials. No generated people or faces. No text inside generated frames.
- Banned: slow-dolly "AI cinematic" stock, aurora or gradient blobs, shader-gradient meshes, grain as a default, generic Spline blobs, a logo marquee as "the motion".
- Prefer brand-token motion graphics (HyperFrames, Remotion) over text-to-video.
- Grade footage toward the token palette (§4).
- Squint test: could this clip sit on any other site in the category? If yes, reject it. Same idea as the TF §9 logo-swap test.

## §2. Media and signature brief (hard gate)

Write this as `## Media brief` in DESIGN.md during P5. P6 reconciles the intended palette into DESIGN.md tokens but does not edit the brief.

```md
## Media brief
- Real subject noun: "<quoted from the client's own words>"  ← gate.mjs fails `MD2-noun` without this line: one line, the noun in double quotes
- Metaphor:
- Desktop signature moment:
- Mobile signature moment:
- Real assets on hand:
- Generated assets needed, and why:
- Stock: none / which, and why it beats real or authored:
- Logo-swap test answer:
- What a builder or competitor template would do with the same assets, and what this does that it can't (one line):
- Intended palette (P6 reconciles it into DESIGN.md tokens; this field stays as written):
- Spend budget: 0
```

No brief means no generation, no visual import, no P9. The signature itself is judged by TF §9.

## §3. Engine table

All video goes through `creator-studio`, the single door. It routes to the engines below; name the expected engine in the brief and do not restate those skills here.

| Asset | Engine | Cost / notes |
|---|---|---|
| Hero or background loop, kinetic type, data | `huashu-art-motion` | Free, local |
| Brand-token motion graphics, before/after, explainer | `hyperframes` | Local, free. The HyperFrames MCP `compose` and `render_video` are disabled for CLI agents. |
| Product walkthrough | `hyperframes` (default) | `remotion` is optional: x64 only (no win-arm64 compositor), free for teams of 3 or fewer, check remotion.dev/license for client-rendering terms. |
| Motion UI 5.0 FX (`<motion-fx>`, WebGPU) | Motion+ | Under the Motion+ licence, not MIT. Ask first; check licensing before any client site; the private token is never committed. |
| Stills | `image-studio` | Codex; free on the ChatGPT quota |
| Asset ledger | `media-use` | Free |

If those tools or accounts are unavailable on this job, fall back to placeholders (`phases/build.md` PlaceholderImage) and ask the client for assets.

Paid paths:
- Higgsfield is PAID. Run `estimate_video_cost` and `balance` first, show credits and model, get an explicit yes plus a maximum. Never batch or retry without asking. Never use its website create, deploy or publish tools.
- Always ask before ANY stock footage or imagery (free or paid), foundry fonts, Motion+ (paid one-time licence; the private token is never committed), or Higgsfield. Stock also needs a rights record in ASSETS.md (§9).
- three, ogl and raw WebGL are MIT or native. GSAP is free, including its plugins (verify at use, checked 2026-12).

## §4. Harvest and grade

1. Confirm rights. Record who confirmed and when (§9).
2. Strip audio.
3. Crop per tree, separately: desktop 16:9 or 21:9; mobile 4:5 or 9:16 at 720w. Never one crop scaled for both (MN §3: the trees are separate comps).
4. Grade with ffmpeg `eq` / `colorbalance` toward the token palette. Check the result against the brief, not by eye alone.

```powershell
# Mobile cut (9:16, 720w) and desktop cut (its own 16:9 crop; use iw*9/21 for 21:9)
ffmpeg -i in.mp4 -an -vf "crop=ih*9/16:ih,scale=720:-2,eq=saturation=0.9:contrast=1.05" -r 24 graded-m.mp4
ffmpeg -i in.mp4 -an -vf "crop=iw:iw*9/16,eq=saturation=0.9:contrast=1.05" -r 24 graded-d.mp4
```

## §5. Encode

Encode each tree from its own cut: `graded-m.mp4` becomes `loop-m.*`, `graded-d.mp4` becomes `loop-d.*`. Every line carries `-an` and `-pix_fmt yuv420p`; faststart and the `hvc1` tag go on MP4 outputs only. The mobile cut is already 720w from the grade step; the desktop encode scales down to 1920w at most, never up. PowerShell-ready:

```powershell
foreach ($t in 'm','d') {
  $vf = if ($t -eq 'd') { @('-vf',"scale='min(1920,iw)':-2") } else { @() }
  # H.264, the default for both trees (plays everywhere, list last)
  ffmpeg -i graded-$t.mp4 -an @vf -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart loop-$t.h264.mp4
  # AV1, desktop only; keep it only when measured smaller than H.264
  if ($t -eq 'd') { ffmpeg -i graded-$t.mp4 -an @vf -c:v libsvtav1 -crf 38 -pix_fmt yuv420p -movflags +faststart loop-$t.av1.mp4 }
  # HEVC, Safari. The hvc1 tag is required or Safari will not play it
  ffmpeg -i graded-$t.mp4 -an @vf -c:v libx265 -tag:v hvc1 -pix_fmt yuv420p -movflags +faststart loop-$t.hevc.mp4
  # VP9 WebM, optional (no faststart: WebM only)
  ffmpeg -i graded-$t.mp4 -an @vf -c:v libvpx-vp9 -b:v 0 -crf 36 -pix_fmt yuv420p loop-$t.vp9.webm
}
# Poster per tree: one frame from each graded cut, then AVIF
ffmpeg -i graded-m.mp4 -frames:v 1 poster-m.png
ffmpeg -i graded-d.mp4 -frames:v 1 poster-d.png
ffmpeg -i poster-m.png -c:v libaom-av1 -crf 30 -b:v 0 -still-picture 1 poster-m.avif
ffmpeg -i poster-d.png -c:v libaom-av1 -crf 30 -b:v 0 -still-picture 1 poster-d.avif
```

`<source>` order: the first playable source wins, so the smallest modern codec goes first and H.264 goes last. Give each source a `type` with `codecs` so the browser can skip what it cannot play.

| Asset | Cap |
|---|---|
| Mobile loop | 1.5MB, 720w, 24fps |
| Desktop loop | 3.5MB, 1920w, 24-30fps |
| Mobile poster | poster ≤150KB AVIF |
| Desktop poster | poster ≤250KB AVIF |
| Scrub sequence, mobile | 2.5MB total frames; poster cap as the mobile loop |
| Scrub sequence, desktop | 6MB total frames; poster cap as the desktop loop |
| Autoplay | A visible pause control whenever it plays (LoopVideo default), or `playOnce`: once, 5s total or less, resting on its final frame (WCAG 2.2.2) |

The mobile cap matches MN §7. The desktop caps are house limits; tune them with LEDGER evidence.

## §6. Playback contract

`templates/media/LoopVideo.tsx` (+ `.module.css`) implements this. Copy it into each tree that plays video. It is for decorative loops only.

- The poster is the LCP: a real `<img>` under the video, rendered on the server. With next/image (Next 16 docs), `priority` is deprecated: use `loading="eager"` plus `fetchPriority="high"`. Use `preload` only for one known LCP image, and never together with `loading` or `fetchPriority`, nor when the LCP image differs per viewport (it does under two trees).
- Under the CSS-switch fallback, only the visible tree's poster is eager; the hidden tree's poster uses default lazy loading with no `fetchPriority`.
- `preload="none"`. Sources are appended only after `load`, idle or visible (`startOn`).
- Skip the video entirely on `saveData` or `effectiveType` of `slow-2g`, `2g` or `3g`.
- Reduced motion: the video is never fetched. The poster stays (TF §5 mapping).
- Set `muted`, `defaultMuted` and `playsInline` through a ref. React SSR does not emit `muted` reliably, and autoplay needs it.
- Pause offscreen and on a hidden tab.
- Reserve the box with `aspect-ratio`. CLS stays at or under 0.05.
- Under the CSS-switch fallback both trees mount. Only the tree matching the `media` prop attaches sources (MN §1).
- No JS: the poster shows (IX §1).
- iOS Low Power Mode blocks autoplay, so the poster must be a finished composition, not a loading frame.
- Text over video is measured against the worst frame, with a scrim token.
- Autoplaying video either shows a visible pause control whenever it plays (LoopVideo default; optional `pauseLabels` for localised text) or plays once for 5s total or less and rests on its final frame (`playOnce`). "Decorative" is no exemption, and an infinitely repeating loop is motion lasting over 5s whatever the clip length.
- Measured size: LoopVideo.tsx is ~1.5KB gz (esbuild, minified, react external). Re-measure after any edit; cap 3,072 bytes gz (manual check).

## §7. Content video and SEO

- Decorative loops get NO `VideoObject`. Marking them up is spam.
- Content video gets one canonical `VideoObject` from `content/`, identical in both trees (IX §7). It also gets a watch page where the video is the main content, a transcript, `<track kind="captions">`, `controls`, and no autoplay with sound.
- Hosting:
  - Self-host decorative loops within the §5 caps.
  - Content video over 10MB goes to YouTube or Vimeo behind a click-to-load facade: a poster `<img>` and a button, with the iframe created on click.
  - Paid hosting (Vercel Blob, Mux) only after asking.
- Report MB per visit in the handoff.
- Alt text and transcripts are parity fields (MN §2).

## §8. Verify

Sizes:

```powershell
Get-ChildItem public\media -Recurse -File | Select-Object Name,@{n='KB';e={[int]($_.Length/1KB)}}
```

Streams, per file:

```powershell
ffprobe -v error -show_entries stream=codec_name,codec_tag_string,width,height:format=duration -of compact loop-d.hevc.mp4
```

Assert: no audio stream; `hvc1` on HEVC; the autoplaying video has a visible pause control (default) or is `playOnce` with duration 5s or less (§6).

Playwright:
- `javaScriptEnabled:false` context: the poster `<img>` and the `<h1>` are visible. Shared with IX §8; run it on `/` with a mobile and a desktop context.
- `reducedMotion:'reduce'` context with `page.on('request')`: no `.mp4`, `.webm` or `.av1` request fires.
- A `hasTouch:true, isMobile:true` context for the mobile tree (MN §9).

Lighthouse, mobile throttling: the LCP element is the poster `<img>`; CLS is 0.05 or less.

## §9. Provenance

Keep `ASSETS.md` with these columns:

`file | kind (client / harvested / generated / stock / licensed / placeholder) | owner or source | rights confirmed (who, date) | tool + model + date + prompt | licence terms | cost | used on (tree / route) | alt or transcript / notes`

This is the only ASSETS.md schema; every phase logs here. Stock rows need the licence terms and who confirmed rights.

Ask before any client use of a generated asset. No real likenesses. No trademarks.

## §10. Rollback

Budget failure: raise CRF, then shorten the loop, then lower the resolution, then go poster-only. WebGL failure: fall back to the CSS state. Media never blocks ship. Record every degradation in the handoff.

## §11. CSP

- `media-src 'self' <video hosts>`
- `img-src` includes the poster hosts
- Facade iframes: `frame-src https://www.youtube-nocookie.com https://player.vimeo.com`
