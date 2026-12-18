#!/usr/bin/env bash
# codex-run.sh — run the Codex CLI headlessly inside WSL, exactly as the VS Code
# extension does (same binary, same CODEX_HOME, same config), so it bills the
# ChatGPT subscription and never touches an API key.
#
# Usage (from PowerShell on the Windows side):
#   wsl.exe -d Ubuntu -- bash /mnt/c/Users/JobSearch/.claude/skills/codex/scripts/codex-run.sh "C:/path/to/repo" [--worktree <slug>] <codex args...>
#
# REPO PATH MUST USE FORWARD SLASHES ("C:/..." or "/mnt/c/..."): backslashes are
# stripped crossing the wsl.exe boundary.
#
# --worktree <slug>: run Codex in an isolated git worktree (branch codex/<slug>,
# dir ../<repo>-codex-<slug>) so it can build in parallel without touching the
# main working tree. Created off the current HEAD; reused if it already exists.
#
# Example (note the -m pin — never rely on the base-config model, routing-sync owns it):
#   ... codex-run.sh "C:/Users/JobSearch/my-repo" exec review --base main -m gpt-6.2-sol -c review_model="gpt-6.2-sol" -c model_reasoning_effort="high" -c sandbox_mode="read-only" -o .codex-review.md
set -euo pipefail

export CODEX_HOME=/mnt/c/Users/JobSearch/.codex

# Resolve the newest extension-bundled linux-aarch64 binary; survives extension auto-updates.
BIN=$(ls -d /mnt/c/Users/JobSearch/.vscode/extensions/openai.chatgpt-*/bin/linux-aarch64/codex 2>/dev/null | sort -V | tail -1)
if [ -z "${BIN:-}" ]; then
  echo "ERROR: no openai.chatgpt extension binary found under ~/.vscode/extensions" >&2
  exit 1
fi

REPO_WIN="$1"; shift
case "$REPO_WIN" in
  /*) REPO="$REPO_WIN" ;;                 # already a WSL path
  *)  REPO=$(wslpath -u "$REPO_WIN") ;;   # C:/... form
esac
cd "$REPO"

if [ "${1:-}" = "--worktree" ]; then
  SLUG="$2"; shift 2
  BRANCH="codex/$SLUG"
  WT_DIR="$(dirname "$REPO")/$(basename "$REPO")-codex-$SLUG"
  if [ ! -d "$WT_DIR" ]; then
    if git show-ref --verify --quiet "refs/heads/$BRANCH"; then
      git worktree add "$WT_DIR" "$BRANCH" >&2
    else
      git worktree add -b "$BRANCH" "$WT_DIR" >&2
    fi
  fi
  echo "CODEX_WORKTREE: $WT_DIR (branch $BRANCH)" >&2
  cd "$WT_DIR"

  # node_modules is gitignored so `git worktree add` never copies it, and any
  # copy from the Windows side lacks the linux-*-gnu native optional deps
  # WSL needs (e.g. lightningcss) — install fresh, inside WSL, per worktree.
  if [ -f package.json ] && [ ! -d node_modules ]; then
    echo "CODEX_WORKTREE: installing dependencies in $WT_DIR..." >&2
    npm install --no-audit --no-fund >&2
  fi
fi

# Private tmp: every Codex build's startup janitor deletes $CODEX_HOME/tmp/arg0/*
# dirs whose .lock it can take, and locks don't cross the 9p boundary, so the
# Windows app deletes this run's codex-linux-sandbox helper mid-run and every
# sandboxed exec fails "Failed to create unified exec process: ENOENT". A mount
# namespace (Codex's bundled bwrap) gives WSL runs their own tmp; config, auth
# and sessions stay shared.
WSL_TMP="$HOME/.cache/codex-wsl-tmp"
mkdir -p "$WSL_TMP"
BWRAP="$(dirname "$BIN")/codex-resources/bwrap"

# stdin closed: headless `codex exec` otherwise blocks on "Reading additional
# input from stdin..." when launched from a background shell (no TTY).
exec "$BWRAP" --dev-bind / / --bind "$WSL_TMP" "$CODEX_HOME/tmp" --chdir "$PWD" -- "$BIN" "$@" < /dev/null
