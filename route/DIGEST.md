# Skill routing map

Skills whose **name alone** does not say when to use them. Names not listed here
route on their own (`a11y-audit`, `pricing-strategy`,
`stripe-integration-expert`, `database-designer`, `rag-architect`, `shadcn-ui`,
`slack`, `whatsapp`, `deploy-to-vercel`, `cro`, `chess`, `origami`). Invoke via the Skill tool.

**Master skills hold modes.** `ui`, `brand`, `cro`, `email`, `origami`, `chess`, `social`,
`website` and `skill-install` each route to a mode inside them: invoke the master and name the
mode (`/ui impeccable`, `/cro popups`). Old names like impeccable, page-cro or origami-ops are
modes now, not skills.

## Tie-breaks — clusters where several skills match and only one is right

**Design / UI (the biggest collision — all inside `ui` and `brand`; pick the mode by *what stage you are at*)**
- **Any website or landing page, new OR a change to an existing one → `website` first** (build mode for new, edit mode for changes: restyle, new section, hero, animation). A page that works but feels mediocre and needs critique/tightening → name `ui` impeccable. It loads `website/references/taste-floor.md`, the always-on anti-slop floor, then calls the ui modes below.
- **"Visualize / explain how X works" (an engine, watch, organ, algorithm, system), 3D cutaway, interactive "what if" model → `website` visualize mode**, even when no site is involved. It produces a sourced, simulation-backed single-file explainer. Use `dataviz` for charts of data, and plain Mermaid or SVG when that format is requested.
- `ui` emil — motion and interaction craft (Emil Kowalski): animate, choreograph, gestures, review / improve / remove animations, break-ui worst-case data, pick-ui-library, learn-taste.
- `ui` impeccable — refine something that already exists: critique, polish, harden, distill. Default for "make this better".
- `ui` taste-skill — write the UI code: component architecture, CSS discipline, metric-based rules.
- `ui` soft-skill — the *feel* of an agency build: fonts, spacing, shadows, card structure, animation.
- `ui` gpt-tasteskill — motion-heavy editorial pages (GSAP, AIDA structure, layout randomisation).
- `ui` ui-ux-pro-max — need a reference library: 50+ styles, palettes, font pairings, UX rules.
- `ui` redesign-skill — an existing site looks AI-generated and needs upgrading wholesale.
- `ui` minimalist-skill / brutalist-skill — a named visual style, only when asked for by name.
- `ui` web-design-guidelines — review existing UI code against the Web Interface Guidelines.
- `ui` imagegen-frontend-web / imagegen-frontend-mobile — generate design *reference images* first; `ui` image-to-code-skill — generate the image, then build it (Codex-oriented).
- `ui` output-skill — generated code keeps getting cut off or stubbed with TODO placeholders (not a bug: not `diagnosing-bugs`/`implement`).
- `brand` design — brand identity and corporate identity (CIP) as a programme, slides, icons. Its logo/CIP/icon generate scripts call paid Gemini: flag first.
- `brand` design-system — token architecture specifically (primitive→semantic→component).
- `brand` identity — brand voice, messaging frameworks, asset consistency (text, not images).
- `brand` logo-designer — "make a logo": design, iterate and export SVG logos and wordmarks (no paid API).
- `brand` brandkit / banner-design — brand boards and identity decks as images, banners.
- `composition-patterns` — React refactor: boolean-prop proliferation, compound components.
- `stitch-design` — anything going through Google Stitch; `design-md` distils a Stitch project into DESIGN.md.
> Rule: **critique / polish / tighten existing work → `ui` impeccable** — the default for "make this
> better". **Write new UI code → `ui` taste-skill** (+ soft-skill for feel). **Browse palettes,
> fonts, style references before deciding → `ui` ui-ux-pro-max** — a library to look things up
> in, never a reviewer. **web-design-guidelines only audits code against the Web Interface
> Guidelines checklist** — it is not general critique; if the ask is "is this good", that is
> impeccable. **Conversion or funnel problems → `cro`, never a design skill.**

**Motion / video**
- `creator-studio` — the ONLY door for any rendered video (launch/promo from a repo, link or screenshots, explainer, art-style, walkthrough, social clip, narrated or not). It asks what's needed, then loads the hidden engines itself (`brag`/`brag-slim`, `hyperframes` + `hyperframes-cli`/`hyperframes-registry`/`media-use`, `huashu-art-motion`, `remotion`). Never route straight to an engine. Output: one MP4 in Downloads, nothing else.
- `ui` gpt-tasteskill / `website` (award tier) — motion that lives in the page (GSAP scroll, hover, WebGL); embed a `creator-studio` MP4 when a section needs video.

**Voice / writing**
- `adarsh-voice` — first person as Adarsh (LinkedIn, X, email, DMs).
- `iyara-voice` — **any text written as Iyara Labs: name this skill.** Site copy, cold email, company posts, proposals, decks. `iyara-labs` is the knowledge base CLAUDE.md loads for all Iyara work and it stacks underneath — but it does not decide wording. `iyara-voice` explicitly supersedes `iyara-labs`' voice rules for every TEXT decision, so for copy the answer is `iyara-voice` (with `iyara-labs` for context), never `iyara-labs` alone.
- `human-writing` — any prose that must not read as AI-generated; stacks with either.
- `social` repurpose — one finished piece → 6 channel formats at once.

**SEO**
- `seo-geo` — every SEO and AI-answer-visibility task; modes are picked inside the skill from the ask: **full** (default: do SEO on a URL/repo, audits, traffic drops), **google-compliance** (Google Search Central only; on-page / technical / structured-data), **geo-only** (get cited by ChatGPT, Perplexity, Claude, AI Overviews; AI crawlers; llms.txt; agent-readiness — this is the mode for "get cited by AI", full stop; the llms.txt plugin skill only publishes a file, one tactic inside it), **architecture** (page hierarchy, nav, URL structure, internal linking, Mermaid sitemaps), **report** (client-facing two-PDF audit).
- `ai-auditor` — Iyara's AI Visibility Audit PDF for a client URL from the local engine (reference-matched, enriched on Pro quota). "Audit <url>" / "AI visibility audit for" → this, not `seo-geo` report.

**Planning / execution — not a menu. The difficulty tier picks which of these fires; they nest inside each other.**
Tier logic, model/effort defaults, and the mechanical escalation triggers live in CLAUDE.md's
"Model routing" bullet (always in context) — read them there, never restate them here.
`fable-mode` holds the full tier→engine table.
- `advisor` — the entry point for complex work, and it *contains* the rest: it runs `ultraplan` as its Phase 1 exploration and dispatches `do`/`codex` as its Phase 2. Never run those separately for a task already going through advisor.
- `ultraplan` — standalone only when a plan is the entire deliverable and no execution follows.
- `do` — execute an already-approved phased plan when advisor is not driving.
- `codex` — hand work to Codex directly as reviewer or second executor. **Not free** (~3–8k Claude tokens per lane): execute via Codex only when the implementation is longer than its spec; review via Codex only when a mistake is expensive (auth, payments, data loss, migrations, behavior-moving refactors). Small/moderate work stays inline.
- `fable-mode` — **applies when Codex is unavailable**: the BACKUP execution protocol where Sonnet workers or inline execution carry the work. It also holds the routing table for ALL work. Not a default ceremony.
- `llm-council` — a decision worth 5 independent advisors. Not a code-execution path.
- `work` — session-start ritual when opening a repo.

**Review / QA**
- `ultrareview` — deep multi-lens review of a branch or diff.
- `pr-review-loop` — review → triage → fix → re-review until clean.
- `agent-browser` (`agent-browser skills get dogfood`) — exploratory QA of a running web app to find bugs.
- `diagnosing-bugs` — a specific hard bug or perf regression.
- `ponytail-review` / `ponytail-audit` / `ponytail-debt` / `ponytail-gain` — over-engineering passes.
- `skill-install` skill-quality-gate — verify a skill file you just edited.
> Rule: **one review per change.** Work that went through `advisor` already got its Phase 3
> review — do not stack `ultrareview` on top of it. Same for a `fable-mode` stage 4.

## Opaque names — what they actually do

| Skill | Fires when |
|---|---|
| `mem-search` | "Did we already solve this?" / "how did we do X last time?" |
| `claudeception` | "What did we learn?" / "save this as a skill" after non-obvious debugging |
| `implement` | Wiring AI, MCP servers, or automation into an *existing* system |
| `enhance-prompt` | Prompts aimed at **Google Stitch** only — not general prompt polish (that is `/route`) |
| `skill-install` | Right after installing any new skill (audit, personalise); its find-skills mode discovers and installs new ones |
| `measure-harness` | A/B eval of the harness/scaffolding itself |
| `agent-browser` | Browser automation from the CLI; `skills get dogfood` for QA, `skills get vercel-sandbox` inside a Vercel microVM |
| `agent-desktop` | Operate NATIVE Windows apps (not web pages) via the accessibility tree; load `agent-desktop-windows` with it. Web = Playwright MCP, Electron = `agent-browser` |
| `watch` | Watch/transcribe a video from a URL or file |
| `yt-research` | Search YouTube and extract structured video metadata |
| `smart-explore` | Understand a large codebase's structure without reading whole files (AST search). Not `gsd:map-codebase` (that writes docs) |
| `clone-website` | Reverse-engineer an existing site section by section |
| `self-improving-agent` | Promote MEMORY.md learnings into durable CLAUDE.md rules |
| `resume-tweaking` | Any resume/CV work: rewrite bullets, tailor to a JD, ATS check |
| `laya` | Free local classify/score/yes-no over text (reply triage, inbound sorting), 2-6 options, batch; low-confidence escalates to Claude. Not for skill routing or open-ended judgment |

## Master orchestrators — "build me a X"

`website` · `chatbot` (RAG assistant) · `dashboard` · `deck` (pitch/proposal) ·
`email` (owned audience; emails mode = sequences) · `social` (LinkedIn/X posts; Instagram goes to `instagram-content`) ·
`instagram-content` (Instagram for Iyara Labs: posts, reels, scheduling) ·
`outreach` (cold email via Origami) · `linkedin` (outreach at scale) · `deal-hub` (log or update an Iyara deal/lead, pipeline status, follow-ups in Notion) ·
`whatsapp` · `saas-scaffolder` · `landing-page-generator` · `image-studio` (site link → N marketing images; video is `creator-studio`) ·
`website` (tier: award; award-site-techniques lookup for the shader/WebGPU/3D pattern library)

## Environment fixes — symptom-triggered, Windows ARM

Reach for these when the symptom matches; do not debug from scratch first:
`agent-browser-windows-arm-fix` (spawn EFTYPE) ·
`wrangler-windows-arm64-workerd-fix` (Unsupported platform win32 arm64) ·
`windows-bash-process-kill` (kill PID fails in Git Bash) ·
`bun-repo-npm-install-silent-fail` (npm exits 0, nothing installed) ·
`git-corrupted-object-store-recovery` (refs exist, git can't read them) ·
`mcp-windows-setup` (MCP configured but tools absent) ·
`codex-vscode-blank-panel-fix` · `codex-agent-role-toml-fix` ·
`react-markdown-v9-img-types` · `agent-opus-model-conflict`

**Unsure which of several fits? Run `/route <task>`.**
