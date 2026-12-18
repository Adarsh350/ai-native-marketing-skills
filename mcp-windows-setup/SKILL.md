---
name: mcp-windows-setup
description: |
  Fix MCP servers not loading in Claude Code VSCode extension on Windows (nvm4w). Use when:
  (1) MCP server configured in settings.json but tools don't appear in session,
  (2) npx-based MCP commands fail silently,
  (3) Setting up any local process MCP on Windows with nvm4w,
  (4) 21st-dev/magic or similar npm-based MCP not loading.
  Covers: npx.cmd vs node.exe, process MCP vs HTTP MCP, VSCode extension limitations.
author: Claude Code
version: 1.0.0
date: 2026-05-01
---

# MCP Server Setup on Windows (nvm4w) for Claude Code

## Problem
MCP servers configured in `~/.claude/settings.json` with `"command": "npx"` or `"command": "npx.cmd"` fail to load in the Claude Code VSCode extension. Tools never appear in the session even after restart.

## Context / Trigger Conditions
- Windows machine using nvm4w (`C:\nvm4w\nodejs\`)
- MCP server uses `command + args` (local process) style config
- Tools don't appear via `ToolSearch` after Claude Code restart
- Server starts fine when run manually in terminal but not from Claude Code
- `.cmd` files (npx.cmd, npm.cmd) used as MCP command

## Root Causes

### 1. `.cmd` files don't spawn reliably as MCP processes
Claude Code's MCP runner on Windows cannot reliably spawn `.cmd` batch files as child processes. Always use the actual executable (`node.exe`) instead.

### 2. `npx` doesn't resolve without PATH inheritance
MCP servers launch in a minimal environment. `npx` without full path won't resolve even if it works in your terminal.

### 3. VSCode extension only loads HTTP MCPs and plugins reliably
Local process MCPs (command+args style) have inconsistent behavior in the Claude Code VSCode extension. HTTP MCPs (`"type": "http"`) and Claude plugins (`enabledPlugins`) load reliably. Use the Claude desktop app for local process MCPs if VSCode keeps failing.

## Solution

### For any npm-based MCP on Windows with nvm4w:

**Step 1: Install the package globally**
```bash
npm install -g @package/name@latest
```

**Step 2: Find the entry point**
```bash
cat "C:/nvm4w/nodejs/node_modules/@package/name/package.json" | grep '"main"'
# → "main": "dist/index.js"
```

**Step 3: Configure with node.exe directly**
```json
"server-name": {
  "command": "C:\\nvm4w\\nodejs\\node.exe",
  "args": [
    "C:\\nvm4w\\nodejs\\node_modules\\@package\\name\\dist\\index.js"
  ],
  "env": {
    "API_KEY": "your-key-here"
  }
}
```

### For 21st-dev/magic specifically:
```json
"magic": {
  "command": "C:\\nvm4w\\nodejs\\node.exe",
  "args": [
    "C:\\nvm4w\\nodejs\\node_modules\\@21st-dev\\magic\\dist\\index.js"
  ],
  "env": {
    "API_KEY": "your-21st-dev-api-key"
  }
}
```
API key from: https://21st.dev/magic/console

**Note:** Pass API key as `env` var, NOT as a command-line argument (despite what some docs say).

## Verification
After restarting Claude Code, use `ToolSearch` with keywords matching the MCP's tools. If tools appear → working. If still empty → the VSCode extension may not support this MCP's process type; use Claude desktop app instead.

## VSCode vs Desktop App MCP Support

| MCP Type | Claude Desktop App | Claude Code VSCode |
|---|---|---|
| HTTP (`"type": "http"`) | ✅ | ✅ |
| Claude plugins (`enabledPlugins`) | ✅ | ✅ |
| Local process (`command` + `args`) | ✅ | ⚠️ Inconsistent |

**Workaround:** Configure the MCP in the Claude desktop app for local process MCPs. Both apps share `~/.claude/settings.json` but the desktop app handles process spawning more reliably.

## Notes
- nvm4w global node_modules path: `C:\nvm4w\nodejs\node_modules\`
- Standard npm global path (`C:\Users\<user>\AppData\Roaming\npm\node_modules\`) is where `npm install -g` puts packages by default — but nvm4w overrides this. Always check with `npm root -g`.
- Never use `npx.cmd`, `npm.cmd`, or any `.cmd` file as MCP command on Windows.
- The `PATH` env in settings.json does NOT apply to MCP process spawning.
