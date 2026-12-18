---
name: git-corrupted-object-store-recovery
description: |
  Recover a git repo where branch ref files exist on disk but git cannot use them.
  Use when: (1) `git branch` shows only unrelated branches despite ref files being 
  present in .git/refs/heads/, (2) `git checkout <branch>` returns "pathspec did not 
  match any file(s) known to git", (3) `git checkout <commit-hash>` returns 
  "fatal: unable to read tree", (4) `git fsck` shows "bad sha1 file" errors or 
  missing objects, (5) `git branch -a` shows warning about broken ref names. 
  Root cause: local .git object store is missing the actual commit/tree objects 
  (refs point to nowhere). Fix: re-init and fetch from correct remote.
author: Claude Code
version: 1.0.0
date: 2026-05-15
---

# Git Corrupted Object Store Recovery

## Problem
Branch ref files exist in `.git/refs/heads/` but git can't check them out. The local
object store is missing the commit/tree objects those refs point to. This often happens
when:
- A `.git` folder was copied without its pack files
- The wrong remote was set (so objects were never fetched)
- A broken ref name (with spaces/special chars) corrupts branch listing

## Context / Trigger Conditions
```
error: pathspec 'branch-name' did not match any file(s) known to git
fatal: unable to read tree (<commit-hash>)
warning: ignoring ref with broken name refs/heads/main (# Name clash ...)
error: refs/heads/main (...): invalid sha1 pointer 0000000000000000000000000000000000000000
```

`git branch` shows only unrelated branches (e.g. all `claude/*` worktree branches)
despite named branches existing as files in `.git/refs/heads/`.

## Diagnosis Steps

1. Confirm refs exist but objects don't:
```bash
ls .git/refs/heads/           # ref files present
git fsck 2>&1 | head -20      # shows "bad sha1 file" or "unable to read" errors
cat .git/packed-refs           # check if correct commits are packed
```

2. Check the remote is correct:
```bash
git remote -v   # may point to wrong repo entirely
```

3. Verify object integrity:
```bash
git cat-file -t <commit-hash-from-ref-file>   # will fail if object missing
```

## Solution

**Re-initialize from the correct remote** (preferred when remote has the real history):

```bash
# 1. Remove broken git state
rm -rf .git

# 2. Re-init and add the correct remote
git init
git remote add origin <correct-github-url>

# 3. Fetch all branches
git fetch origin

# 4. Find the latest branch
git for-each-ref --sort=-committerdate --format='%(committerdate:short) %(refname:short)' refs/remotes/origin

# 5. Create your working branch off the latest
git checkout -f -b <your-branch> origin/<latest-branch>
# -f flag required if local untracked files conflict with checkout
```

## After Recovery

- Run `npm install` (or equivalent) — switching branches may change package.json
- Restart dev server — it needs to pick up the new node_modules
- Verify branch tracking: `git branch -vv`

## What NOT to Do
- Don't try `git checkout -f <branch>` when objects are missing — `-f` only forces 
  working tree overwrites, not missing objects
- Don't delete individual ref files expecting git to recover — the objects are the 
  problem, not the refs
- Don't try `git reflog` to recover — reflog also requires objects to exist

## Notes
- Source files on disk survive the `rm -rf .git` — your work isn't lost
- If there are uncommitted local changes you want to preserve, copy them somewhere 
  before `rm -rf .git`
- The `git checkout -f` flag is needed when local untracked files match files being 
  checked out from the remote branch
- Next.js `node_modules` survive the branch switch too — but `npm install` is still 
  needed if `package.json` changed between branches

## See Also
- Run `git fsck` first to confirm this is an object store issue vs. a ref name issue

## Related Git Workflows (added 2026-10-31)
For when the object store is healthy and the problem is history shape or a conflict. Sources: sickn33/agentic-awesome-skills `git-advanced-workflows` and `resolving-merge-conflicts` (https://github.com/sickn33/agentic-awesome-skills, checked 2026-10-31).

### History cleanup and cherry-pick
- Before rebase/reset/restore, preserve dirty and staged work (stash or commit). A backup branch protects committed history only, not uncommitted files.
- Respect branch protection and repo instructions; a hotfix still takes the PR path. Rewriting shared history needs explicit authorization.
- Clean up before a PR: `git rebase -i $(git merge-base HEAD main)` with `reword` / `squash` / `fixup` / `drop`.
- Move specific commits: `git cherry-pick <sha>`, range `<a>..<b>` (exclusive start), `-n` to stage only, `-e` to edit the message.
- Reflog recovery depends on local expiry/gc; it cannot guarantee every lost file comes back.

### Resolving an in-progress merge/rebase conflict
1. Inspect state: history plus the conflicting files.
2. Trace each hunk's intent via commit messages, PRs and tickets.
3. Resolve per hunk: keep both intents where possible; otherwise pick the one matching the merge's goal and note the trade-off. Invent no new behaviour. If intents can't be reconciled from evidence, leave the conflict in place and explain the open choice.
4. Run the project's checks (typecheck, tests, format) and fix merge breakage.
5. Stage only reviewed resolutions, inspect the staged diff for unrelated work, then continue the rebase until done.
