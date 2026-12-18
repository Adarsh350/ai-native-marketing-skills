---
name: codex-agent-role-toml-fix
description: |
  Fix for Codex CLI/extension path + agent-role config errors. Use when Codex logs show:
  (1) "Ignoring malformed agent role definition" (missing `name`, wrong config_file path, or
  "duplicate agent role name ... same config layer"), (2) "failed to read experimental compact
  prompt file C:\mnt\c\..." / "failed to resolve feature override precedence" (os error 3), or
  (3) any "cannot find the path" error referencing a config path. Root causes: the extension runs
  codex in WSL when available but SILENTLY FALLS BACK to windows-aarch64 codex.exe when the
  `wsl.exe --status` probe times out — so config paths must resolve in BOTH worlds (junction
  C:\mnt\c -> C:\); codex 0.144+ auto-discovers ~/.codex/agents/*.toml, duplicating explicit
  [agents.*] blocks; agent role TOMLs require a top-level `name`.
author: Claude Code
version: 3.0.0
date: 2026-07-13
---

# Codex Agent Role TOML Fix

## Symptoms

In the Codex extension log (`%APPDATA%\Code\logs\<session>\window*\exthost\openai.chatgpt\Codex.log`), the VS Code "Error creating task" toast, or CLI stderr:

```
codex_app_server: Invalid configuration; using defaults. failed to read experimental compact prompt file C:\mnt\c\Users\<user>\.codex\compact-prompts\adarsh.txt: The system cannot find the path specified. (os error 3)
failed to resolve feature override precedence: failed to read experimental compact prompt file ...
warning: Ignoring malformed agent role definition: duplicate agent role name `planner` declared in the same config layer
WARN codex_core::config::agent_roles: Ignoring malformed agent role definition: agent role file at .../planner.toml must define a non-empty `name`
```

Consequence: task creation fails or falls back to default config; multi-agent roles are silently ignored.

## The dual-binary reality (26.707+, confirmed 2026-07-13)

The extension bundles BOTH `bin/linux-aarch64/codex` (WSL) and `bin/windows-aarch64/codex.exe`
(native). At startup it probes `wsl.exe --status`; if that call **times out** (cold WSL after boot —
`spawnSync wsl.exe ETIMEDOUT` + `error retrieving eligible distro` in Codex.log), it silently falls
back to the **native Windows codex.exe**. So the same machine alternates between two path worlds
across sessions:

- WSL codex: `/mnt/c/Users/<user>/...` works; `C:/...` gets Unix-joined onto CODEX_HOME → doubled
  path → "No such file" (os error 2).
- Windows codex.exe: `/mnt/c/...` is resolved against the current drive → `C:\mnt\c\...` →
  "cannot find the path" (os error 3).

**Fix that satisfies both: keep `/mnt/c/...` paths in config.toml AND create a junction so the
Windows resolution also lands on the real files:**

```powershell
New-Item -ItemType Junction -Path C:\mnt\c -Target C:\
```

(`C:\mnt` is a plain directory; creating it needs no elevation. Never create a REAL directory tree
under `C:\mnt\c` — a stale half-copy there shadows nothing and rots. If one exists, delete it
item-by-item, non-recursively, before creating the junction.)

Diagnose which mode a given error came from by the error flavor: `os error 3` + `C:\mnt\c\...` =
Windows-native mode; `os error 2` + doubled `/mnt/c/.../C:/...` path = WSL mode.

## Agent role rules

1. Every role file must define a non-empty top-level `name = "<role>"`.
2. **codex 0.144+ auto-discovers `~/.codex/agents/*.toml`.** If config.toml also declares
   `[agents.<role>]` blocks pointing at those same files, every role is double-declared →
   "duplicate agent role name ... same config layer" → roles ignored. Fix: keep the explicit
   `[agents.*]` blocks (they carry description + nickname_candidates) and move the role files out
   of the auto-scanned dir, e.g. `~/.codex/agent-roles/*.toml`, updating each `config_file`.

## Verify (BOTH modes, not just one)

```powershell
# Windows-native mode (also proves task creation works end-to-end):
$codex = "$env:USERPROFILE\.vscode\extensions\openai.chatgpt-<ver>-win32-arm64\bin\windows-aarch64\codex.exe"
& $codex doctor          # expect: config loaded, parse ok
'' | & $codex exec --skip-git-repo-check 'Reply with exactly: OK'   # expect OK, no duplicate/compact warnings

# WSL mode (use a script FILE — inline bash args get mangled crossing wsl.exe):
wsl.exe -d Ubuntu -- /usr/bin/bash /mnt/c/.../verify.sh   # runs linux-aarch64 codex doctor with CODEX_HOME=/mnt/c/...
```

**Known false positive:** WSL-side `doctor` may report "state database integrity check failed —
disk I/O error" on a `*.sqlite` that is currently open (WAL) by a Windows-side codex. SQLite WAL
over the 9p `/mnt/c` mount cannot be integrity-checked while in use. Cross-check with the Windows
binary's `doctor` before touching any DB file; if it says "databases healthy", do NOT move the DB.

## Rule

Config paths must resolve for **every** binary that can read the config — and with 26.707+ that is
both the WSL and the Windows-native codex, chosen at runtime by whether `wsl.exe --status` answers
in time. `/mnt/c/...` in config + `C:\mnt\c → C:\` junction covers both. Confirm which binary ran
from Codex.log (spawn lines / ETIMEDOUT fallback), not from settings or the process list. Any agent
role TOML must define `name`, and role files must not live in `~/.codex/agents/` alongside explicit
`[agents.*]` blocks.

## History

- v1 (2026-06-11): extension ran codex in WSL → `/mnt/c/...` correct.
- v2 (2026-06-26, WITHDRAWN): I misread a stale `windows-aarch64\codex.exe` in the process list as
  "Windows-native" and flipped paths to `C:/...`. That broke startup with a doubled-path error.
  Reverted to `/mnt/c/...`; verified in the real WSL context.
- v3 (2026-07-13): v2's instinct was half-right after all — extension 26.707 DOES run the native
  windows-aarch64 codex.exe whenever the `wsl.exe --status` probe times out (Codex.log:
  `spawnSync wsl.exe ETIMEDOUT`), which produced "Error creating task ... C:\mnt\c\... (os error 3)"
  in VS Code. Flipping paths is still wrong (breaks WSL mode); the junction `C:\mnt\c → C:\` makes
  `/mnt/c/` dual-valid. Same day: codex 0.144 auto-discovery of `~/.codex/agents/*.toml` duplicated
  the `[agents.*]` declarations → renamed dir to `agent-roles/`. Also hit the WSL doctor WAL/9p
  false positive on logs_2.sqlite. Verified both modes end-to-end.

## Field updates

- 2026-10-31: Codex CLI 0.166.0 adds `codex doctor --network-only` (focused connectivity and WebSocket diagnostics). Use it for network triage before blaming config paths. It also adds `codex queue --resume` to resume unloaded threads after queueing a message. Source: https://github.com/openai/codex/releases/tag/rust-v0.166.0 (2026-10-29).
