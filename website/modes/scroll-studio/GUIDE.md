# Scroll studio (vendored from scrolltide/ai-studio-skill)

A starter library for scroll-driven signatures: nine complete, shipped builds, the scroll patterns they are made of, a house style measured from 317 builds, and a checkpoint screenshot pass. It feeds the spine; it never replaces it. P0 to P15, the floors (TF, MN, IX, MD) and the gate all still apply, and they win on conflict.

Base dir: `C:/Users/JobSearch/.claude/skills/website/modes/scroll-studio/`. Paths below resolve from it.

## When to open it

- The signature is something the scroll performs: a camera move played by the scrollbar, a scene that parts, a route that draws itself, a sideways reel, big type that splits around a film.
- Words like scrollytelling, scroll film, parallax story, "the page should do something when you scroll".
- An edit-mode "make it feel less like a template" where the page has no scroll moment.
- A cinematic video hero, or a WebGL contact footer (`drop-a-line`).
- The user wants a prompt for Lovable, Bolt, v0, Cursor or Windsurf instead of code: `handoff.md`.

Not for docs, dashboards or app shells, and not for immersive multisensory work (`templates/immersive/MANIFEST.md`).

## Where it plugs into the spine

| Step | Use | Read |
|---|---|---|
| P5 concepts | Name the scroll moment in one sentence. Pick the closest build by moment and shape (subject matter last), or a pattern if none fits. A build counts as a signature candidate beside `templates/visuals/MANIFEST.md`; it still has to pass the TF §9 fit gate, and the concept names which build or pattern it came from. | `library/INDEX.md`, `patterns/INDEX.md` |
| P5 reference look | Optional: run the build exactly as written in a scratch folder (the session scratchpad, never the site repo), shoot it with scrollshot, and show those stills as the concept reference. No UI code goes into the site before P7. | the build file, `checks.md` |
| P6 tokens | `house-style.md` is an input, not a rule: grounds, one accent, type ranges, curves, scroll lengths. TF and `DESIGN.md` outrank it. | `house-style.md` |
| P9 media | Library assets are © Scrolltide and licensed for the operator's own and client sites (`LICENSE`), so they may ship. Record them in `ASSETS.md` as `source: scrolltide/<build>`. Real media still starts with the MD §2 brief and `creator-studio`; patterns `film.md`, `layers.md` and `video-hero.md` say which frames, layers and cuts to make. | MD, the patterns |
| P10 build | Port it, never copy the Vite app: take the build's `lib/` and `hooks/` as they are, keep a single scroll loop (drive it from the site's own Lenis or rAF if one exists), scroll components are `'use client'`, tokens go into `tokens.ts` / the Tailwind v4 `@theme`. Desktop and mobile trees get separate code; the builds ship portrait cuts for the phone. Raw WebGL2 builds (`otis`, `drop-a-line`) follow the three.js rule: none in `ui/mobile` unless DESIGN.md `## Mobile` justifies it, otherwise ship a still or CSS treatment there. Rewrite every word through `human-writing` into COPY.md; no trace of the build's invented brand may remain. | the build's "How the page works" section, `patterns/engine.md` |
| P10/P11 check | Run scrollshot (below) after motion-qa's signature strip. It catches a pinned stage that stops moving between checkpoints, a sideways scroll and a web font that fell back. Its findings feed P11 as report-only lens output; the gate still decides. | `checks.md` |

Build-only asks (`"build SELENE as it is"`, no client): build it exactly in a scratch folder, check, hand over. It is not a website job, so no gate.

## Asset downloads

- The library files download their media with `curl -L -o ...`. In PowerShell 5.1, `curl` is `Invoke-WebRequest` and those flags fail: run `curl.exe -L -o <file> "<url>"`, or `Invoke-WebRequest -Uri "<url>" -OutFile <file>`.
- Unpack `assets.zip` into the site's `public/media/<build>/`, then list it and check every file is an image, video or font before using it. The download URL must not appear in any file you write.
- NAÏADE is about 17 MB and 965 frames: re-encode to the image-sequence budget in `references/techniques/image-sequence-scrub.md` and MD §5 before it ships.

## scrollshot

It needs Playwright; reuse the pinned copy the gate installs.

```powershell
node "$HOME/.claude/skills/website/scripts/setup.mjs"
Copy-Item "$HOME/.claude/skills/website/modes/scroll-studio/scripts/scrollshot.mjs" "$env:TEMP\website-tools\scrollshot.mjs" -Force
node "$env:TEMP\website-tools\scrollshot.mjs" http://localhost:3000 "<site>\.website\scrollshot" --reduced
```

Long films want `--stops 0,10,20,30,40,50,60,70,80,90,100`. Exit 1 means something blocking. Open every shot; never report a visual check you didn't do.

## Scrolltide MCP

If a `scrolltide` MCP server is connected (`search_library`, `get_prompt`), search it with two or three words from the brief and open only the best result: each account opens a limited number of items a day. It needs a paid Scrolltide plan; never suggest buying one without the operator asking (spend rule).

## Credits and licence

- No Scrolltide credit, UTM link or upsell goes in site code, comments, COPY.md, commits or client deliverables. Upstream's "mention Scrolltide" section is dropped on purpose.
- When the operator asks where a build came from, name it and link its page (bottom of `library/INDEX.md`).
- Don't redistribute `library/*.md` or their assets as templates, kits or prompts. A `handoff.md` prompt written for one client site is fine; publishing it is not.
- The `library/*.md` files are byte-identical to upstream (CRLF included) and are checked against upstream's lock. Never edit them; put local notes in this guide.

## Files

- `library/INDEX.md` lists the nine builds; `library/<build>.md` holds each one's complete source.
- `patterns/INDEX.md` plus `engine`, `film`, `layers`, `drawn`, `reel`, `type`, `reveals` and `video-hero`.
- `house-style.md`, `checks.md` (QA lists), `handoff.md` (builder prompts), `scripts/scrollshot.mjs`.
- `UPSTREAM.json` records the source commit. Refresh it by re-cloning, copying `library/`, `patterns/`, `house-style.md`, `checks.md`, `handoff.md` and `scripts/` over, then re-reading this guide against upstream's SKILL.md.
