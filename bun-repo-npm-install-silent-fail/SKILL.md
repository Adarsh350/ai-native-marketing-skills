---
name: bun-repo-npm-install-silent-fail
description: |
  Diagnose and fix silent npm install failures in bun-managed repos. Use when:
  (1) npm install exits 0 but packages don't appear in node_modules, (2) repo has 
  both bun.lock and package-lock.json, (3) new dependencies added to package.json 
  aren't installing. Root cause: bun manages node_modules; npm silently defers or 
  installs to wrong location. Fix: use NODE_OPTIONS=--use-system-ca npm install 
  (on Windows ARM with corporate SSL) or bun install.
author: Claude Code
version: 1.0.0
date: 2026-05-18
---

# bun-Managed Repo: npm install Silently Fails to Install Packages

## Problem

You add packages to `package.json`, run `npm install`, it exits with code 0, but the
packages are not in `node_modules/`. The build then fails with "Module not found".

## Context / Trigger Conditions

- Repo has a `bun.lock` file (bun is the package manager)
- Also has a `package-lock.json` (npm has been used at some point)
- `npm install` returns exit code 0 with no errors
- `ls node_modules/<new-package>` shows "No such file or directory"
- Sometimes npm installs to a PARENT directory's `node_modules` instead

## Root Cause

The repo uses **bun** as its package manager. `bun.lock` takes precedence. npm may:
1. Detect the bun.lock and skip installing (silent no-op)
2. Install to a parent directory's `node_modules` if there's a `package.json` higher up

On Windows ARM machines with corporate certificates, `bun install` also fails unless
`NODE_OPTIONS=--use-system-ca` is set (same as npm in this environment).

## Solution

**Preferred (use bun)**:
```bash
NODE_OPTIONS=--use-system-ca bun install
```

**If bun can't reach registry (sandbox/restricted network) — use npm with SSL fix**:
```bash
NODE_OPTIONS=--use-system-ca npm install <package1> <package2> ...
```

**Verification after install**:
```bash
ls node_modules/react-markdown node_modules/gray-matter  # confirm present
```

**Build command** (also needs the SSL flag):
```bash
NODE_OPTIONS=--use-system-ca npx next build --webpack
```

## How to Detect the Issue

```bash
# Check if repo uses bun
ls bun.lock  # exists = bun-managed

# Check if npm installed to parent
ls ../node_modules/<package>  # if found here, npm went to wrong place

# Check which npm is active
which npm && npm --version && node --version
```

## Notes

- Always use `NODE_OPTIONS=--use-system-ca` for any network operation on this 
  Windows ARM machine (Adarsh's Samsung): npm install, bun install, next build.
- The dev script already includes this via `cross-env NODE_OPTIONS=--use-system-ca`.
- In Claude Code's Bash sandbox, bun cannot reach the npm registry — use npm instead.
- bun v1.3.11 with lockfileVersion 1 is the environment this was verified on.

- Bun's official install commands moved from bun.sh to bun.com in v1.4.0: `curl -fsSL https://bun.com/install | bash` and `powershell -c "irm bun.com/install.ps1|iex"`; treat bun.sh references as outdated. (source: https://github.com/oven-sh/bun/releases/tag/bun-v1.4.0, 2026-08-20)

## Applies To

Project: `iyaralabs-website-next` and any other bun-managed repos on this machine.

## Field Updates (2026-11-07 run)

Check `bun --version` first. Bun v1.4.4 fixed Windows-only install bugs (EPERM for hoisted `file:` dependencies, `fs.promises.realpath` of `C:\` returning `C:`), loads files 31-45% faster in projects with isolated installs, and now errors on unknown CLI flags. If the version is below 1.4.4 and the symptom is EPERM or a `file:` dependency, upgrade first (it may rewrite an older lockfile); this release changes nothing SSL-related. A stale flag in an old script may now fail loudly. (source: https://bun.com/blog/bun-v1.4.4, 2026-10-22)
