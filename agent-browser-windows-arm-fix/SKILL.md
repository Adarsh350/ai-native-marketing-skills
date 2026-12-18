---
name: agent-browser-windows-arm-fix
description: |
  Fix for "spawn EFTYPE" error when running agent-browser on Windows ARM (e.g. Samsung Galaxy Book). 
  Use when: (1) agent-browser throws EFTYPE after npm install, (2) agent-browser-win32-arm64.exe 
  is 0 bytes, (3) postinstall failed with "node is not recognized" during npm install. 
  Root cause: postinstall script never ran so ARM64 binary was never downloaded. Fix: copy x64 
  binary to arm64 slot — Windows ARM runs x64 natively via emulation.
author: Claude Code
version: 1.0.0
date: 2026-05-01
---

# agent-browser Windows ARM EFTYPE Fix

## Problem

`agent-browser --version` throws a Node.js `spawn EFTYPE` error on Windows ARM machines (e.g. Samsung Galaxy Book ARM).

```
Error: spawn EFTYPE
    at ChildProcess.spawn (node:internal/child_process:421:11)
    ...
  errno: -4028,
  code: 'EFTYPE',
  syscall: 'spawn'
```

## Context / Trigger Conditions

- Windows ARM machine (Samsung Galaxy Book or similar)
- `npm install -g agent-browser` appeared to succeed ("added 1 package in 2s")
- But postinstall step actually failed silently (or with "node is not recognized" error)
- Node.js reports `platform: win32 arch: arm64`
- `agent-browser-win32-arm64.exe` exists but is **0 bytes**

## Root Cause

The `postinstall.js` script downloads the correct platform binary after npm installs the package files. If `node` isn't in PATH when npm runs postinstall (common with nvm4w on Windows where PATH isn't set for cmd.exe subprocesses), the script fails silently. The ARM64 binary stub remains 0 bytes. The JS wrapper selects arm64 binary via `os.arch()`, tries to spawn an empty file → EFTYPE.

## Diagnosis

```bash
# Check binary sizes — arm64 should be ~10MB, not 0 bytes
ls -la /c/Users/<user>/AppData/Local/nvm/<version>/node_modules/agent-browser/bin/

# Check what Node reports
node -e "const os = require('os'); console.log(os.platform(), os.arch())"
```

If `agent-browser-win32-arm64.exe` is 0 bytes → this is the fix.

## Newer versions (v0.35.1+)

agent-browser v0.35.1+ launcher prefers a native arm64 executable and falls back to the published x64 executable under Windows emulation when arm64 is absent, so a missing arm64 binary no longer needs the copy below. A 0-byte arm64 stub (failed postinstall) is still a broken install: reinstall with node on PATH, or use the copy fix. Check `agent-browser --version` after upgrading before applying the copy. (source: https://github.com/vercel-labs/agent-browser/releases/tag/v0.35.1, 2026-08-26)

## Solution

Copy the x64 binary to the arm64 slot. Windows ARM runs x64 executables natively via emulation — no performance penalty for CLI tools.

```bash
# Adjust path for actual nvm version and username
cp "/c/Users/<user>/AppData/Local/nvm/<version>/node_modules/agent-browser/bin/agent-browser-win32-x64.exe" \
   "/c/Users/<user>/AppData/Local/nvm/<version>/node_modules/agent-browser/bin/agent-browser-win32-arm64.exe"
```

On this machine specifically:
```bash
cp "/c/Users/adars/AppData/Local/nvm/v22.22.2/node_modules/agent-browser/bin/agent-browser-win32-x64.exe" \
   "/c/Users/adars/AppData/Local/nvm/v22.22.2/node_modules/agent-browser/bin/agent-browser-win32-arm64.exe"
```

Then install Chrome:
```bash
agent-browser install
```

## Installation Fix (Preventing the Problem)

When installing on this machine, npm needs node in PATH for subprocesses. Use:

```powershell
$env:PATH = "C:\nvm4w\nodejs;" + $env:PATH; C:\nvm4w\nodejs\npm.cmd install -g agent-browser
```

This ensures postinstall can find `node` and downloads the binary correctly.

## Verification

```bash
agent-browser --version  # Should print version, e.g. "agent-browser 0.26.0"
agent-browser install    # Download Chrome if not already done
```

## Notes

- This machine uses nvm4w at `C:\nvm4w\nodejs` (not the standard AppData path)
- npm itself is at `/c/nvm4w/nodejs/npm` in Bash PATH
- PowerShell doesn't have nvm4w in PATH by default — always use full path or set PATH first
- The x64 binary works fine on ARM64 Windows via x64 emulation layer

## Field updates (2026-11-14)

- **Node 22+ for npm installs.** agent-browser v0.42.0 requires Node 22 or later. Check `node --version` is >= 22 before the `npm install -g` step above. (source: https://github.com/vercel-labs/agent-browser/releases/tag/v0.42.0, 2026-11-10)
- **Per-platform binary packages (v0.43.0).** Native binaries now ship as per-platform packages and an install downloads only the binary for the host platform. The release notes do not mention Windows arm64, so verify on the machine: if `agent-browser-win32-x64.exe` is absent, the x64-copy fix above has nothing to copy from, so fetch the x64 binary separately. Previously (v0.35.1 and the root cause above): postinstall never ran, so the arm64 binary was never downloaded. (source: https://github.com/vercel-labs/agent-browser/releases/tag/v0.43.0, 2026-11-12)
- **Global link when install scripts are blocked (v0.43.0).** The global `agent-browser` command now links straight to the host-platform binary, so the postinstall-download root cause may no longer apply. Before using the x64 copy, check that the arm64 binary exists and is non-zero and that the global command resolves to it (`Get-Command agent-browser`). Exact per-platform package names are not confirmed. (source: https://github.com/vercel-labs/agent-browser/releases/tag/v0.43.0, 2026-11-12)
