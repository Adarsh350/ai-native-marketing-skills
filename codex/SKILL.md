---
name: codex
description: "Use Codex (GPT) as a second pair of eyes or co-worker, billed to the ChatGPT subscription (never the API). Modes: review (pre-PR/pre-merge review), uncommitted (review working tree), ask (second opinion on a question/design), do (delegate a task to Codex, then Claude reviews), do --solo (Codex fully executes in a parallel git worktree with network + frontier model while Claude works; Claude light-gates then merges — the co-worker lane), image (generate raster images via Codex's built-in image_gen / gpt-image-2), handoff (write state so a Codex IDE session can continue), pickup (continue from a Codex handoff). Triggers: 'codex review', 'second opinion', 'ask codex', 'have codex check this', 'hand off to codex', 'generate an image', 'codex image', pre-PR review gate, AND (auto, no slash needed) any complex task that decomposes into bounded code-heavy modules — do --solo is the default executor for COMPLEX work only. A lane costs ~3–8k Claude tokens (spec + diff review), so dispatch only when the implementation is longer than its spec; small and moderate tasks stay inline. Codex reviews when a mistake is expensive (auth, payments, data loss, migrations, behavior-moving refactors), not when the diff is big."
---

# Codex bridge — dual-driver workflow (Claude Code ⇄ Codex)

Runs the Codex CLI headlessly through WSL using the **VS Code extension's own binary and config** (`CODEX_HOME=/mnt/c/Users/JobSearch/.codex`, ChatGPT login). Zero API cost — usage bills the existing ChatGPT plan, same as an interactive Codex session.

**Never** call `codex` directly from PowerShell or Git Bash on this machine: the npm global is a stale 0.114 that cannot parse the current config.toml, and the config's `/mnt/c/` paths are WSL-only. The ONLY supported launch is the wrapper script.

## Canonical invocation (PowerShell tool)

```powershell
wsl.exe -d Ubuntu -- bash /mnt/c/Users/JobSearch/.claude/skills/codex/scripts/codex-run.sh "<WINDOWS-REPO-PATH>" <codex args...>
```

- First arg = repo path **with forward slashes** (`C:/Users/...` or `/mnt/c/...`) — backslashes are stripped crossing the wsl.exe boundary; the script cds there.
- Long runs (review of a big diff, `do` mode): run in background with a 10 min timeout and tell the user the estimated completion time (reviews ≈ 2–5 min, implementation tasks ≈ 5–15 min).
- Config already sets `approval_policy = "never"`, so headless runs never hang on approval.

## Modes

### review — pre-PR / pre-merge second eyes (default mode)
Review the current branch against its base before creating or updating a PR.

Reviews always run on the newest frontier Codex model at HIGH reasoning effort — the whole point is catching what Claude missed, so never let it fall back to the config default (config.toml is pinned to `gpt-6.2-sol` by routing-sync, but a lane must never depend on that). Current pin: `gpt-6.2-sol` (previously `gpt-6.1-sol`, before that `gpt-5.6-sol`; highest-priority `-sol` slug in `~/.codex/models_cache.json`, default catalog selection since CLI 0.171.0; source: https://developers.openai.com/codex/changelog, 2026-11-20). CLI 0.171.0 also added GPT-6.2 Astra; never route it (Sol or Luna only). GPT-5.5 was retired from Codex for ChatGPT-login users on 2026-10-14, so a config fallback to gpt-5.5 would fail on this machine's ChatGPT login: always pin `-m gpt-6.2-sol` outside image mode (source: https://learn.chatgpt.com/docs/changelog, 2026-10-14). Verify against `~/.codex/models_cache.json` if a run rejects the slug; pick the highest-priority visible `-sol` slug there (currently gpt-6.2-sol).

```powershell
wsl.exe -d Ubuntu -- bash /mnt/c/Users/JobSearch/.claude/skills/codex/scripts/codex-run.sh "<repo>" exec review -m gpt-6.2-sol -c review_model="gpt-6.2-sol" -c model_reasoning_effort="high" -c sandbox_mode="read-only" -o .codex-review.md "Review the changes on this branch against <main|master>. You are the second reviewer; another AI already did a careful pass and its obvious findings are fixed. Hunt specifically for what a first pass misses: cross-file interactions, edge cases, race conditions, security issues, silent behavior changes, and spec-vs-implementation gaps. Do not report style nits or trivia."
```

CLI constraint (verified): `exec review` rejects a custom prompt combined with `--base`/`--uncommitted`/`--commit` — the prompt replaces the scope, so state the scope in prose as above. For a plain unsteered review you may instead use the scope flags with the same `-m`/`-c` pins and no prompt.

1. Detect the base branch first (`git remote show origin` / default branch).
2. After it finishes, Read `<repo>\.codex-review.md` plus the stdout findings.
3. Triage each finding yourself — Codex is the second opinion, not the authority. Agree → fix it. Disagree → say why in one line.
4. Delete `.codex-review.md` before committing (never commit it).
5. When used as a pre-PR gate: fix agreed findings, re-run once, then include a `Codex-reviewed: <clean | N findings addressed>` line in the PR body so JD (or future-you) knows a second model already reviewed it.

### uncommitted — review the working tree before committing
Same as review (identical model/effort flags and second-reviewer prompt) but the prose scope becomes "Review all staged, unstaged, and untracked changes in this repository."

### ask — second opinion on a question, design, or plan
```powershell
... codex-run.sh "<repo>" exec -c sandbox_mode="read-only" -m gpt-6.2-sol -c model_reasoning_effort="high" --ephemeral -o .codex-answer.md "<the question, with file paths to look at>"
```
The `-m gpt-6.2-sol -c model_reasoning_effort="high"` pin is REQUIRED: without `-m`, Codex falls back to whatever config.toml holds — a second opinion must come from the frontier model. Give Codex concrete file paths in the prompt; it has repo read access. Read the answer file, then synthesize: where Codex and your own view differ, present both to the user with your recommendation. Delete the answer file.

### do — delegate implementation to Codex, Claude reviews
The reverse direction: Codex writes, Claude is the second pair of eyes. Two tiers.

**Tier 1: `do` (default) — small/risky tasks, current tree, full review.**
```powershell
... codex-run.sh "<repo>" exec -s workspace-write -m gpt-6.2-sol -c model_reasoning_effort="high" -o .codex-result.md "<task description>"
```
After it finishes: `git diff` the repo, review Codex's changes yourself (correctness, project conventions, CLAUDE.md rules like the Iyara em-dash ban), fix what's wrong, then proceed with the normal commit/PR workflow. Delete the result file.

**Tier 2: `do --solo` — Codex fully executes in parallel, Claude gates.**
For self-contained tasks Codex should own end-to-end while Claude works on something else. Codex gets its own git worktree + branch, network access, and the frontier model at high effort:

**Auto-dispatch — this lane is the DEFAULT executor for COMPLEX work, and only for complex work.** Adarsh does not need to say "/codex": when a task classifies as complex (advisor-skill criteria) and decomposes into bounded, code-heavy modules, dispatch them as solo lanes as a matter of course. Codex usage exhausted or bridge down → Sonnet 5.5 subagents at `medium` execute the frozen plan instead (advisor Phase 2 fallback). See the advisor skill for the full plan→execute→review team flow.

**The threshold — a lane is NOT free.** It bills the ChatGPT plan, but on the Claude side it costs a complete headless spec plus a diff you did not write: ~3–8k tokens round trip, minimum. So:
- **Dispatch when the implementation is longer than its spec** — and, secondarily, when independence or parallelism has value.
- **Do NOT dispatch** for 1–2 file work, anything the session model would finish in a handful of tool calls, or any task where writing the spec is as much work as writing the code. Those go inline. Reaching for Codex on small and moderate tasks is the expensive failure mode, not the safe one.
- **Review is a separate decision from execution: send it to Codex when a mistake is expensive, not when the diff is big.** Always for auth, payments, data loss, migrations, and refactors that move behavior. Otherwise skip it — an ordinary feature diff does not need a second vendor's opinion.
```powershell
... codex-run.sh "<repo>" --worktree <task-slug> exec -s workspace-write -c sandbox_workspace_write.network_access=true -m gpt-6.2-sol -c model_reasoning_effort="high" -o .codex-result.md "<complete task spec>"
```
- The wrapper creates branch `codex/<task-slug>` in `../<repo>-codex-<task-slug>` off current HEAD (reuses it if it exists) and runs Codex there. The main tree is never touched — Claude and Codex build simultaneously without conflicts. Multiple solo tasks = multiple slugs, in parallel.
- **Model tiering:** default is `gpt-6.2-sol` @ high. For genuinely trivial/mechanical solo tasks (boilerplate, config churn, format conversions, simple scripts — no judgment or integration risk) swap to `-m gpt-6-luna` (previously "the 6.x family has no Terra"; GPT-6.1 Terra now exists in Codex but is not used as a lane model, see the 0.164-0.166 notes in Guardrails; Luna is the catalog's fast/affordable tier, smoke-tested on this login 2026-10-19; `routing.json` codex.mechanical is the source of truth) and drop the effort override: much lower plan-quota burn. Anything ambiguous stays Sol. Reviews NEVER downgrade (unchanged). Trivial tasks: route to a Haiku subagent (Claude does them inline ONLY for one-liners where spawn overhead exceeds the task) — don't spawn a Codex run or an Opus subagent for trivia.
- **Always run in background** (10 min timeout, ~5–15 min ETA to the user) and keep working on the Claude-side share of the task.
- **The spec must be complete** — Codex runs headless and cannot ask questions. Include: exact scope, file paths, acceptance criteria ("done when X builds / test Y passes"), constraints (brand gates, em-dash ban, no paid APIs, no new deps without reason), and which of Codex's own skills to use (it has ~119 synced in `~/.codex/skills`; naming the relevant ones in the prompt improves routing).
- **Review depth scales with the task's tier — do not under-review complex work:**
  - **Complex work routed through the advisor team flow** → FULL non-executor review (advisor Phase 3): read `.codex-result.md` + the full `git -C <worktree> diff`, run build/tests, AND review implementation correctness at depth on the strongest non-executor model (Opus 5.5 at `high`, `xhigh` when the scope is critical or the task was escalated). Executor never reviews itself. This is the mandatory review for complex dispatches; the "light gate" is NOT sufficient here.
  - **Bounded / mechanical standalone dispatch** (a self-contained solo task that is NOT part of a complex-tier decomposition) → the light gate suffices: (1) read the result + diff summary, (2) run build/tests, (3) scan hard-rule violations only (secrets, paid-API calls, em dashes in Iyara copy, surprise deps).
  - When unsure which applies, do the full review.
- **Gate passes** → delete `.codex-result.md` FIRST, then commit in the worktree (Windows git works there — the `C:\mnt\c` junction resolves the WSL-recorded paths), merge/PR from the main repo (`git merge codex/<slug>` or push the branch and PR it), then clean up. Gate fails → fix in the worktree or re-dispatch with the failure appended to the spec (never the same failed approach twice).
- **Cleanup (verified quirk)**: `git worktree remove <dir>` unregisters but often fails to delete the dir cross-world ("Directory not empty"/"Device or resource busy" — an orphaned WSL bash from the run holds cwd there for a while). Recipe: `git worktree remove` → on error `rm -rf <dir>` → if still busy, `git worktree prune` + `git branch -d codex/<slug>` and leave the (empty) dir; it deletes fine once the stale handle drops. Never `wsl --terminate` to force it.
- **Parallel-lane hygiene (adapted from alirezarezvani/claude-skills/engineering/skills/git-worktree-manager):** give each lane its own dev-server ports (base + lane index * 10, e.g. app 3000, 3010, 3020) and its own DB URL, and state them in the spec so lanes do not collide on `localhost:3000`. Before removing a lane worktree, check `git -C <worktree> status --short` is empty and `git branch --merged <base>` lists `codex/<slug>`; never force-remove a dirty tree unless its changes are intentionally discarded. Periodically `git worktree list` to spot stale `-codex-` dirs older than ~14 days.
- Git actions (commit, merge, push, PR) always stay on the Claude side. Codex never commits.

**Division of labor (default split for "build X together"):**
- Codex solo lane (executor): self-contained features/modules, test suites, mechanical refactors, data/scripts, image assets (image mode), independent research spikes.
- Planning for complex work: an **Opus 5.5 subagent at `high`** (`xhigh` on the extreme tier, critical scope or an escalation entry) produces the plan/decomposition (advisor Phase 1) plus a mandatory fresh-context critique pass — not the session inline, and never Codex. The session model (Sonnet 5.5 at `medium`) ORCHESTRATES — it decides to decompose, dispatches planning to Opus and execution to Codex, holds Adarsh's business/brand/voice context and multi-service wiring (Vercel/Slack/Linear/MCP), integrates lane outputs, and owns all git/PR/deploy.
- Both directions cross-review: Codex reviews Claude's branches (review mode), the non-executor reviews Codex's lanes (full review for complex work; see the gate note above).

### image — generate raster images (photos, mockups, banners, textures)
Codex has a built-in `image_gen` tool (gpt-image-2), included in the ChatGPT plan — no API key. Verified working through this bridge 2026-07-12.

```powershell
... codex-run.sh "<target-dir>" exec -s workspace-write --skip-git-repo-check -o .codex-image.md "<image prompt>. Save it as <exact-filename>.png in the current working directory. Use only your built-in image generation tool; do NOT use the CLI/API fallback. Reply with the absolute path of the saved file."
```

- No `-m` pin here is intentional (not a stale-model oversight): image quality comes from the built-in `image_gen` / gpt-image-2 tool, not from the orchestrating chat model, so the base-config model is irrelevant to the output. Every OTHER mode (review/ask/do/solo) DOES pin `-m gpt-6.2-sol` to avoid the config-default fallback (`gpt-6-sol`, see Reviews above).
- Always name the exact destination filename — Codex generates into `$CODEX_HOME/generated_images/<session>/` and copies to the workspace only when a destination is named.
- The "built-in tool only, no CLI fallback" line is mandatory: Codex's fallback path uses `OPENAI_API_KEY` (paid API — hard-rule violation). Its own skill asks before falling back, but say it explicitly anyway.
- Transparent background: ask for the subject on a flat `#00ff00` chroma-key background; Codex removes it locally with its bundled helper. True native transparency needs the paid CLI fallback — decline and offer chroma-key instead.
- Sizes: default 1024x1024; supports up to `3840x2160` (multiples of 16, ratio ≤ 3:1). Pass the size in the prompt.
- One `exec` call per distinct asset. Estimate ~1–2 min per image; run in background and tell the user.
- After it finishes, Read the PNG to verify it visually before reporting, and pass Iyara brand gates if it's Iyara work.
- ALWAYS save a copy to `C:\Users\JobSearch\Downloads` after visual verification (Copy-Item on the Claude side, not in the Codex prompt — deterministic). Report both paths. If a same-named file exists in Downloads, version the copy (`name-v2.png`) instead of overwriting.

**Prompt spec — MANDATORY, never send a brief prompt.** A palette plus one sentence produces generic output. Before generating, gather real context: where the image will live (exact page/slot and what surrounds it), who it must persuade, and the brand's visual identity (for Iyara: brand.md via the iyara-labs skill — type feel, texture, mood words, not just hex codes). Then write the prompt as this labeled spec (Codex's own imagegen schema — it parses these lines); fill every line that applies, minimum ~150 words total:

```text
Use case: <photorealistic-natural | product-mockup | ui-mockup | ads-marketing | logo-brand | stylized-concept | ...>
Asset type: <exact slot, e.g. homepage hero background behind an H1 on the left>
Primary request: <the image in one concrete sentence>
Scene/backdrop: <environment, depth, atmosphere>
Subject: <the focal element, its position, its story — what it MEANS>
Style/medium: <cinematic photo / 3D render / editorial illustration + reference adjectives>
Composition/framing: <focal placement, negative-space map, safe margins, aspect ratio>
Lighting/mood: <light sources, direction, falloff, emotional register>
Color palette: <exact hexes AND their roles: ground, accent, support; what colors are forbidden>
Materials/textures: <surfaces, grain, filament weight, glow behavior>
Text (verbatim): "<exact text>" or none
Constraints: <must-keep invariants: contrast for overlaid copy, no banding in darks, ...>
Avoid: <explicit negative list: clichés (circuit boards, globes, lens flares, robot hands), watermarks, logos, faces if unwanted>
```

- After the render, judge it against the spec line by line (composition, lighting, meaning — not just "looks nice"). If it misses, iterate with ONE targeted change per re-render, restating the invariants.

### handoff — leave state for an interactive Codex session
When the user wants to switch to the Codex IDE panel and continue there: write `agent_docs/handoff.md` in the repo (create `agent_docs/` if missing) with: files modified, decisions made, errors + fixes, current status, next steps. Codex picks it up automatically — its config falls back to reading `CLAUDE.md` as project doc, and the user can say "read agent_docs/handoff.md and continue" in the Codex panel. Same file works in reverse for Codex → Claude handoffs.

### pickup — continue from a Codex session
Read `agent_docs/handoff.md`, confirm current git state matches it (`git status`, `git log -3`), then continue the work. Flag divergence instead of assuming.

## PR-side lane (GitHub, no local run needed)
For repos where Codex code review is enabled in ChatGPT → Codex settings, commenting `@codex review` on any PR triggers a cloud review that posts as a normal GitHub review (also included in the ChatGPT plan). Prefer this when the goal is a review *visible to JD on the PR itself*; prefer local `review` mode when iterating before the PR exists.

## Guardrails
- Review/ask modes are read-only (`sandbox_mode="read-only"`); only `do` mode gets `workspace-write`. Network access only in `do --solo` (or per-invocation when a plain `do` task genuinely needs deps). Never pass `--dangerously-bypass-approvals-and-sandbox`.
- **Codex CLI 0.161-0.163 notes (2026-10):** `codex exec --cyber-access-program <program>` selects a Cyber access program per turn; use it only for security-related dispatches, with the same `-m gpt-6.2-sol` pin (source: https://github.com/openai/codex/releases/tag/rust-v0.161.0, 2026-10-07). Daybreak (API-key auth only, when the server offers it) is default-on for eligible accounts since 0.163.0 (opt-in before via `--enable cli_daybreak`) and `exec` can select it, so re-check headless run behaviour after upgrading the extension binary. The 0.163.0 network proxy requires hostname authorization before proxied DNS lookups and rejects duplicate Host headers, so `do --solo` runs with `network_access=true` may be refused for unauthorized hostnames; name required hosts in the spec. 0.163.0 also dropped the patched zsh backend: use no zsh-specific or retired shell flags in config or exec args (they produce a migration notice). On Windows, 0.162.0+ ships a signed PowerShell installer; prefer it for a native Windows install, while exec still runs through WSL as above (source: https://github.com/openai/codex/releases/tag/rust-v0.162.0).
- **Codex CLI 0.164-0.166 notes (2026-10):**
  - GPT-6.1 Terra is selectable in Codex (Plus/Pro/Business/Enterprise/Edu) but does not support UAE inference residency, so keep `gpt-6.2-sol` as the pin for review and exec lanes (source: https://learn.chatgpt.com/docs/changelog, 2026-10-26).
  - 0.165.0: memory v2 is default for fresh profiles and reasoning effort can change mid-thread; headless runs must still pin `-c model_reasoning_effort` explicitly. It also adds a built-in Vertex AI provider (`model_provider = "gcp"` plus GCP project and location settings); not used here, the lanes bill the ChatGPT plan (source: https://github.com/openai/codex/releases/tag/rust-v0.165.0, 2026-10-27).
  - 0.166.0: `codex doctor --network-only` gives focused connectivity and WebSocket diagnostics, so use it for network triage before blaming config; `codex queue --resume` resumes unloaded threads after queueing a message (source: https://github.com/openai/codex/releases/tag/rust-v0.166.0, 2026-10-29).
  - Interactive-only shortcuts (headless exec still needs explicit `-m` and `-c` pins): 0.164.0 `/presets` slots and inline `/model` and `/permissions` arguments (source: https://github.com/openai/codex/releases/tag/rust-v0.164.0, 2026-10-23); 0.163.0 `/config` preferences panel, `/daemon restart`, `/keymap` leader key (default Ctrl+X) with voice mute on F9 (source: https://github.com/openai/codex/releases/tag/rust-v0.163.0, 2026-10-15).
- **Third-party consult gate (technique from sickn33/agentic-awesome-skills auto-research, 2026-10-31).** Before any context leaves the machine for ChatGPT web or another third party (outside the ChatGPT-plan Codex lanes), show Adarsh the exact redacted text, strip secrets, personal and customer data, proprietary code and internal URLs, and wait for explicit approval of that exact text; if safe redaction is not possible, do not send. A shorthand like `?` is not consent. After presenting the options, wait for a go-ahead before coding.
- Never commit `.codex-review.md` / `.codex-answer.md` / `.codex-result.md` / `.codex-image.md`.
- Image mode must never take Codex's CLI/API fallback path (`OPENAI_API_KEY` = paid API). Built-in `image_gen` only.
- Iyara-repo output from `do` mode must still pass Iyara gates (iyara-labs skill, no em dashes).
- If the wrapper errors with "no openai.chatgpt extension binary found", the VS Code extension moved/uninstalled — fall back to asking the user, do not switch to the npm codex.
