---
name: windows-bash-process-kill
description: |
  Kill a Windows process by PID from Git Bash / Claude Code Bash tool on Windows.
  Use when: (1) `kill <PID>` returns "No such process", (2) `taskkill /PID <PID> /F` 
  returns "command not found", (3) `/mnt/c/Windows/System32/taskkill.exe` returns 
  "No such file or directory". The only working method in this environment is 
  `node -e "process.kill(PID)"`. Applies to: Next.js dev servers, any background 
  process spawned on Windows that needs killing from Bash.
author: Claude Code
version: 1.0.0
date: 2026-05-15
---

# Killing Windows Processes from Bash on Windows

## Problem
When running Bash via Claude Code on Windows (Samsung ARM, Windows 11), standard process
killing commands all fail:
- `kill <PID>` → "No such process" (Bash sees a different process namespace)
- `taskkill /PID <PID> /F` → "command not found" (not in Bash PATH)
- `/mnt/c/Windows/System32/taskkill.exe` → "No such file or directory" (WSL-style path doesn't work in Git Bash)

## Context / Trigger Conditions
- Running Bash tool on Windows (Git Bash environment, not WSL)
- Need to kill a background process by PID (e.g. a stuck Next.js dev server)
- The PID came from a Next.js log, task manager, or `lsof`-equivalent

## Solution
Use Node.js to send the kill signal — Node runs as a Windows process and can kill other Windows processes:

```bash
export PATH="$PATH:/c/Users/JobSearch/AppData/Roaming/npm:/c/Program Files/nodejs"
node -e "process.kill(<PID>)"
```

No output on success. If the process is already gone, Node throws an error (safe to ignore).

### Finding the PID
Next.js 16+ logs the PID of a running dev server when it detects a conflict:
```
⨯ Another next dev server is already running.
- Local:  http://localhost:3001
- PID:    25800
```

Read the `.next/dev/logs/next-development.log` file or the background task output to find the PID.

## Verification
After killing, start the dev server again — it should bind to port 3000 instead of auto-incrementing.

## Notes
- `PowerShell` tool is also unavailable in this environment ("PowerShell is not available on this system"); earlier observation, a 2026-11-07 session lists PowerShell as the primary shell, so check before assuming
- After killing a Next.js dev server, wait 1-2 seconds before restarting — port release isn't instant
- This also works for any Node.js process (not just Next.js)
- Alternative: just close the terminal window where the process is running

## See Also
- `agent-browser-windows-arm-fix` — other Windows ARM environment quirks

## Field Updates (2026-11-07 run)

Related PowerShell hygiene when a kill or launch is done from the PowerShell tool instead of Bash (previously this skill noted PowerShell as unavailable; a 2026-11-07 session lists it as the primary shell): quote any path containing spaces, use the call operator for a quoted executable (`& "C:\Program Files\app\app.exe" args`), and prefer full cmdlets (`Remove-Item`, `Copy-Item`) over CMD builtins in scripts. On older Windows PowerShell, redirected native output can be non-UTF-8; re-export with `[IO.File]::WriteAllText($path, $text, [Text.UTF8Encoding]::new($false))` (`-Encoding utf8` writes a BOM on Windows PowerShell 5.1). (technique from https://github.com/sickn33/agentic-awesome-skills, skill `windows-shell-reliability`, 2026-11-07)
