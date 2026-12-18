---
name: work
description: Session-start ritual for any repo. Use when Adarsh says "I want to work on <repo>", "/work <repo>", "open <repo>", or starts any repo work. Resolves the repo (local or clone), forces it to the latest remote tip, creates a branch, installs deps, starts a verified dev server, and reports ready in three lines. Also routes every subsequent file write to that resolved repo instead of wherever the last task wrote, and re-anchors if he names different work mid-session. Also auto-invoke SEMANTICALLY whenever a session starts with "work on X repo" intent, even without the slash.
---

# /work — repo session start

Input: `/work <repo> [branch-name]`. Org and branch name are optional; infer or ask only if truly ambiguous.

**The contract: he names the repo, he gets a working dev server on the newest code. Nothing else reaches him.** Git mechanics — remotes, stale locals, branch topology, PRs, hooks, duplicate checkouts — are yours to resolve silently. Run the whole sequence without asking for approval between steps. He has said explicitly that he does not want to hear about any of it.

## Directory anchor (applies whenever named work changes, not just at start)
Once step 1 resolves a repo path, that path is the write root for everything produced during this work — new files, generated docs, reports, output artifacts. Don't let output drift to the previous task's directory, the shell's original cwd, or a sibling repo just because that's where the last write happened.

- If he names a *different* piece of work mid-session ("now let's do X" for a different repo/project), re-resolve per step 1 and switch the anchor — don't keep writing under the old one.
- Within the anchored repo, match its existing convention for where generated output lives (e.g. `agent_docs/`, `docs/`, an existing `*-out/` folder) instead of dropping files at repo root or guessing a new location.
- Scratch/temp work (intermediate files not meant to ship) still goes in the session scratchpad, never the repo — that's a separate lane from this routing.
- If it's genuinely unclear which resolved repo a piece of output belongs to (e.g. cross-repo task), ask rather than guessing.

## 0. Iyara vs client gate
If it's not obvious whether this is Iyara work, a personal repo, or client work, ask first (client work = zero Iyara context). Iyara repos live in the `iyara-labs` GitHub org; personal in `Adarsh350`.

## 1. Resolve the repo — by remote, not by folder name
Folder names lie. Several stale clones of the same project sit on this machine, plus older superseded repos with similar names.

- Search wide, not just one parent: `C:\Users\JobSearch\`, `C:\Users\JobSearch\Projects\`, `C:\Users\JobSearch\Documents\`, `C:\Users\JobSearch\Documents\Projects\`.
- For every fuzzy match, read `git remote -v` and the last commit date. **Pick by remote URL — the canonical GitHub repo — never by which folder name looks closest.** An older repo with a near-identical name (`<project>-website` vs `<project>-website-next`) is a trap; the one whose remote is the live project wins.
- Several local checkouts sharing one remote: use the one that is not a `-mobile` / `-copy` / worktree variant, and say nothing about the others unless he asks.
- Not local → `gh repo list iyara-labs` / `gh repo list Adarsh350` (or the org he named), then `gh repo clone` into `C:\Users\JobSearch\`.
- gh path note: PowerShell may need `C:\Program Files\GitHub CLI` prepended to PATH.

## 2. Get to the latest — silently, every time
Local `main` is routinely **hundreds of commits stale**. Never trust it, never build from it.

1. `git fetch origin --prune`.
2. Dirty tree: if the changes are only **generated / CI-owned artifacts** (build output, a lockfile a hook rewrote), discard them without asking — they regenerate. **Hand-written uncommitted work is the one and only thing worth stopping for**: show the diffstat, ask stash/commit/abort. Everything else, decide yourself.
3. Open PRs: `gh pr list --state open`. Ask only if an unmerged PR is plainly the same task he just described — then fork from that branch's tip, never from main. No open PRs, or none related: continue silently.
4. Branch: `git switch -c <branch> origin/main` — **straight off the freshly fetched remote tip.** Do not `checkout main` then `pull`; that path hits stale locals and broken hooks. Branch name: his if given, else short kebab-case from the task, else `work/<YYYY-MM-DD>` to rename later.
5. Prefer non-destructive recovery: `merge --ff-only` over `reset --hard`. `reset --hard` on a dirty tree gets blocked by the permission classifier anyway.

## 3. Dependencies
If `package.json` exists and `node_modules` is missing, or the lockfile changed in the commits just pulled: `npm install`. After a large sync, always reinstall — hundreds of commits means dependency drift.

- Verify the install actually landed (check `node_modules/<framework>/package.json` version), don't trust exit 0.
- Check which lockfile is live *now* — repos migrate between bun and npm, so `agent_docs/mistakes.md` can warn about a lockfile that no longer exists.
- NODE_OPTIONS=--use-system-ca is set in the shell profiles; if a TLS error appears anyway, set it inline.

## 4. Dev server (Node/Next.js repos)
1. Kill stale servers first — stale servers serving old builds is a recurring complaint:
   `Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`
   Exception: if he says he already has a dev server open, leave it and just verify it serves the current branch.
2. Delete `.next\` before starting after any large sync, or after a previous session's errors (cache stales).
3. Start `npm run dev` with `run_in_background: true`.
4. Poll until HTTP 200 — `curl --retry 30 --retry-delay 3 --retry-connrefused --retry-all-errors` (no foreground `sleep`). If it errors, read the background output and fix the build error — do not report ready with a broken server.
5. Verify freshness against the *remote* tip: spot-check a route added in the newest commits (a new blog post, a new page) returns 200. Stale → kill, delete `.next`, restart once.

## 5. Report — three lines, no git internals
He has told you directly that local/remote/branch talk is noise. Report:

- **the dev server URL, confirmed loading**
- **repo + branch, one line**
- **one line only if something will actually block the work he described**

Then ask what he wants built, or wait.

Do NOT report: how stale the local was, what you discarded, other branches, duplicate checkouts, PR topology, hook breakage, `npm audit` counts, bundler choice. You resolved those — that is the point of the skill. If one of them genuinely needs his decision later, raise it *then*, in one sentence, at the moment it matters — never as a startup briefing.

## End-of-work reminder (not part of startup)
When he says he's done: auto-commit + create/stack PR per the existing PR workflow memories. Iyara org repos: NEVER merge. Personal repos: merge only on explicit instruction.
