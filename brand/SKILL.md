---
name: brand
argument-hint: "[mode] ..."
description: Brand and visual-identity work, one router. Modes - design (brand identity programme, corporate identity/CIP mockups, slides, icons, social photos), design-system (token architecture primitive-semantic-component, CSS variables), identity (brand voice, messaging frameworks, guidelines, asset consistency and sync), banner-design (social/ad/web banners), brandkit (brand-guideline boards and identity decks as images), logo-designer (create or iterate SVG logos, wordmarks). Use for "design a logo", "brand guidelines", "design tokens", "make a banner".
---
# Brand

Brand and identity master. It absorbs the former `design`, `design-system`, `banner-design`, `brandkit`, `logo-designer` skills and the old ckm `brand` skill (now the `identity` mode). Scope: identity programmes, tokens, brand voice and guidelines, banners, logos, brand-kit boards. It does not build UI code; that is the `ui` skill.

## How to use
1. Pick the mode from the table (first matching row wins; combine modes when the ask spans them).
2. Read `modes/<mode>/GUIDE.md` in full with the Read tool before acting. The router is an index, not the instructions. Paths inside a GUIDE.md (references/, scripts/, data/, templates/) are relative to `$HOME/.claude/skills/brand/modes/<mode>/`.
3. Apply the Local overrides below on top of whatever the guide says; they win on conflict.
4. If `$ARGUMENTS` starts with a mode name, that picks the mode; pass the rest to the guide as its arguments. (identity's guide parses `$ARGUMENTS` as `[update|review|create] [args]`: that is the text after the mode name.)
5. Wherever a guide says `<skill-base-dir>`, `${CLAUDE_SKILL_DIR}`, `{baseDir}` or a relative `.claude/skills/<x>/` path, use that mode's Base dir from the table.

## Modes
| Ask looks like | Mode | Read | Base dir |
|---|---|---|---|
| Brand identity as a programme, corporate identity (CIP) mockups, slides/pitch decks from the design module, icons, social photos | design | `modes/design/GUIDE.md` | `~/.claude/skills/brand/modes/design` |
| Token architecture (primitive, semantic, component), CSS variables, token validation, slide tokens | design-system | `modes/design-system/GUIDE.md` | `~/.claude/skills/brand/modes/design-system` |
| Brand voice, messaging frameworks, guideline docs, asset naming/approval, consistency (text, not images), `update` sync of brand to tokens | identity | `modes/identity/GUIDE.md` | `~/.claude/skills/brand/modes/identity` |
| Banners, ad creatives, social banners, covers, website heroes | banner-design | `modes/banner-design/GUIDE.md` | `~/.claude/skills/brand/modes/banner-design` |
| Brand-guideline boards, identity decks, logo-system boards as images | brandkit | `modes/brandkit/GUIDE.md` | `~/.claude/skills/brand/modes/brandkit` |
| Logos (design, iterate, export SVG/PNG) | logo-designer | `modes/logo-designer/GUIDE.md` | `~/.claude/skills/brand/modes/logo-designer` |

Field updates for the vendored modes (current image-model IDs, deprecations): `FIELD-UPDATES.md`. Newer additions (gpt-image-2.6, diagram technique): `FIELD-UPDATES-2026-11-14.md`. Value proposition and value curve technique (identity): `FIELD-UPDATES-2026-11-28.md`. Also `references/name-vetting.md` (naming across markets) and `references/web-image-checklist.md` (web image formats and sizes).

## Shared rules
- UI code and UI critique go to the `ui` skill, not here.
- Any Iyara copy (taglines, brand voice, messaging text) goes through `iyara-voice`, which decides wording; use `iyara-labs` for Iyara facts.
- Sibling modes call each other by relative path (`../identity/scripts/...`, `../design-system/scripts/...`); that works as-is inside `modes/`.
- Scripts run with cwd at the project root; they read/write project files (`docs/brand-guidelines.md`, `assets/design-tokens.*`).

## Local overrides
### Alias table
| Guide says | Use |
|---|---|
| `brand` / "bundled sibling brand" / `ckm:brand` / `/brand:update` | this master, identity mode (`/brand update`) |
| `design-system` / `ckm:design-system` | this master, design-system mode |
| `banner-design` / `ckm:banner-design`; `logo-design`, `cip-design`, `icon-design`, `slides` (design-routing rows) | banner-design mode; the others are built-in sections of the design mode, not separate skills |
| `ui-styling`, `implement` (shadcn/Tailwind code) | the `implement` skill (not part of this master); UI critique/design systems in code: `ui` |
| `ui-ux-pro-max`, `/ck:ui-ux-pro-max` | `ui` skill (ui-ux-pro-max mode) |
| `frontend-design`, `/ck:frontend-design`, `imagegen-frontend-web` | `ui` skill (imagegen-frontend-web mode) |
| `ai-artist`, `ai-multimodal`, `chrome-devtools` | not installed: skip; use Playwright MCP (`mcp__playwright__*`) for screenshots and browsing |
| `award-site-techniques` | `website` skill (award-site-techniques mode) |
| `taste-skill` | `ui` skill (taste-skill mode) |

### All modes
- **Never run the Gemini / image-generation scripts (any script calling a paid image or LLM API) without flagging the cost to Adarsh first.** In this master those are: `modes/design/scripts/logo/generate.py` (Gemini, Atlas Cloud, MuAPI), `modes/design/scripts/cip/generate.py` (Gemini image Flash/Pro), `modes/design/scripts/icon/generate.py` (Gemini text, SVG output). Also flag before any built-in image-generation tool call in `brandkit` and `banner-design`. The `search.py`, `render-html.py`, token and brand scripts make no paid calls. `modes/design-system/scripts/fetch-background.py` downloads stock photos over the network (free; mention it).
- On Windows use `python`, not `python3`, and PowerShell for env vars: `$env:GEMINI_API_KEY = "..."`. Run scripts as `python $HOME/.claude/skills/brand/modes/design/scripts/<x>/<file>.py ...`.
- Screenshot/export steps use Playwright MCP (`mcp__playwright__browser_navigate` then `browser_resize` then `browser_take_screenshot`), not chrome-devtools. Visual verification follows the iterative screenshot, compare, fix loop.

### design
- Where the guide's Banner / Social Photos sections name `frontend-design`, `ai-artist`, `ai-multimodal`, `chrome-devtools`: use `ui` (imagegen-frontend-web mode) for HTML/CSS and Playwright MCP for export; for image generation use only an authorised tool after the cost flag.
- Social Photos design step: invoke the `ui` skill (ui-ux-pro-max mode) only; do not randomly alternate with frontend-design.
- Once the brand/visual direction is set and the work needs real code for a scroll/3D/shader/particle/physics effect, hand off to `website` (award-site-techniques mode: 124 video-sourced technique entries, no templates).
- Lifted from the old local copy; the install revision was not cleanly resolvable (similarity 0.70), so only the clearly local wiring above and the Windows/Playwright notes were lifted.

### design-system
- Same award-site-techniques hand-off: for code behind a scroll/3D/shader effect that must plug into this token system, use `website` (award-site-techniques mode).
- Component tokens to Tailwind config: use the `implement` skill. Skill dependencies: identity mode and the `implement` skill (guide's `ui-styling`).

### identity
- `$ARGUMENTS` handling: the guide's Routing section ("Parse subcommand from `$ARGUMENTS` (first word)") applies to the text after the mode name (see How to use, step 4). `update` loads `references/update.md`.
- `scripts/extract-colors.cjs` error hint mentions `ai-multimodal`: not installed. To extract dominant colours from an image, view it and read off the hex values yourself, or use any image tool the user already has.
- `sync-brand-to-tokens.cjs` resolves its sibling via `__dirname/../../design-system`, which is `modes/design-system` in this layout, so it works unmodified.

### banner-design
- HTML/CSS banners: use `ui` (imagegen-frontend-web mode). "Activate `ui-ux-pro-max`" means `ui` (ui-ux-pro-max mode).
- Pinterest/reference research and PNG export: Playwright MCP (`mcp__playwright__browser_navigate`, `browser_resize`, `browser_take_screenshot`) at exact platform dimensions; save to `assets/banners/{campaign}/{style}-{width}x{height}.png`.
- Visuals: prefer CSS-built backgrounds or supplied assets; generated imagery only after the cost flag. There are no ai-artist/ai-multimodal scripts in this install.
- Lifted from the old local copy; install revision unresolvable (similarity 0.61), and upstream HEAD is now largely self-contained, so these only restate local tooling.

### brandkit
- No local-only changes (local copy matched an upstream revision; differences were upstream updates, now included).

### logo-designer
- Own skill, verbatim from the old local copy. Only changed path: the export script is `bash $HOME/.claude/skills/brand/modes/logo-designer/scripts/export.sh <in.svg> <outdir>` (it expects `@resvg/resvg-js` in the global npm dir).
