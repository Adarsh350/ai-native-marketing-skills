---
name: codex-vscode-blank-panel-fix
description: |
  Fix for OpenAI Codex VS Code extension editor tabs ("Codex Task" / chatgpt.newCodexPanel)
  rendering completely blank on Windows. Use when: (1) a "Codex" editor tab opens but shows
  an empty dark area while the sidebar conversation works, (2) no errors appear in exthost,
  renderer, or Codex output logs. Root cause: upstream bug openai/codex#21863 — the
  openai-codex:// URI parser returns uri.fsPath (a Windows UNC path) instead of uri.path,
  so the webview React app receives an invalid initial route. Fix: patch out/extension.js
  to return the URI path.
author: Claude Code
version: 1.0.0
date: 2026-06-11
---

# Codex VS Code Blank Editor Panel Fix (Windows)

## Symptoms

- `chatgpt.newCodexPanel` (Command Palette "Codex: New Codex Agent", `+` button, keybinding) opens a "Codex" editor tab, but the tab is completely blank.
- The Codex sidebar webview works normally; conversations run fine there.
- No errors in `exthost.log`, `renderer.log`, or the Codex output channel — the panel webview even connects and fetches feature flags.

## Root cause

[openai/codex#21863](https://github.com/openai/codex/issues/21863) (open as of June 2026). In the extension's minified `out/extension.js`, the parser for `openai-codex://` URIs destructures `path` but returns `fsPath`:

```js
function KR(t){let{scheme:e,authority:r,path:n}=t; ...; return ...,{path:t.fsPath,conversationId:s}}
```

On Windows, `fsPath` for a custom-scheme URI with an authority is a UNC-style filesystem path (`\\codex\extension\panel\new`), not the web route `/extension/panel/new` the webview app expects. The React app gets an unroutable path and renders nothing. The minified function/variable names change between versions; the pattern `{path:<x>.fsPath,conversationId:` is stable.

## Fix

In `~/.vscode/extensions/openai.chatgpt-<version>/out/extension.js`, replace:

```
{path:<x>.fsPath,conversationId:
```

with:

```
{path:<x>.path,conversationId:
```

then reload the VS Code window. On this machine, run the idempotent patch script (also re-applies the activity-bar/keybinding/`+`-button package.json patches):

```
node C:\Users\JobSearch\.codex\patch-codex-extension.mjs
```

## Do not disable the secondary sidebar

The CODEX tab in the right-hand auxiliary bar is `viewsContainers.secondarySidebar[0]` (`codexSecondaryViewContainer`) + `views.codexSecondaryViewContainer[0]` (`chatgpt.sidebarSecondaryView`). Pristine `when` on both is `!chatgpt.doesNotSupportSecondarySidebar`. Setting it to `"false"` (an earlier version of the patch script did) makes the CODEX tab disappear completely after a reload. The script now repairs `"false"` back to the pristine gate instead.

## Rule

This patch is wiped by every extension auto-update (new versioned folder). Re-run the patch script after updates before debugging any blank-Codex-panel symptom.
