#!/usr/bin/env node
// Installs the Visualize engine at the commit pinned in ../UPSTREAM.json.
// Engine lives outside ~/.claude (git-tracked) because it carries ~200 MB of examples,
// gallery and node_modules. Idempotent: prints "ready <dir>" when already at the pin.
// Usage: node setup.mjs [--check]   (--check reports state without changing anything)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

const here = dirname(fileURLToPath(import.meta.url));
const { repo, commit } = JSON.parse(readFileSync(join(here, "..", "UPSTREAM.json"), "utf8"));
const dir = process.env.VISUALIZE_HOME
  || join(process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local"), "visualize");
const checkOnly = process.argv.includes("--check");
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: "inherit", shell: false, ...opts });
const head = () => execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();

const major = Number(process.versions.node.split(".")[0]);
if (major < 24) { console.error(`Visualize needs Node 24+, found ${process.versions.node}`); process.exit(1); }

const cloned = existsSync(join(dir, ".git"));
const atPin = cloned && head() === commit;
const installed = existsSync(join(dir, "node_modules", "three"));

if (atPin && installed) { console.log(`ready ${dir}`); process.exit(0); }
if (checkOnly) {
  console.log(`not ready: cloned=${cloned} atPin=${atPin} installed=${installed} dir=${dir}`);
  process.exit(2);
}

if (!cloned) run("git", ["clone", "--filter=blob:none", "--no-checkout", repo, dir]);
run("git", ["-C", dir, "fetch", "--filter=blob:none", "origin", commit]);
run("git", ["-C", dir, "checkout", "--detach", commit]);
// pnpm is not installed globally on this machine; npx fetches the major the repo targets.
// The lockfile + pnpm-workspace.yaml (build allow-list, security overrides) only apply under pnpm.
// Windows: npx is a .cmd shim, so go through cmd.exe with a constant command line (no user input).
if (process.platform === "win32") run("cmd.exe", ["/d", "/s", "/c", "npx --yes pnpm@11 install --frozen-lockfile"], { cwd: dir });
else run("npx", ["--yes", "pnpm@11", "install", "--frozen-lockfile"], { cwd: dir });
if (head() !== commit || !existsSync(join(dir, "node_modules", "three"))) {
  console.error("setup finished but the engine is not at the pin or dependencies are missing");
  process.exit(1);
}
console.log(`ready ${dir}`);
