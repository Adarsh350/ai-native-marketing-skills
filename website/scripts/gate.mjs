// gate: deterministic release gate + critic recorder + freeze hash. Run from a site root (--root, default cwd).
// P12: `gate.mjs` (or `--no-critic --no-freeze` at P11 step 0), then `gate.mjs --record-critic .website/critic-<n>.json` (n = GATE.json run). Manual rows: `--sign-off <key> --by <name>`.
// P13: `--url <deployed> [--preview]` writes .website/GATE-url.json and never touches GATE.json. --check-freeze runs only in the P13 deploy step, never in prebuild.
// Exit: 0 pass, 1 findings, 2 env error, 3 freeze mismatch (precedence 2 > 3 > 1 > 0).
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve, basename, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { createServer } from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ensureTools } from './setup.mjs';
import { signaturePreconditions } from './signature-check.mjs';
import { KEYS, MN10, loadCritic } from './critic-schema.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const die = (m, c = 2) => { console.error('gate: ' + m); process.exit(c); };
const [maj, min] = process.versions.node.split('.').map(Number);
if (maj < 22 || (maj === 22 && min < 6)) die(`Node >=22.6 required, have ${process.versions.node}`);
// Type stripping is behind a flag on 22.6-22.17 and 23.0-23.5; on by default from 22.18 / 23.6.
const stripFlag = (maj === 22 && min < 18) || (maj === 23 && min < 6);

const argv = process.argv.slice(2);
const VALUE = ['--root', '--record-critic', '--url', '--changed', '--baseline', '--sign-off', '--by', '--na'];
const BOOL = ['--json', '--no-critic', '--no-freeze', '--check-freeze', '--preview', '--gpu', '--tree-hash'];
const vals = {}, flags = new Set();
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (BOOL.includes(a)) flags.add(a);
  else if (VALUE.includes(a)) {
    const v = argv[++i];
    if (v === undefined || v.startsWith('--')) die(`${a} needs a value`);
    (vals[a] ??= []).push(v);
  } else die(`unknown argument ${a}`);
}
const has = (n) => flags.has(n) || n in vals;
const opt = (n, d = '') => vals[n]?.[vals[n].length - 1] ?? d;
const root = resolve(opt('--root', process.cwd()));
const wsite = join(root, '.website');
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8').replace(/^﻿/, '')); // PS 5.1 `Set-Content -Encoding UTF8` writes a BOM
const brief = (() => { try { return readFileSync(join(root, 'BRIEF.md'), 'utf8'); } catch { return ''; } })();
const single = /^\W*trees:\W*single\b/im.test(brief); // edit-mode small edits on a one-layout site: no signature, no tree split (edit.md)
const run = (args, o = {}) => spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28, ...o });
// async twin of run() so independent tools can share the wall clock
const live = new Set(); // running children, killed with the server on SIGINT/SIGTERM
const runAsync = (args) => new Promise((ok) => {
  const p = spawn(process.execPath, args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] }); let stdout = '', stderr = '';
  live.add(p); p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8'); // decode as a stream: a split multi-byte char stays whole
  p.stdout.on('data', (d) => (stdout += d)); p.stderr.on('data', (d) => (stderr += d));
  p.on('error', (e) => { live.delete(p); ok({ status: null, stdout, stderr: stderr + e.message }); }); p.on('close', (status) => { live.delete(p); ok({ status, stdout, stderr }); });
});
const t0 = Date.now();
const progress = (m) => process.stderr.write(`gate [${Math.round((Date.now() - t0) / 1000)}s] ${m}
`); // stderr: --json keeps stdout clean
const tail = (r) => ((r.stdout || '') + (r.stderr || '')).trim().split('\n').slice(-12).join('\n');
const TREE = /(?:^|-)(?:390|360|430|844x390)|^mobile/;
const treeOf = (ctx) => (TREE.test(ctx || '') ? 'mobile' : 'desktop');
const manualKeys = () => { try { return readJson(join(here, 'manual-keys.json')); } catch (e) { return die('manual-keys.json: ' + e.message); } };

// ---- freeze ----
// Scope: tracked + untracked-not-ignored files, minus machine output. BRIEF.md, DESIGN.md, .website/{slop-allow,slop-baseline,indexability-exempt,critic-still}.json and scripts/website/slop-rules.json ARE hashed.
const OUT = (p) => (/^\.website\//.test(p) && !/^\.website\/(?:slop-allow|slop-baseline|indexability-exempt|critic-still)\.json$/.test(p))
  || (/^scripts\/website\//.test(p) && p !== 'scripts/website/slop-rules.json')
  || /^public\/pagefind\//.test(p) || /^public\/sitemap[^/]*\.xml$/.test(p)
  || p.split('/').pop() === 'next-env.d.ts'
  || (!p.includes('/') && p.endsWith('.md') && !['COPY.md', 'PROOF.md', 'BRIEF.md', 'DESIGN.md'].includes(p));
export function freezeHash(dir) {
  const git = (a, input) => spawnSync('git', a, { cwd: dir, encoding: 'utf8', input, maxBuffer: 1 << 28 });
  if (git(['rev-parse', '--is-inside-work-tree']).status !== 0) die(`${dir} is not a git repo (freeze hash needs git ls-files)`);
  const ls = (a) => git(['ls-files', ...a, '-z']).stdout.split('\0').filter(Boolean);
  const tracked = ls(['-c']), untr = ls(['-o', '--exclude-standard']);
  const inScope = (p) => existsSync(join(dir, p)) && !OUT(p);
  const keep = [...tracked, ...untr].filter(inScope).sort();
  const ho = git(['hash-object', '--stdin-paths'], keep.join('\n') + '\n');
  if (ho.status !== 0) die('git hash-object failed: ' + String(ho.stderr || ho.error?.message || 'unknown').trim().split('\n')[0]);
  const hashes = ho.stdout.trim().split('\n');
  if (hashes.length !== keep.length) die(`git hash-object returned ${hashes.length} hashes for ${keep.length} files`);
  const sha256 = createHash('sha256').update(keep.map((p, i) => `${p}\0${hashes[i]}\n`).join('')).digest('hex');
  // shortcut: a gitignored vercel/proxy/lockfile silently drops out of the hash; warn, upgrade by un-ignoring it.
  const seen = new Set([...tracked, ...untr]);
  const ignored = ['vercel.ts', 'vercel.json', 'middleware.ts', 'proxy.ts', 'package-lock.json', 'pnpm-lock.yaml', '.env.example', '.website/slop-allow.json', '.website/slop-baseline.json'].filter((f) => existsSync(join(dir, f)) && !seen.has(f));
  return { sha256, files: keep.length, ignored, untracked: untr.filter(inScope) };
}
const writeFreeze = (h) => {
  mkdirSync(wsite, { recursive: true });
  writeFileSync(join(wsite, 'FREEZE.json'), JSON.stringify({ sha256: h.sha256, date: new Date().toISOString(), files: h.files }, null, 2));
  if (h.ignored.length) console.error('gate: warning: gitignored, so NOT in the freeze hash: ' + h.ignored.join(', '));
};

if (has('--tree-hash')) { console.log(freezeHash(root).sha256); process.exit(0); }

if (has('--check-freeze')) {
  try {
    const h = freezeHash(root);
    let want;
    try { want = readJson(join(wsite, 'FREEZE.json')).sha256; } catch (e) { if (e.code === 'ENOENT') die('no .website/FREEZE.json', 3); throw e; }
    if (typeof want !== 'string') throw new Error('FREEZE.json has no sha256');
    if (want !== h.sha256) die(`freeze mismatch: files changed since FREEZE.json (${want.slice(0, 12)} != ${h.sha256.slice(0, 12)})`, 3);
    // every manual row except signature-prod-diff (a post-deploy check) must be signed or n/a before the deploy step
    let gate; try { gate = readJson(join(wsite, 'GATE.json')); } catch (e) { die('check-freeze: cannot read .website/GATE.json (' + e.message + ')'); }
    const mrows = gate.manual && typeof gate.manual === 'object' && !Array.isArray(gate.manual) ? gate.manual : {};
    const pending = manualKeys().map((k) => k.key).filter((k) => k !== 'signature-prod-diff' && !['signed', 'na'].includes(mrows[k]?.status));
    if (pending.length) { console.error(`gate: ${pending.length} manual row(s) still pending: ${pending.join(', ')}`); process.exit(1); }
    console.log(`freeze ok (${h.files} files)`); process.exit(0);
  } catch (e) { die('check-freeze: ' + e.message); }
}

// ---- manual sign-off ----
if ((has('--na') || has('--by')) && !has('--sign-off')) die('--na and --by need --sign-off <key>');
if (has('--sign-off')) {
  const key = opt('--sign-off'), by = opt('--by'), na = has('--na');
  if (na ? !opt('--na').trim() : !by) die(na ? '--na needs a reason' : '--sign-off needs --by <name>');
  if (!manualKeys().some((k) => k.key === key)) die(`unknown manual key ${key} (see scripts/manual-keys.json)`);
  let gate; try { gate = readJson(join(wsite, 'GATE.json')); } catch { die('no .website/GATE.json: run the gate first'); }
  if (!gate.manual || Array.isArray(gate.manual)) gate.manual = {};
  const { by: _b, reason: _r, ...keep } = gate.manual[key] ?? {};
  gate.manual[key] = na ? { ...keep, status: 'na', reason: opt('--na').trim(), at: new Date().toISOString() } : { ...keep, status: 'signed', by, at: new Date().toISOString() };
  writeFileSync(join(wsite, 'GATE.json'), JSON.stringify(gate, null, 2));
  console.log(na ? `n/a ${key}: ${opt('--na').trim()}` : `signed ${key} by ${by}`); process.exit(0);
}

// ---- critic (critique.md §Gate contract) ----
const load = (p, n) => { try { return loadCritic(p, n); } catch (e) { die(e.message); } }; // structural errors exit 2 (unusable file); range errors come back in .errs and exit 1
if (has('--record-critic')) {
  const p = resolve(root, opt('--record-critic'));
  const m = /^critic-(\d+|still)(-b)?\.json$/.exec(basename(p));
  if (!m) die('critic file must be named critic-<n>.json');
  if (m[1] === 'still' || +m[1] === 0) { console.log(`${basename(p)} (round 0) ignored`); process.exit(0); }
  if (m[2]) die('pass critic-<n>.json, not the -b file (it is read from beside it)', 1);
  const n = +m[1];
  let gate; try { gate = readJson(join(wsite, 'GATE.json')); } catch { die('no .website/GATE.json: run the gate first', 1); }
  const a = load(p, n);
  const bp = join(dirname(p), `critic-${n}-b.json`);
  const b = existsSync(bp) ? load(bp, n) : null;
  const fs_ = gate.findings ?? [];
  if (fs_.some((f) => f.tool === 'next-build')) die(`next build failed in run ${gate.run}: fix it and re-run the gate`, 1);
  if (gate.motionQa !== 'ran' || fs_.some((f) => f.id === 'ENV')) die('a gate tool produced no usable output (environment): fix it and re-run the gate', 2);
  const h = freezeHash(root);
  if (h.sha256 !== gate.treeHash) die(`tree changed since gate run ${gate.run}; re-run the gate`, 3);

  const fails = [...a.errs, ...(b?.errs ?? [])];
  if (n !== gate.run) fails.push(`critic-${n}.json is for run ${n} but GATE.json is run ${gate.run}`);
  if (!b && (KEYS.some((k) => a.c.scores[k] === 8) || (!single && a.c.signature.score === 4))) fails.push(`threshold score: second critic run required (write critic-${n}-b.json)`);
  if (h.untracked.length) fails.push('untracked files in the freeze scope: commit or gitignore these before freezing:\n  ' + h.untracked.join('\n  '));
  if (fails.length) { fails.forEach((f) => console.error('gate: ' + f)); process.exit(1); }

  const variance = [];
  // a run below the bar is never averaged up past it (9 and 7 merge to 7, not 8)
  const merge = (name, x, y) => { if (Math.abs(x - y) > 2) variance.push({ key: name, a: x, b: y }); return Math.abs(x - y) > 2 || Math.min(x, y) < 8 ? Math.min(x, y) : Math.floor((x + y) / 2); };
  const scores = Object.fromEntries(KEYS.map((k) => [k, b ? merge(k, a.c.scores[k], b.c.scores[k]) : a.c.scores[k]]));
  if (b && Math.abs(a.c.signature.score - b.c.signature.score) > 2) variance.push({ key: 'signature', a: a.c.signature.score, b: b.c.signature.score });
  const signature = { ...a.c.signature, score: b ? Math.min(a.c.signature.score, b.c.signature.score) : a.c.signature.score, brief_ok: a.c.signature.brief_ok && (b ? b.c.signature.brief_ok : true) };
  const mn10 = Object.fromEntries(MN10.map((id) => [id, a.c.mn10?.[id] === 'pass' && (!b || b.c.mn10?.[id] === 'pass') ? 'pass' : 'fail']));
  const seen = new Set(), findings = [...a.c.findings, ...(b?.c.findings ?? [])].filter((f) => { const k = JSON.stringify(f); return !seen.has(k) && seen.add(k); });
  if (a.c.contract >= 2) for (const k of KEYS) if (scores[k] < 8 && !findings.some((f) => f.category === k)) console.error(`gate: warning: ${k} ${scores[k]} has no finding with category ${k}`); // warn only: exit code unchanged
  const judged = single ? MN10.filter((id) => id !== 'signature_moment') : MN10;
  const pass = gate.deterministic === 'pass' && KEYS.every((k) => scores[k] >= 8) && (single || (signature.score >= 4 && signature.brief_ok)) && judged.every((id) => mn10[id] === 'pass');
  gate.critic = { round: n, scores, signature, mn10, variance, findings, pass };
  writeFileSync(join(wsite, 'GATE.json'), JSON.stringify(gate, null, 2));
  console.log(`critic run ${n}: ${pass ? 'PASS' : 'FAIL'}${b ? ' (variance merged)' : ''}${gate.deterministic === 'pass' ? '' : ' (deterministic layer failed)'}`);
  if (!pass) { // name what failed so the fix ladder starts from the reasons, not a bare FAIL
    const why = [...KEYS.filter((k) => scores[k] < 8).map((k) => `${k} ${scores[k]}`), ...(single ? [] : [...(signature.score < 4 ? [`signature ${signature.score}`] : []), ...(signature.brief_ok ? [] : ['signature brief_ok false'])]),
      ...judged.filter((id) => mn10[id] !== 'pass').map((id) => `mn10 ${id}`)];
    if (why.length) console.log('  below the bar: ' + why.join(', '));
    if (variance.length) console.log('  critic runs disagree by more than 2 (lower score kept): ' + variance.map((v) => `${v.key} ${v.a}/${v.b}`).join(', '));
  }
  if (pass && !has('--no-freeze')) { writeFreeze(h); console.log(`FREEZE.json written (${h.files} files, ${h.sha256.slice(0, 12)})`); }
  process.exit(pass ? 0 : 1);
}

// ---- deterministic run ----
const urlMode = has('--url');
const findings = [], warnings = [];
let envErr = false, motionQa = 'missing', metrics = [], browserArch = { os: `${process.platform}-${process.arch}` };
const add = (tool, id, severity, route, tree, msg) => findings.push({ tool, id, severity, route, tree, msg });
// No `next start` exists for a static export or the MN css-switch fallback (mobile-native.md §1 fallback): those gate on a deployed preview.
const staticExport = readdirSync(root).filter((f) => /^next\.config\.[cm]?[jt]s$/.test(f)).some((f) => /output\s*:\s*['"]export['"]/.test(readFileSync(join(root, f), 'utf8')));
if (!urlMode && (staticExport || /^\W*trees:\W*css-switch\b/im.test(brief))) die(`${staticExport ? "output: 'export'" : 'trees: css-switch'} has no next start: gate with --url on a deployed preview (mobile-native.md §1 fallback)`);
if (!urlMode && spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd: root }).status !== 0) die(`${root} is not a git repo (the run records a tree hash)`);
const h0 = urlMode ? null : freezeHash(root); // the tree the tools are about to judge; re-hashed at the end
try { await ensureTools(); } catch (e) { die('tools: ' + e.message); }
const envFiles = [];
// Walk up to the repo top only (never past it into a neighbour's .env), regular files only.
const gitTop = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: root, encoding: 'utf8' });
const top = gitTop.status === 0 ? resolve(gitTop.stdout.trim()) : root;
for (let d = root, i = 0; i <= 5; i++, d = dirname(d)) {
  try { envFiles.push(...readdirSync(d).filter((f) => f.startsWith('.env')).map((f) => join(d, f)).filter((p) => statSync(p).isFile())); } catch { /* skip */ }
  if (resolve(d).toLowerCase() === top.toLowerCase() || dirname(d) === d) break;
}
const briefSpend = /^\W*spend:\W*yes\b/im.test(brief);
const envHas = (f) => { try { return /^\s*(export\s+)?HEYGEN_API_KEY\s*=\s*\S/m.test(readFileSync(f, 'utf8')); } catch { return false; } }; // a dir or unreadable file is not an env file
if (!briefSpend && (process.env.HEYGEN_API_KEY || envFiles.some(envHas))) warnings.push('HEYGEN_API_KEY present: paid engines stay disabled until BRIEF.md records `spend: yes`');

const bin = (rel) => join(root, 'node_modules', rel);
const step = async (tool, rel, args) => {
  if (!existsSync(bin(rel))) return () => add(tool, 'MISSING', 'error', '*', 'both', `${rel} not installed in site node_modules`);
  progress(`${tool} started`);
  const r = await runAsync([bin(rel), ...args]);
  progress(`${tool} ${r.status === 0 ? 'ok' : 'FAILED'}`);
  return () => { if (r.status !== 0) add(tool, 'FAIL', 'error', '*', 'both', tail(r)); }; // caller adds, in a fixed order
};
let server = null;
const stopServer = () => {
  if (!server) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F']);
  else { try { process.kill(-server.pid); } catch { server.kill(); } }
  server = null;
};
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { for (const p of live) p.kill(); stopServer(); process.exit(2); });
let base = opt('--url').replace(/\/$/, '');
const pass2 = [...(has('--preview') ? ['--preview'] : [])];
try {
  if (!base) {
    if (!existsSync(bin('next/dist/bin/next'))) throw new Error('next not found in node_modules (run the site install first)');
    (await step('next-build', 'next/dist/bin/next', ['build']))();
    // tsc needs the build's generated route types; tsc and eslint are independent of each other
    if (!existsSync(join(root, 'tsconfig.json'))) progress('tsc skipped (no tsconfig.json)');
    const checks = await Promise.all([existsSync(join(root, 'tsconfig.json')) && step('tsc', 'typescript/bin/tsc', ['--noEmit']),
      readdirSync(root).some((f) => /^(eslint\.config\.|\.eslintrc)/.test(f)) && step('eslint', 'eslint/bin/eslint.js', ['.', '--max-warnings', '0'])]);
    checks.forEach((addFindings) => addFindings && addFindings());
    let pkg = {}; try { pkg = readJson(join(root, 'package.json')); } catch { /* none */ }
    if (pkg.scripts?.test) {
      progress('npm test started');
      const r = spawnSync('npm test', { cwd: root, encoding: 'utf8', shell: true, maxBuffer: 1 << 28, env: { ...process.env, CI: '1' } });
      progress(`npm test ${r.status === 0 ? 'ok' : 'FAILED'}`);
      if (r.status !== 0) add('test', 'FAIL', 'error', '*', 'both', tail(r));
    }
  }
  // slop-scan loads .website/slop-baseline.json itself; only an explicit --baseline is forwarded
  const slopArgs = ['--root', root, '--json', ...(has('--changed') ? ['--changed', vals['--changed'].join(',')] : []), ...(has('--baseline') ? ['--baseline', opt('--baseline')] : [])];
  progress('slop-scan started');
  const sr = run([join(here, 'slop-scan.mjs'), ...slopArgs]);
  progress(`slop-scan finished (exit ${sr.status})`);
  if (sr.status === 2) { envErr = true; add('slop-scan', 'ENV', 'error', '*', 'both', tail(sr)); }
  else try { for (const f of JSON.parse(sr.stdout).findings) add('slop-scan', f.id, f.severity, f.file, 'both', `${f.file}:${f.line} ${f.message}`); } catch { add('slop-scan', 'ENV', 'error', '*', 'both', 'unparseable output: ' + tail(sr)); }

  if (!base && findings.some((f) => f.tool === 'next-build')) throw Object.assign(new Error('build failed'), { build: true }); // a code error (exit 1): skip the browser tools
  if (!base) {
    const port = await new Promise((ok) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
    server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], { cwd: root, stdio: 'ignore', detached: process.platform !== 'win32' });
    base = `http://127.0.0.1:${port}`;
    let up = false;
    for (const t0 = Date.now(); Date.now() - t0 < 60000 && !up; await new Promise((r) => setTimeout(r, 500))) up = await fetch(base).then((r) => r.status === 200, () => false);
    if (!up) throw new Error('next start did not return 200 within 60s');
    progress(`next start up on ${base}`);
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const capDir = join(wsite, 'review', stamp);
  const tools = [
    ['check-indexability', [...(stripFlag ? ['--experimental-strip-types'] : []), join(here, 'check-indexability.ts'), '--base', base, '--json', ...pass2]],
    ['a11y', [join(here, 'a11y.mjs'), '--base', base, '--json', ...pass2]],
    ['motion-qa', [join(here, 'motion-qa.mjs'), '--base', base, '--json', '--capture', capDir, ...pass2, ...(has('--gpu') ? ['--gpu'] : [])]],
  ];
  // indexability and a11y run side by side; motion-qa runs alone afterwards so its LCP/INP timing has the CPU to itself
  const go = ([tool, args]) => { progress(`${tool} started`); return runAsync(args).then((r) => { progress(`${tool} finished (exit ${r.status})`); return [tool, r]; }); };
  const results = [...await Promise.all(tools.slice(0, 2).map(go)), await go(tools[2])];
  for (const [tool, r] of results) {
    let j; try { j = JSON.parse(r.stdout); } catch { /* handled below */ }
    if (r.status === 2 || !j) { envErr = true; add(tool, 'ENV', 'error', '*', 'both', j?.error || tail(r)); continue; }
    if (tool === 'motion-qa') { motionQa = 'ran'; metrics = j.metrics ?? []; }
    for (const f of j.findings) {
      if (tool === 'check-indexability') add(tool, f.code, f.sev === 'warn' ? 'warn' : 'error', f.url, 'both', f.msg);
      else if (tool === 'a11y') add(tool, f.rule, 'error', f.url, treeOf(f.ctx), f.detail);
      else if (f.id === 'MANUAL') warnings.push('webkit-contexts: ' + f.msg);
      else add(tool, f.id, f.sev === 'error' ? 'error' : 'warn', f.route, treeOf(f.ctx), `[${f.ctx}] ${f.msg}`);
    }
    if (j.browserArch) browserArch = j.browserArch;
  }
} catch (e) { if (!e.build) { envErr = true; add('gate', 'ENV', 'error', '*', 'both', e.message); } } finally { stopServer(); }

// Manual rows live in scripts/manual-keys.json; extra context from this run is attached as `msg`.
const manual = Object.fromEntries(manualKeys().map((k) => [k.key, { status: 'pending' }]));
const note = (key, msg) => { if (manual[key]) manual[key].msg = msg; };
warnings.filter((w) => w.startsWith('webkit-contexts: ')).forEach((w) => note('webkit-contexts', w.slice(17)));

// MD §8: ffprobe over public/media (no audio stream, hvc1 on HEVC). Pause-control / playOnce <=5s is not machine-checkable here.
const media = [];
(function walk(d) { try { for (const e of readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(join(d, e.name)) : /\.(mp4|webm|mov)$/i.test(e.name) && media.push(join(d, e.name)); } catch { /* none */ } })(join(root, 'public', 'media'));
if (media.length) {
  if (spawnSync('ffprobe', ['-version']).status !== 0) note('media-ffprobe', 'ffprobe missing: check MD §8 by hand');
  else for (const f of media) {
    const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,codec_name,codec_tag_string', '-of', 'json', f], { encoding: 'utf8' });
    const rel = f.slice(root.length + 1).replaceAll('\\', '/');
    let st; try { st = JSON.parse(r.stdout || '{"streams":[]}').streams; } catch { envErr = true; add('media', 'ENV', 'error', rel, 'both', 'ffprobe returned unparseable JSON'); continue; }
    if (st.some((s) => s.codec_type === 'audio')) add('media', 'MD8-audio', 'error', rel, 'both', 'audio stream present');
    if (st.some((s) => s.codec_name === 'hevc' && s.codec_tag_string !== 'hvc1')) add('media', 'MD8-hvc1', 'error', rel, 'both', 'HEVC without hvc1 tag');
  }
  note('media-pause-control', 'autoplaying video needs a visible pause control or playOnce <=5s');
}

// P10 + MD §2 preconditions (signature-check.mjs).
if (!urlMode && !single) {
  const txt = (p) => { try { return readFileSync(p, 'utf8'); } catch { return null; } }; // null: no DESIGN.md (pre-P5 / legacy edit) or no still verdict
  for (const f of signaturePreconditions(txt(join(root, 'DESIGN.md')) ?? '', txt(join(wsite, 'critic-still.json')))) add('gate', f.id, 'error', 'DESIGN.md', 'both', f.msg);
}

const deterministic = findings.some((f) => f.severity === 'error') ? 'fail' : 'pass';
const out = { deterministic, findings, manual, warnings, capturedAt: new Date().toISOString(), browserArch, timing: has('--gpu') ? 'gpu' : 'emulated', motionQa, metrics };
let outName = 'GATE-url.json';
if (urlMode) {
  // The browser tools judged the URL; slop-scan and media judged this checkout. Record which one.
  const g = (a) => spawnSync('git', a, { cwd: root, encoding: 'utf8' });
  const sha = g(['rev-parse', 'HEAD']);
  out.local = sha.status === 0 ? { sha: sha.stdout.trim(), dirty: g(['status', '--porcelain']).stdout.trim() !== '' } : null;
  warnings.push(`slop-scan and media judged the local tree (${out.local ? out.local.sha.slice(0, 7) + (out.local.dirty ? ', dirty' : '') : 'not a git repo'}), not the deployment at ${base}; confirm they match`);
} else {
  outName = 'GATE.json';
  let prev = null; try { prev = readJson(join(wsite, 'GATE.json')); } catch { /* first run */ }
  const h = h0;
  out.run = (Number.isInteger(prev?.run) && prev.run > 0 ? prev.run : 0) + 1;
  out.treeHash = h.sha256;
  if (h.ignored.length) warnings.push('gitignored, so NOT in the tree hash: ' + h.ignored.join(', '));
  // `signed` rows survive only an identical tree; `na` rows (a reasoned not-applicable) always carry over.
  if (prev?.manual && !Array.isArray(prev.manual)) for (const [k, v] of Object.entries(prev.manual)) {
    if (manual[k] && (v?.status === 'na' || (v?.status === 'signed' && prev.treeHash === h.sha256))) manual[k] = { ...manual[k], ...v };
  }
}
mkdirSync(wsite, { recursive: true });
writeFileSync(join(wsite, outName), JSON.stringify(out, null, 2));
if (has('--json')) console.log(JSON.stringify(out, null, 2));
else {
  warnings.forEach((w) => console.log('WARN ' + w));
  // throttled chromium rows per tree; unthrottled WebKit rows on their own line so they never set a tree's worst
  for (const [t, m, how] of [...['mobile', 'desktop'].map((t) => [t, metrics.filter((x) => x.engine !== 'webkit' && x.throttled !== false && treeOf(x.ctx) === t), has('--gpu') ? 'gpu' : 'emulated']),
    ['webkit', metrics.filter((x) => x.engine === 'webkit'), 'unthrottled, not gated']]) {
    if (!m.length) continue;
    const worst = (k, u = '') => { const v = m.map((x) => x[k]).filter((n) => typeof n === 'number'); return v.length ? Math.max(...v) + u : 'n/a'; }; // null is "not recorded" or unsupported, not 0
    console.log(`METRIC ${t}: worst LCP ${worst('lcp', 'ms')}, CLS ${worst('cls')}, INP proxy ${worst('inp', 'ms')} over ${m.length} route x context (${how})`);
  }
  findings.forEach((f) => console.log(`${f.severity.toUpperCase().padEnd(5)} ${f.tool} ${f.id} ${f.route} [${f.tree}] ${f.msg.split('\n')[0]}`));
  console.log(`gate: deterministic ${deterministic} (${findings.filter((f) => f.severity === 'error').length} error(s)); ${urlMode ? `wrote ${outName}` : `run ${out.run}; ${has('--no-critic') ? 'critic skipped' : `critic pending: run --record-critic .website/critic-${out.run}.json`}`}`);
}
const moved = !urlMode && freezeHash(root).sha256 !== h0.sha256;
if (moved) console.error('gate: tree changed during gate run; the results describe a tree that no longer exists, re-run the gate');
process.exit(envErr ? 2 : moved ? 3 : deterministic === 'fail' ? 1 : 0);
