# Visualize mode: explainers that show how something works

Use this mode to make an interactive model or a guided lesson that shows how something works. It suits two kinds of subject:
- **Physical things**, such as an engine, a watch, an organ or a rocket, drawn as a 3D cutaway.
- **Abstract ideas**, such as a cache, a retry policy, attention or an orbit, drawn as a tactile diagram.

Each lesson is a single HTML file that works offline. It runs a tested simulation, has controls, steps through the idea and has an Evidence panel that links every claim to a source.

The engine is Aaryan1524/Visualize v4.0.0 (MIT). It runs from `%LOCALAPPDATA%\visualize`, pinned in `UPSTREAM.json`. This folder holds only this guide, `scripts/setup.mjs` and the licence. Below, `$V` means `"$env:LOCALAPPDATA\visualize"` and `<skill>` in upstream docs means `$V`.

## When to open it

| Ask | Path |
|---|---|
| "Explain / show / visualize how X works", "what happens if", "walk me through", with no site involved | **Standalone.** Skip the website floors and spine. Follow the pipeline below and deliver the HTML. |
| A site needs to *explain* a product, mechanism, process or algorithm (a how-it-works section, an interactive product cutaway, a docs explainer, a pitch-site centrepiece) | **Inside a website run.** The lesson is a P5 signature candidate or a section asset; see the spine table. |
| A decorative 3D object or a hero that only has to look good | Not this mode. Use `references/techniques/three-r3f.md`, `3d-asset-pipeline.md` or `blender-turntable.md`. |
| Plain text, Mermaid, a raw SVG, an image or another named format | Not this mode. Honour the format. |

## Setup (once, then on every pin bump)

```powershell
node "$HOME/.claude/skills/website/modes/visualize/scripts/setup.mjs"          # clone at the pin, pnpm install
node "$HOME/.claude/skills/website/modes/visualize/scripts/setup.mjs" --check  # prints "ready <dir>" or what is missing
```

- **Needs:** Node 24+ and Chrome. Chrome is found at `C:/Program Files/Google/Chrome/Application/chrome.exe`; set `$env:CHROME_PATH` for anything else.
- **pnpm:** none is installed globally. The setup runs it through `npx pnpm@11`, so the lockfile and the build allow-list in `pnpm-workspace.yaml` apply.
- **Verified on this machine (Windows ARM), 2026-12-15:**
  - `lru-studio` (Engine C) and `turbofan-studio` (Engine A, `--gpu`) built, and `check-studio` passed for both.
  - Stills rendered correctly.
  - `new-studio.mjs` scaffolded a project.

## Pipeline

The upstream `$V/SKILL.md` is the authoring manual. Read it in full before the first build in a session, then read only the reference it points to.

1. **Scaffold.** Run `node "$V/scripts/new-studio.mjs" <slug> --topic "<user prompt>" --dir <project>/visualize/<slug>`.
   - Always pass `--dir`: without it, projects land inside the engine checkout, which `setup.mjs` treats as disposable.
   - Check the engine and mode it prints. Engine A is for anything physical and Engine C for anything abstract.
2. **Ground the claims in evidence.** Follow `$V/references/evidence.md`.
   - Use primary sources only. Write excerpts to `<folder>/.sources/`.
   - Write the reference cases before writing the model.
   - For named machines, add a `VERIFIED_ARCHITECTURE` header with 3–5 canonical numbers. Web-search the facts rather than recalling them.
3. **Build.** Write `model.mjs`, `model.test.mjs`, `scene.mjs` and `build.mjs`, starting from one golden reference in `$V/examples/` (named in the upstream SKILL.md). Use the cheat sheets in `$V/references/studio-engines.md`, not the engine source.
4. **Check.** Use the command sequence that `new-studio.mjs` prints, adding `--gpu` locally.
5. **Review.** The upstream design needs two fresh-context blind verifiers. Use two `Agent` calls in one message, each on Opus 5.5 at `high`:
   - Verifier 1 is the concept, evidence and physics auditor.
   - Verifier 2 is the visual director, and gets the four PNGs only.
   - Allow at most 2 fix rounds, then report any remaining blockers. Never review your own build.
6. **Seal.** Run `studio-review.mjs verify`. Deliver the HTML, the key assumptions and a note on the Evidence panel.

## Inside a website run (spine mapping)

| Phase | What Visualize contributes |
|---|---|
| P5 | A lesson can be the signature when the brief's point is *understanding the product*. It still has to pass TF §9. |
| P9 | Record the lesson as a media asset with `source: visualize/<slug>` and its review status. |
| P10 | **Embed; don't port.** <ul><li>Copy the sealed HTML to `public/visualize/<slug>.html`.</li><li>Mount it in a lazy `<iframe>` with a title, a poster still from `shots/step0-light.png`, and `loading="lazy"`.</li><li>Deep-link with `#mode=interactive` or `#mode=studio&step=N` (step is zero-based). There is no theme hash, so the reader picks Light or Dark inside the lesson.</li><li>On `ui/mobile`, show the poster plus a "Open the interactive model" link to a full-screen route, not an inline WebGL frame, unless DESIGN.md justifies it.</li><li>The site's copy around it goes through `human-writing`; the lesson's own narration stays as reviewed.</li></ul> |
| P11 / P12 | Re-run `check-studio.mjs` on the exact shipped file. Changed bytes lose their review, so re-seal after any edit. For indexability, the page that hosts the lesson carries crawlable text that summarises what the lesson shows; an iframe alone is invisible to search engines. |

## Guardrails (local, win over upstream)

- **Usage receipt.** `studio-usage.mjs` reads *Codex* session files only. Under Claude Code, skip it and report what you know (model, rough duration). It is optional, not a gate.
- **Voice.** `studio-voice.mjs` downloads the Kokoro-82M model, a few hundred MB from Hugging Face, on first use. Its m4a step uses macOS `afconvert`. On Windows treat voice as untested, default to silent builds and say so; only try voice when asked.
- **Publishing.** `publish.mjs` opens a PR to the public Visualize Commons from the `gh` account. Run it only on an explicit "publish" from Adarsh, `--dry-run` first. Never for client work.
- **MCP server.** `$V/scripts/mcp-server.mjs` is optional and not registered. It is read-only and serves catalog lookups, so lesson reuse works without it: run `node "$V/scripts/inspect-lesson.mjs"` to list the gallery as JSON, then `node "$V/scripts/inspect-lesson.mjs" <lesson-id>` to read one lesson. It takes an ID, not a search term.
- **Client work.** Lessons about a client's product use their facts and sources. Keep `.sources/` out of the deployed site.
