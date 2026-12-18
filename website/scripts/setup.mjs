// setup: single install path for the website scripts' tools (playwright chromium+webkit, axe) into %TEMP%\website-tools.
// Also copies these scripts (not __fixtures__/ or selftest.mjs) into TOOLS_DIR, so `node "$env:TEMP\website-tools\gate.mjs" --root <site>` works on sites without scripts/website/.
// Usage: node setup.mjs [--json]. Idempotent: exact versions + browsers present -> "tools ok", no network. Exit 0 ok, 2 install failure.
// Also resolves Blender (optional): env BLENDER_EXE, else %LOCALAPPDATA%\Programs\Blender\*\blender.exe (newest).
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

export const PINS = { playwright: '1.65.2', '@axe-core/playwright': '4.14.1' };
export const TOOLS_DIR = join(process.env.TEMP || tmpdir(), 'website-tools');

const installedVersion = (n) => { try { return JSON.parse(readFileSync(join(TOOLS_DIR, 'node_modules', n, 'package.json'), 'utf8')).version; } catch { return null; } };
const pkgsOk = () => Object.entries(PINS).every(([n, v]) => installedVersion(n) === v);
// Ask the pinned Playwright where its own browser revisions live: an older revision in the cache does not count.
const browsersOk = () => {
  try { const pw = createRequire(join(TOOLS_DIR, 'x.js'))('playwright'); return [pw.chromium, pw.webkit].every((b) => existsSync(b.executablePath())); } catch { return false; }
};
const run = (cmd) => spawnSync(cmd, { cwd: TOOLS_DIR, shell: true, stdio: 'inherit' }).status === 0;

export function findBlender() {
  if (process.env.BLENDER_EXE && existsSync(process.env.BLENDER_EXE)) return process.env.BLENDER_EXE;
  const base = join(process.env.LOCALAPPDATA || '', 'Programs', 'Blender');
  try {
    const dirs = readdirSync(base).sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
    for (const d of dirs) { const p = join(base, d, 'blender.exe'); if (existsSync(p)) return p; }
  } catch { /* not installed */ }
  return null;
}

// Returns { dir, blender }; throws Error on install failure (callers map to exit 2).
export async function ensureTools() {
  if (!pkgsOk() || !browsersOk()) {
    mkdirSync(TOOLS_DIR, { recursive: true });
    if (!existsSync(join(TOOLS_DIR, 'package.json'))) writeFileSync(join(TOOLS_DIR, 'package.json'), '{"name":"website-tools","private":true}\n');
    if (!pkgsOk() && !run(`npm install --save-exact --no-audit --no-fund ${Object.entries(PINS).map(([n, v]) => `${n}@${v}`).join(' ')}`)) throw new Error('npm install failed');
    if (!browsersOk() && !run('npx playwright install chromium webkit')) throw new Error('playwright browser install failed');
    if (!pkgsOk() || !browsersOk()) throw new Error('tools still missing after install');
  }
  return { dir: TOOLS_DIR, blender: findBlender() };
}

// Refresh the temp copy of the scripts on every run: an old copy runs old rules. A copy inside TOOLS_DIR is left as is.
export function copyScripts() {
  const src = dirname(fileURLToPath(import.meta.url));
  if (resolve(src) === resolve(TOOLS_DIR)) return 0;
  mkdirSync(TOOLS_DIR, { recursive: true });
  const files = readdirSync(src, { withFileTypes: true }).filter((f) => f.isFile() && f.name !== 'selftest.mjs');
  for (const f of files) copyFileSync(join(src, f.name), join(TOOLS_DIR, f.name));
  return files.length;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const wasOk = pkgsOk() && browsersOk();
    const { blender } = await ensureTools();
    console.log(wasOk ? 'tools ok' : 'tools installed');
    console.log(`scripts: ${copyScripts()} copied to ${TOOLS_DIR}`);
    console.log(blender ? `blender: ${blender}` : 'blender: not installed (optional)');
  } catch (e) { console.error('setup: ' + e.message); process.exit(2); }
}
