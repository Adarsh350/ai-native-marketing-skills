---
name: website
description: "Master website orchestrator for ALL website and landing-page work: greenfield builds, rebuilds from a URL, AND any change to an existing site (edit, restyle, new or reworked section, hero, component, animation, \"make this page look better\", \"fix the landing page\"). Use for \"build a website\", \"create/new/make a site\", \"rebuild/redesign a website\", \"change/update/add a section to the site\", /website. Every job loads the floors first (references/taste-floor.md, references/mobile-native.md, references/indexability.md, references/media.md); every build ships two trees, a separate native-feeling mobile tree beside the desktop one, and a crawl-ready architecture (static HTML, sitemap/robots, IndexNow, parity) on both. Modes: build (default for new sites) / edit (default for changes to an existing site). Tiers: light / standard / award. Award tier covers the Awwwards/FWA-tier flagship, \"award-winning website\", \"$20k+ feel\", advanced motion and 3D, hero video, media and signature visuals, and immersive multisensory sites (light, sound, touch, 360° dome) from the templates/immersive library. The award-site-techniques lookup covers the shader, WebGPU, GSAP and Three.js pattern library. The scroll-studio mode covers scroll-driven pages and scrollytelling (scroll films, layered parallax, self-drawing paths, sideways reels, cinematic video heroes) from nine complete shipped builds, plus scroll checkpoint QA and prompts for Lovable/Bolt/v0. The visualize mode makes interactive explainers of how something works, standalone or inside a site: 3D cutaways of machines, devices and organs; diagrams of algorithms and systems; \"explain / visualize how X works\"; \"what happens if\". Each is a single offline HTML file built on a tested simulation, with sourced evidence."
argument-hint: "[build|edit] [light|standard|award] ..."
---

# Website

One spine, P0 to P15, for every site and every change to one. Never skip a phase the tier and mode require. Each step writes a file the next step reads, and a script, not the session, decides whether the result ships. This file routes; the steps live in `references/phases/`.

**The operator** (Adarsh) is the person running this skill; every other file says "the operator". Agency facts (brand, pricing, onboarding) live in the operator's agency skill, never here.

Shorthand: **TF** = `references/taste-floor.md`, **MN** = `references/mobile-native.md`, **IX** = `references/indexability.md`, **MD** = `references/media.md`.

## 1. Pick the run

| Ask looks like | Mode | Tier |
|---|---|---|
| New site, or a rebuild from a URL | build | `standard` |
| One to three pages, no custom motion, quick turnaround, and the user agrees at P0 | build | `light` |
| Flagship, portfolio, Awwwards/FWA ambition, "$20k+ feel", heavy motion or 3D, hero video, signature visuals | build | `award` |
| Any change to an existing site: edit, restyle, new section, hero, component, animation, "make it look better" | edit | the tier in BRIEF.md; a site not built with this skill has none, so use `standard` (`light` or `award` only when the user asks) |
| Find a shader / WebGPU / GSAP / three.js / scroll technique and its gotchas | lookup inside the current run | `award` techniques |
| Scroll-driven signature (scroll film, layered parallax, self-drawing path, sideways reel, cinematic video hero), scrollytelling, a starter from a real shipped build, scroll checkpoint QA, or a prompt for Lovable/Bolt/v0/Cursor | `modes/scroll-studio/GUIDE.md` inside the current run | the run's tier |
| Show how something works: a 3D cutaway of a machine, device or organ, an interactive "what if" model, a guided explainer for an algorithm or system. Standalone ("visualize / explain how X works") or as a site's how-it-works section | `modes/visualize/GUIDE.md` (standalone skips §2–§3; inside a run it plugs in at P5/P10) | none standalone; the run's tier inside a run |

- `$ARGUMENTS` may start with a mode and/or a tier (`/website build award ...`); the rest is the brief.
- When unsure, P0 classifies. Combine archetypes freely; mode and tier are one each.

**Aliases** (old names still in prompts, notes and memory):

| Says | Means |
|---|---|
| `website-advanced` (mode or skill) | `build`, `tier: award` |
| `award-site-techniques` | `tier: award`; for a technique lookup read `modes/award-site-techniques/GUIDE.md` (its `search.py` lookup) and the recipes in `references/techniques/INDEX.md` |
| `scrolltide`, `scrolltide-ai-studio`, `ai-studio` | `modes/scroll-studio/GUIDE.md` |
| `visualize`, `/visualize`, "Visualize Studio", "cutaway", "explainer" | `modes/visualize/GUIDE.md` |
| "light path" | `tier: light` |
| "audit gauntlet" | P11 |
| "final verification" | P12 |

## 2. Load the floors (every mode, every tier, before any UI work)

1. **TF**, whole file. The always-on anti-slop floor: layout, type, colour, imagery, motion, states, verify, the TF §9 signature moment with its desktop budget (§9.7), and the executable floor (§10). It settles conflicts between `ui` guides: where a guide disagrees, the floor wins. Precedence between TF, mode guides and `DESIGN.md`: the TF intro paragraph.
2. **MN**, by its §0a load table (the sections each step needs). Phones get their own product: two trees, `ui/mobile` and `ui/desktop`, shared content and tokens, no cross-imports. Every archetype ships both trees, docs and app shells included; nothing exempts a build from the second tree. The one exception is an edit-mode small edit on an existing one-layout site, recorded as `trees: single` (`phases/edit.md`); a new build never writes it. MN §10 is the world-class phone gate.
3. **IX**, whole file. Every public page is indexable fast on both trees: full HTML on first response, one canonical, truthful sitemap, robots that block no assets, IndexNow on deploy, verified crawlers let through, and `check-indexability` in CI. Gated routes (logins, portals, paid content) are `noindex` with a public teaser page, declared in `.website/indexability-exempt.json` (IX §10).
4. **MD**, by its §0 load table. Media starts with the MD §2 brief (a hard gate), runs through `creator-studio`, and records provenance.

Then the phase file for the current step (table below), and only the `ui` guide headings that `references/phases/build.md` maps.

## 3. The spine

| Step | What happens | Writes | Read |
|---|---|---|---|
| P0 | Intake, spec intake, archetypes, tier, hosting, spend, exemptions | `BRIEF.md` | `references/phases/plan.md` |
| P1 | Extract the existing site (rebuilds only) | `EXISTING_SITE.md`, `COPY_DRAFT.md`, `ASSETS.md`, `public/images/` | `references/phases/plan.md` |
| P2 | Product anchor and synthesized research | `PRODUCT.md`, `RESEARCH.md` | `references/phases/plan.md` |
| P3 | Routes, section order, schema, keywords, 404 policy | `IA.md` | `references/phases/plan.md` |
| P4 | Copy per locale, proof, legal from the code inventory | `COPY.md`, `PROOF.md` | `references/phases/plan.md` |
| P5 | Three concepts, user picks; signature, media brief, motion | `DESIGN.md` concept sections | `references/phases/plan.md` |
| P6 | Brand, tokens, the phone comp, OG and icon spec | `DESIGN.md` tokens + mobile, `tokens.ts` | `references/phases/plan.md` |
| P7 | Fresh Opus `high` critique of concept and tokens | `PLAN-CRITIQUE.md` | `references/phases/plan.md`, `references/critique.md` |
| P8 | Scaffold: Next 16, two trees, IX scaffold, scripts, setup | the app | `references/phases/build.md` |
| P9 | Media production, placeholders | `public/media/`, `ASSETS.md` | `references/phases/build.md` |
| P10 | Signature first, still confirmed, then sections, consent, headers | both trees built | `references/phases/build.md` |
| P11 | Gate step 0, report-only lenses, one applier | fixed build | `references/phases/build.md` |
| P12 | Deterministic gate, Opus critic, fix ladder, freeze on pass | `.website/GATE.json`, `FREEZE.json` | `references/phases/gate.md` |
| P13 | Preview gate, sign-offs, freeze check, prod deploy and gate, IndexNow | live URL | `references/phases/ship.md` |
| P14 | Harvest (LEDGER, MANIFEST, inbox), handoff summary, mirror | handoff | `references/phases/ship.md` |
| P15 | Client onboarding (agency deliveries; see the agency skill) | onboarding plan | `references/phases/ship.md` |
| edit | Classify at P0, then the edit flow and `gate.mjs --changed a.tsx,b.tsx` | changed site, new FREEZE on pass | `references/phases/edit.md` |

Rules that hold across the spine:
- No UI code before P7 closes. The user blocks at P0 (BRIEF yes), P2 (PRODUCT confirm), P4 (unconfirmed proof), P5 (concept pick) and P10 (signature still and hero comp per tree).
- Every build ships one signature moment per tree that passes TF §9: chosen at P5, judged as a still at P10, scored at P12, protected by FREEZE.
- Words change only through `human-writing` into COPY.md, then into code.
- Archetype files (`references/archetypes/INDEX.md`) add steps and exemptions; technique recipes (`references/techniques/INDEX.md`) say how to build an effect; starters live in `templates/visuals/MANIFEST.md`, `templates/media/` and `templates/motion/`; complete scroll-driven builds (scroll film, layered stage, drawn path, reel, video heroes, WebGL footer) with their patterns and the scrollshot checkpoint pass live in `modes/scroll-studio/GUIDE.md`, which says where each plugs into the spine; whole-page immersive experiences (living light, generated sound, touch, gyro, 360° dome) live in `templates/immersive/MANIFEST.md`. Check it whenever a brief says immersive, experiential, multisensory, installation, or names a venue, spa, festival, night event or sound brand.

## 4. Tiers

| | light | standard | award |
|---|---|---|---|
| Concepts at P5 | one, plus the visual confirm | three | three, plus a three-frame storyboard per tree |
| P7 critique | session checklist | fresh Opus `high` | fresh Opus `high` |
| Signature | required (TF §9) | required | bespoke or MANIFEST entry, `search.py` candidates logged |
| P12 gate and critic | unchanged | unchanged | unchanged, plus the BRIEF `reference:` craft benchmark |

The tier never weakens the gate. Award tier benchmarks craft against the site named in BRIEF's `reference: <path or url>` field (asked at P0; the operator may keep a default in their own config): both homepages are captured at P12 and the Opus critic compares craft, not content. With no `reference:`, there is no benchmark and the critic's REF rows stay advisory.

## 5. Mutation ledger (what re-gates after a pass)

Scaffold, media, build, applier or gate-fix changes, and any security fix (it breaks the freeze), re-run the full P12 gate.
Changes to `vercel.ts` or headers re-run the full P12 gate. Env var changes re-run `gate.mjs --url` on the deployment.
Edit mode always runs `gate.mjs --changed a.tsx,b.tsx` (Next sites; other stacks use URL mode, `phases/edit.md`), then `--record-critic` (Next only: URL mode puts the critic result in the handoff); only a passing `--record-critic` writes a new FREEZE.
Post-launch CMS edits get the prebuild slop-scan only; say so in the handoff. Post-launch dependency bumps get the full P12 gate, because the lockfile is hashed.
LEDGER and MANIFEST edits take effect at the next build; IndexNow pings need no gate.

## 6. The gate

`scripts/gate.mjs` (copied into the site's `scripts/website/`) runs build, types, lint, `slop-scan`, `check-indexability`, `a11y`, `motion-qa` and the media check, writes `.website/GATE.json`, and computes pass or fail from the recorded critic file. Exit codes by precedence 2 > 3 > 1 > 0 (2 tooling, 3 freeze or tree mismatch, 1 findings, 0 pass). The site's `prebuild` runs slop-scan only; `--check-freeze` runs only in the P13 deploy step. GATE.json `manual` keys (full list in `scripts/manual-keys.json`) stay pending until signed with `--sign-off <key> --by <name>` or closed with `--sign-off <key> --na "<reason>"`; they block production, not preview. Details: `references/phases/gate.md`.

## 7. Models and effort

The session builds. P7 and P12 critics are fresh Opus subagents at `high`. Within one job, the third failed critic attempt sends a fresh Opus at `xhigh` the raw GATE.json; the fourth sends `advisor` at `xhigh`; the fifth means stop and report (ladder in `gate.md`). Report-only lenses at P11 can run in parallel; one applier merges.

## 8. MCP and tool policy

No external MCP is a hard dependency; every step has a local path. Playwright drives extraction, screenshots and the gate (the gate's own copy comes from `node <skill>/scripts/setup.mjs`, which copies the scripts to `$env:TEMP\website-tools` and refreshes them on every run; run them as `node "$env:TEMP\website-tools\gate.mjs" --root <site> ...`). Vercel, PostHog and Context7 are used when connected and skipped when not. 21st.dev and Stitch are not used in this skill: stock components and generated screens bring back the generic look the floors exist to remove.

## 9. Local overrides (win over any `ui` guide or vendored skill)

- **Phones:** MN overrides impeccable `reference/adapt.md` ("avoid separate codebases", desktop-first) and any guide that treats the phone as a breakpoint. Award-tier effects need a phone treatment in DESIGN.md `## Mobile` before they ship.
- **`ui soft-skill`, `ui gpt-tasteskill`:** not loaded on website jobs. TF and taste-skill cover their useful rules (hero, meta-labels, feel), and the rest conflicts with them.
- **Paid engines:** when `HEYGEN_API_KEY` is present, paid engines stay disabled unless BRIEF records a spend yes. Spend defaults to 0 for every run.
- **Analytics:** on new builds, Vercel Web Analytics by default; PostHog free tier only when BRIEF opts in; no Plausible. Edits and rebuilds keep the client's existing analytics.
- **3D:** Blender 5.3 portable (`%LOCALAPPDATA%\Programs\Blender\blender-5.3.0-windows-arm64\blender.exe`, or `BLENDER_EXE`) for pre-rendered, non-interactive 3D only; three.js for anything interactive and never in `ui/mobile`. A failed render falls back to three.js and the build report says so.
- **Hosting:** keep the client's host. Vercel Hobby is for non-commercial personal use; client and business sites need Pro or the client's own account. Confirm the plan with the operator before deploying (no spend without their OK).
- **Path rule inside mode guides:** `modes/award-site-techniques/GUIDE.md`, `modes/scroll-studio/GUIDE.md` and `modes/visualize/GUIDE.md` paths resolve from their own mode folder (the visualize engine itself lives at `%LOCALAPPDATA%\visualize`); run its lookup as `python "$HOME/.claude/skills/website/modes/award-site-techniques/scripts/search.py"` (needs Python 3; use `py -3` where `python` is the Store stub).

## 10. Field updates and upkeep

- `FIELD-UPDATES.md` is an inbox. Read it once at P0. Harvest and outside findings append to it; P14 folds each entry into the file that owns it and clears it.
- The weekly skill-currency job writes findings for this skill to `FIELD-UPDATES.md` only and edits nothing else here (rule in `~/.claude/skill-currency/AUTO-RUN.md`).
- There is no `UPSTREAM.json`. The old one was an empty list that no step ever read, so it was removed; the vendored `ui` guides track their own upstreams.
- Changing this skill? Measure it with `bench/README.md` (~24 calls a run (12 generators + 12 Opus critics); never part of a build). Critic agreement with the operator: `bench/CALIBRATION.json` (written by bench.mjs once calibrated). Read the README before changing `references/critique.md` or the critic contract.
- After editing any file in this skill, confirm the Stop hook mirrored it to Codex ("Skill updates mirrored"); if not, run `node ~/.claude/scripts/sync-skills.mjs` with no arguments.

## 11. Hard rules

- Two trees on every build; content parity between them (MN §2). Only an edit-mode small edit (`trees: single`) keeps one layout.
- Every public page passes IX and `check-indexability` on both trees.
- Every build ships a TF §9 signature per tree, and the gate, not the session, decides pass. On the non-Next path (`phases/edit.md`) shipping gates on `GATE-url.json` plus findings new against `.website/baseline-checks.md`: no FREEZE, no `--check-freeze`.
- No paid call without a recorded spend yes; no secrets in code, logs or command lines.
- Never commit without asking. No AI attribution in commits, PR bodies or site files.
- Can't render or can't verify something? Say so in the handoff; never claim it.
