// bench: opt-in benchmark + critic calibration for the website skill. Never copied into sites. Protocol: README.md.
// Usage: node bench.mjs <capture|split|label|jobs|score|compare|calib-score> [flags]. Exit 0 ok, 1 data/verdict problem, 2 usage/environment.
// The session spawns every generator and critic; this script only prepares inputs and parses outputs.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync, appendFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadCritic, KEYS } from '../scripts/critic-schema.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(here, '..', '..', '..'); // the claude-config repo (skills/website/bench -> root)
export const LABELS = ['weak', 'acceptable', 'excellent'];
export const JUDGED = ['hierarchy', 'typography', 'colour_roles', 'copy_specificity', 'mobile_native']; // layout_rhythm, proof_integrity, motion_restraint cannot be judged from stills
// hold-out brief ids come from the briefs.json flags, read lazily
export const holdoutIds = () => new Set(briefsFile().briefs.filter((b) => b.holdout).map((b) => b.id));
const KEYFIELDS = ['critic', 'effort', 'contract', 'critiqueSha', 'briefs', 'generator', 'verdictVersion'];
const T95 = [NaN, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042];
const tcrit = (df) => (df < 1 ? null : df <= 30 ? T95[df] : 1.96); // two-sided 95%
const r3 = (x) => Math.round(x * 1000) / 1000;
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const sha256 = (b) => createHash('sha256').update(b).digest('hex');

// ---------- pure functions (exported; selftest covers them without a browser) ----------
export function wilson(k, n) { // 95% Wilson interval
  if (!n) return [0, 1];
  const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d;
  return [r3(Math.max(0, c - h)), r3(Math.min(1, c + h))];
}
// excellent: every judged key >=8; weak: any judged key <=5; else acceptable. Cutoffs (min vs mean) are tuned on dev only (README). Signature is recorded, never judged.
// bump when verdict() cutoffs change
export const VERDICT_VERSION = 1;
export function verdict(c) { const m = Math.min(...JUDGED.map((k) => c.scores[k])); return m >= 8 ? 'excellent' : m <= 5 ? 'weak' : 'acceptable'; }
export function agreement(rows) { // rows: [{owner, critic}] with labels from LABELS
  const n = rows.length, ix = (l) => LABELS.indexOf(l);
  const confusion = Object.fromEntries(LABELS.map((o) => [o, Object.fromEntries(LABELS.map((c) => [c, 0]))]));
  let exact = 0, adj = 0, inversions = 0;
  for (const { owner, critic } of rows) { confusion[owner][critic]++; const d = Math.abs(ix(owner) - ix(critic)); if (!d) exact++; if (d <= 1) adj++; if (d === 2) inversions++; }
  return { n, exact: n ? r3(exact / n) : 0, ci: wilson(exact, n), adjacent: n ? r3(adj / n) : 0, inversions, confusion };
}
// ab: critic winner ('first'|'second'|'tie') with A shown first; ba: with B shown first. Returns 'a'|'b'|'tie'|'flip'.
export function pairOutcome(ab, ba) {
  if (ab === 'tie' && ba === 'tie') return 'tie';
  if (ab === 'tie' || ba === 'tie') return 'flip'; // a tie in one order only, with a pick in the other
  const p1 = ab === 'first' ? 'a' : 'b', p2 = ba === 'first' ? 'b' : 'a';
  return p1 === p2 ? p1 : 'flip'; // opposite picks across orders = position bias
}
export function pairSummary(rows) { // rows: [{owner:'a'|'b'|'tie', ab, ba}]
  const outs = rows.map((r) => ({ ...r, out: pairOutcome(r.ab, r.ba) })), cons = outs.filter((o) => o.out !== 'flip'), agreeN = cons.filter((o) => o.out === o.owner).length;
  const picks = outs.flatMap((o) => [o.ab, o.ba]).filter((w) => w !== 'tie'), flips = outs.length - cons.length;
  return { pairs: outs.length, flips, flipRate: outs.length ? r3(flips / outs.length) : 0, firstPickRate: picks.length ? r3(picks.filter((w) => w === 'first').length / picks.length) : null, consistent: cons.length, agree: cons.length ? r3(agreeN / cons.length) : 0, ci: wilson(agreeN, cons.length) };
}
export const keyMismatch = (a, b) => KEYFIELDS.filter((k) => a?.[k] !== b?.[k]);
const pageScore = (p) => mean(JUDGED.map((k) => p.scores[k]));
const METRICS = { slop: (p) => (p.verdict === 'excellent' ? 1 : 0), jsc0: (p) => (p.jsc === 0 ? 1 : 0), score: pageScore };
// Paired noise floor between two records of the SAME skill: t(n-1) * sd(d) / sqrt(n), d = per-page difference.
export function noiseFloor(r1, r2, f = pageScore, ids) {
  const common = Object.keys(r1.pages).filter((id) => id in r2.pages && (!ids || ids.includes(id)));
  const d = common.map((id) => f(r2.pages[id]) - f(r1.pages[id])), t = tcrit(d.length - 1);
  return t === null ? null : t * sd(d) / Math.sqrt(d.length);
}
export function compare(prev, cur, records = [], opts = {}) {
  const mismatch = keyMismatch(prev.key, cur.key);
  if (mismatch.length) return { ok: false, mismatch };
  // keyMismatch above already refuses records with different briefs versions (KEYFIELDS has 'briefs'), so the flags read here are the ones both runs used
  const ho = opts.holdout ?? holdoutIds(), common = Object.keys(cur.pages).filter((id) => id in prev.pages);
  const sets = { dev: common.filter((id) => !ho.has(id)), holdout: common.filter((id) => ho.has(id)) };
  // floor pair: two records with the same key and the same skillHash (prefer cur's, then prev's)
  const byHash = new Map();
  for (const r of records) if (!keyMismatch(r.key, cur.key).length && r.skill?.hash) (byHash.get(r.skill.hash) ?? byHash.set(r.skill.hash, []).get(r.skill.hash)).push(r);
  let pair = null;
  for (const h of [cur.skill?.hash, prev.skill?.hash, ...byHash.keys()]) { const g = [...new Map((byHash.get(h) ?? []).map((r) => [r.run, r])).values()]; if (g.length >= 2) { pair = g.slice(-2); break; } } // a floor pair needs two distinct run names (a re-scored run is not a repeat)
  // an uncalibrated judge: only the slop-free rate gets a better/worse call
  const unc = !cur.calibrated;
  const rows = [];
  for (const [set, ids] of Object.entries(sets)) {
    if (!ids.length) continue;
    for (const m of Object.keys(METRICS)) {
      const f = METRICS[m], delta = mean(ids.map((id) => f(cur.pages[id]) - f(prev.pages[id])));
      const floor = pair ? noiseFloor(pair[0], pair[1], f, ids) : null;
      rows.push({ set, metric: m, n: ids.length, delta: r3(delta), floor: floor === null ? null : r3(floor), call: m !== 'slop' && unc ? 'uncalibrated, not evidence' : !(floor > 0) ? 'no call' : Math.abs(delta) > floor ? (delta > 0 ? 'better' : 'worse') : 'no detectable change' });
    }
  }
  const warnings = [];
  if (!pair || rows.some((r) => !(r.floor > 0))) warnings.push('noise floor unmeasured (missing, or 0 so it cannot separate signal from noise): "no call" rows are not evidence; run the same skill twice under different run names, then score both');
  const ev = rows.filter((r) => r.floor > 0 && r.call !== 'uncalibrated, not evidence').length; // only rows that can flag
  if (ev) warnings.push(`${ev} aggregate comparisons (sets x metrics): expect ~${(ev * 0.05).toFixed(1)} false flags at 95%; act on a consistent pattern, never one cell`);
  if (common.length < 12) warnings.push(`only ${common.length} common pages: a subset run has less power`);
  return { ok: true, rows, warnings, n: common.length };
}
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffled = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Seeded split, stratified by `source`; largest-remainder allocation to exactly round(n/3) hold-out pages. Returns {id: 'dev'|'holdout'}.
// Pair-linked pages (`pairs` = [{a,b}]) always land in the same split: whole linked groups are drawn, never single pages. Throws if exactly H is unreachable.
export function split(pages, seed, pairs = []) {
  if (pairs.length) return splitLinked(pages, seed, pairs);
  const rnd = mulberry32(seed), H = Math.round(pages.length / 3), by = {};
  for (const p of pages) (by[p.source] ??= []).push(p.id);
  const q = Object.keys(by).sort().map((s) => { const x = by[s].length * H / pages.length; return { s, n: Math.floor(x), f: x - Math.floor(x), t: rnd() }; }); // t: seeded tie-break
  let left = H - q.reduce((a, e) => a + e.n, 0);
  for (const e of [...q].sort((a, b) => b.f - a.f || a.t - b.t)) if (left-- > 0) e.n++;
  const out = Object.fromEntries(pages.map((p) => [p.id, 'dev']));
  for (const e of q) for (const id of shuffled(by[e.s], rnd).slice(0, e.n)) out[id] = 'holdout';
  return out;
}
// Indices of the first subset of sizes (in the given order) summing exactly to target, or null.
export function fillExact(sizes, target) { const dp = new Map([[0, []]]); sizes.forEach((s, i) => { for (const [k, v] of [...dp]) if (k + s <= target && !dp.has(k + s)) dp.set(k + s, [...v, i]); }); return dp.get(target) ?? null; }
function splitLinked(pages, seed, pairs) {
  const rnd = mulberry32(seed), H = Math.round(pages.length / 3), root = Object.fromEntries(pages.map((p) => [p.id, p.id]));
  const find = (x) => (root[x] === x ? x : (root[x] = find(root[x])));
  for (const p of pairs) if (p.a in root && p.b in root) root[find(p.a)] = find(p.b);
  const groups = {}; for (const p of pages) (groups[find(p.id)] ??= []).push(p);
  const bySrc = {}; for (const g of Object.values(groups)) (bySrc[g[0].source] ??= []).push(g);
  const out = Object.fromEntries(pages.map((p) => [p.id, 'dev'])); let got = 0;
  const take = (g) => { for (const p of g) out[p.id] = 'holdout'; got += g.length; };
  const left = [];
  for (const s of Object.keys(bySrc).sort()) { let quota = Math.floor(bySrc[s].reduce((n, g) => n + g.length, 0) * H / pages.length); for (const g of shuffled(bySrc[s], rnd)) { if (g.length <= quota) { take(g); quota -= g.length; } else left.push(g); } }
  const lf = shuffled(left, rnd), pick = fillExact(lf.map((g) => g.length), H - got);
  if (pick) { for (const i of pick) take(lf[i]); return out; }
  // the per-source quotas boxed the greedy pass in: redraw from all groups, ignoring quotas
  for (const id of Object.keys(out)) out[id] = 'dev'; got = 0;
  const all = shuffled(Object.values(groups), rnd), pick2 = fillExact(all.map((g) => g.length), H);
  if (!pick2) throw new Error(`split: pair-linked pages make exactly ${H} hold-out pages unreachable; pairs force this, try another --seed or rebalance pairs`);
  for (const i of pick2) take(all[i]);
  Object.defineProperty(out, 'fallback', { value: true }); // non-enumerable: cmdSplit warns that per-source stratification was lost
  return out;
}
// Pairs whose two pages sit in different splits (a pair must be scored inside one split).
export const crossSplitPairs = (man) => man.pairs.filter((p) => man.pages.find((x) => x.id === p.a)?.split !== man.pages.find((x) => x.id === p.b)?.split).map((p) => p.id);
// Page ids whose tiles are uncaptured, missing, or no longer match the sha in corpus.json. B = BENCH_DIR.
export function tileMismatches(man, B) {
  return man.pages.filter((p) => ['desktop', 'mobile'].some((v) => { const s = p.sha?.[v]; return !s?.length || s.some((h, i) => { const f = join(B, 'corpus', p.id, `${v}-${i + 1}.png`); return !existsSync(f) || sha256(readFileSync(f)) !== h; }); })).map((p) => p.id);
}
// Returns a list of problems; empty = valid. `man` is corpus.json.
export function validateLabels(o, man) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return ['labels must be an object'];
  const e = [], sect = (n) => { const s = o[n]; if (s && typeof s === 'object' && !Array.isArray(s)) return Object.entries(s); e.push(`${n} must be an object`); return []; };
  for (const k of Object.keys(o)) if (!['corpus', 'pages', 'pairs', 'repeats'].includes(k)) e.push(`unknown key ${k}`);
  if (o.corpus !== man.version) e.push(`corpus must be ${man.version}`);
  const pg = new Set(man.pages.map((p) => p.id)), pr = new Map(man.pairs.map((p) => [p.id, p])), rp = new Set(man.repeats);
  const txt = (v, n) => { if (v !== undefined && (typeof v !== 'string' || v.length > 1000)) e.push(`${n}: reason/at must be a string up to 1000 chars`); };
  for (const [id, v] of sect('pages')) { if (!pg.has(id)) e.push(`unknown page ${id}`); else if (!LABELS.includes(v?.label)) e.push(`page ${id}: label must be ${LABELS.join('|')}`); txt(v?.reason, id); txt(v?.at, id); }
  for (const [id, v] of sect('pairs')) { const p = pr.get(id); if (!p) e.push(`unknown pair ${id}`); else { if (![p.a, p.b, 'tie'].includes(v?.pick)) e.push(`pair ${id}: pick must be ${p.a}|${p.b}|tie`); if (![p.a, p.b].includes(v?.left)) e.push(`pair ${id}: left must be ${p.a}|${p.b}`); } txt(v?.at, id); }
  for (const [id, v] of sect('repeats')) { if (!rp.has(id)) e.push(`unknown repeat ${id}`); else if (!LABELS.includes(v?.label)) e.push(`repeat ${id}: label must be ${LABELS.join('|')}`); txt(v?.at, id); }
  return e;
}
const win = process.platform === 'win32', norm = (p) => (win ? resolve(p).toLowerCase() : resolve(p));
const inside = (p, root) => { const r = relative(norm(root), norm(p)); return r === '' || (!r.startsWith('..') && !isAbsolute(r)); };
export const benchDir = (env = process.env) => env.WEBSITE_BENCH_DIR || join(env.LOCALAPPDATA || join(homedir(), '.local', 'share'), 'website-bench');
export const benchDirError = (dir, roots = [join(homedir(), '.claude'), ROOT]) => (roots.some((r) => inside(dir, r)) ? `bench: BENCH_DIR ${resolve(dir)} is inside the ~/.claude repo; images must never be committed. Set WEBSITE_BENCH_DIR elsewhere.` : null);
export function parseSel(spec) { // "b01-b06" or "b01,b03"
  if (!spec || spec === true) return null;
  const out = new Set();
  for (const part of String(spec).split(',')) { const m = /^b(\d+)-b(\d+)$/.exec(part); if (m) for (let i = +m[1]; i <= +m[2]; i++) out.add('b' + String(i).padStart(2, '0')); else out.add(part); }
  return out;
}

// ---------- io helpers ----------
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8').replace(/^﻿/, ''));
const writeJson = (p, o) => { mkdirSync(dirname(p), { recursive: true }); const t = p + '.tmp'; writeFileSync(t, JSON.stringify(o, null, 2) + '\n'); renameSync(t, p); };
const die = (m, code = 1) => { console.error(m); process.exit(code); };
const git = (args, input) => spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', input, maxBuffer: 1 << 26 });
const tryJson = (p, d) => { try { return readJson(p); } catch { return d; } };
const briefsFile = () => readJson(join(here, 'briefs.json'));
const corpusPath = (a) => (typeof a?.corpus === 'string' ? resolve(a.corpus) : join(here, 'corpus.json')); // --corpus <path> overrides (capture/jobs/calib-score; selftest fixtures)
const isFile = (p) => { try { return statSync(p).isFile(); } catch { return false; } };
const corpusFile = (a) => { const p = corpusPath(a); if (typeof a?.corpus === 'string' && !isFile(p)) die(`bench: --corpus ${p} is not a file`, 2); return readJson(p); };
const labelsFile = (a) => (a.labels && a.labels !== true ? resolve(a.labels) : join(here, 'labels.json'));
const nameOk = (n) => typeof n === 'string' && /^[A-Za-z0-9._-]+$/.test(n);
// Tiles on disk (the sha list says how many per view when known, else whatever of 1-4 exists). Null when a view has none or a listed tile is missing: that page cannot be judged.
const tilePaths = (dir, sha) => { const per = ['desktop', 'mobile'].map((v) => { const n = sha?.[v]?.length, fs = Array.from({ length: n ?? 4 }, (_, i) => join(dir, `${v}-${i + 1}.png`)); return n ? (fs.every((f) => existsSync(f)) ? fs : []) : fs.filter((f) => existsSync(f)); }); return per.every((x) => x.length) ? per.flat() : null; }; // a known sha list needs EVERY tile on disk

export function skillInfo() { // working-tree hash of skills/website minus bench/: tracked + untracked, not ignored
  const ls = git(['ls-files', '-co', '--exclude-standard', '-z', '--', 'skills/website', ':!skills/website/bench']);
  if (ls.status !== 0) throw new Error('git ls-files failed: ' + ls.stderr);
  const paths = ls.stdout.split('\0').filter((p) => p && existsSync(join(ROOT, p))); // deleted-but-indexed paths would break hash-object
  const h = git(['hash-object', '--stdin-paths'], paths.join('\n') + '\n');
  if (h.status !== 0) throw new Error('git hash-object failed: ' + h.stderr);
  const hs = h.stdout.split('\n').filter(Boolean);
  return { hash: sha256(paths.map((p, i) => `${hs[i]} ${p}`).join('\n')), claudeSha: git(['rev-parse', 'HEAD']).stdout.trim(), dirty: !!git(['status', '--porcelain', '--', 'skills/website', ':!skills/website/bench']).stdout.trim() };
}
const critiqueSha = () => git(['hash-object', 'skills/website/references/critique.md']).stdout.trim();

function parseArgs(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) { a._.push(argv[i]); continue; }
    const v = argv[i + 1]; a[argv[i].slice(2)] = v !== undefined && !v.startsWith('--') ? (i++, v) : true;
  }
  return a;
}

// ---------- jobs ----------
function cmdJobs(a, B) {
  const jobs = [], skipped = [], runName = a.run || a.calib;
  if (!nameOk(runName)) die('jobs: --run <name> or --calib <name> required (letters, digits, . _ -)', 2);
  let base;
  if (a.run) {
    base = join(B, 'runs', a.run); const sel = parseSel(a.briefs);
    const unk = sel ? [...sel].filter((i) => !briefsFile().briefs.some((x) => x.id === i)) : []; if (unk.length) die(`jobs: unknown brief id(s): ${unk.join(', ')}`, 2); if (sel && !sel.size) die('jobs: --briefs selects no brief', 2);
    for (const b of briefsFile().briefs.filter((x) => !sel || sel.has(x.id))) { const inputs = tilePaths(join(base, b.id)); if (!inputs) { skipped.push(b.id); continue; } jobs.push({ id: b.id, kind: 'abs', inputs, out: join(base, `${b.id}.critic.json`), context: `${b.vertical} ${b.archetypes.join('+')} site (${b.locales.join('+')}); section: ${b.section}`, brief: b.text }); }
    mkdirSync(base, { recursive: true });
    if (!existsSync(join(base, 'skill.json'))) writeJson(join(base, 'skill.json'), skillInfo()); // pinned at generation time; score reads it
  } else {
    base = join(B, 'calib', a.calib); const man = corpusFile(a), sp = a.split || 'all', byId = Object.fromEntries(man.pages.map((p) => [p.id, p]));
    if (!['all', 'dev', 'holdout'].includes(sp)) die('jobs: --split must be dev|holdout|all', 2);
    const xs = crossSplitPairs(man); if (xs.length) die(`jobs: pair(s) ${xs.join(', ')} have their two pages in different splits; a pair must sit in one split; add pairs before split`, 2);
    const ok = (id) => sp === 'all' || byId[id]?.split === sp, tiles = (id) => tilePaths(join(B, 'corpus', id), byId[id]?.sha);
    for (const p of man.pages.filter((p) => ok(p.id))) { const inputs = tiles(p.id); if (!inputs) { skipped.push(p.id); continue; } jobs.push({ id: p.id, kind: 'abs', inputs, out: join(base, `${p.id}.critic.json`), context: p.what }); }
    for (const id of man.variance.filter(ok)) { const inputs = tiles(id); if (!inputs) { skipped.push(id); continue; } jobs.push({ id: `${id}-v2`, kind: 'abs', inputs, out: join(base, `${id}.critic.b.json`), context: byId[id].what }); }
    for (const p of man.pairs.filter((p) => ok(p.a))) { const ta = tiles(p.a), tb = tiles(p.b); if (!ta || !tb) { skipped.push(p.id); continue; } for (const order of ['AB', 'BA']) { const [first, second, firstWhat, secondWhat] = order === 'AB' ? [ta, tb, byId[p.a].what, byId[p.b].what] : [tb, ta, byId[p.b].what, byId[p.a].what]; jobs.push({ id: `${p.id}-${order}`, kind: 'pair', pair: p.id, order, first, second, firstWhat, secondWhat, inputs: [...first, ...second], out: join(base, `${p.id}-${order}.json`) }); } }
  }
  const pending = jobs.filter((j) => !existsSync(j.out));
  mkdirSync(base, { recursive: true }); writeJson(join(base, 'jobs.json'), pending);
  console.log(`jobs: ${pending.length} pending of ${jobs.length} (${join(base, 'jobs.json')})`);
  if (skipped.length) console.error(`jobs: warning: skipped ${[...new Set(skipped)].join(', ')}: no captured tiles for a view (run capture first)`);
  for (const j of pending) console.log(`  ${j.kind}${j.order ? ' ' + j.order : ''} ${j.id} -> ${j.out}`);
}

// ---------- score / compare ----------
const pct = (x) => (x === null || x === undefined ? 'n/a' : (x * 100).toFixed(0) + '%');
function printCompare(res, prev, cur) {
  if (!res.ok) { console.log(`compare: refused, ${prev.run} vs ${cur.run} differ in: ${res.mismatch.join(', ')} (judge, generator or briefs changed: not comparable)`); return; }
  console.log(`compare ${prev.run} -> ${cur.run} (${res.n} common pages)`);
  for (const r of res.rows) console.log(`  ${r.set === 'holdout' ? 'hold-out ' : 'dev      '}${r.metric.padEnd(5)} n=${r.n} delta ${r.delta >= 0 ? '+' : ''}${r.delta} floor ${r.floor ?? 'n/a'} -> ${r.call}`);
  for (const w of res.warnings) console.log('  warning: ' + w);
}
function cmdScore(a, B) {
  for (const k of ['run', 'critic', 'effort', 'generator']) if (!a[k] || a[k] === true) die(`score: --${k} required`, 2);
  const base = join(B, 'runs', a.run), sel = parseSel(a.briefs), briefs = briefsFile(), skill = tryJson(join(base, 'skill.json'), null);
  if (!skill) die(`score: ${join(base, 'skill.json')} missing; run \`jobs --run ${a.run}\` right after generation`, 2);
  const unk = sel ? [...sel].filter((i) => !briefs.briefs.some((x) => x.id === i)) : []; if (unk.length) die(`score: unknown brief id(s): ${unk.join(', ')}`, 2);
  const picked = briefs.briefs.filter((x) => !sel || sel.has(x.id)); if (!picked.length) die('score: --briefs matched no briefs', 2);
  const pages = {}, bad = [], contracts = new Set();
  for (const b of picked) {
    const f = join(base, `${b.id}.critic.json`);
    if (!existsSync(f)) { bad.push(`${b.id}.critic.json: missing`); continue; }
    try {
      const { c, errs } = loadCritic(f, 1);
      if (errs.length) { bad.push(...errs); continue; }
      contracts.add(c.contract ?? 1);
      pages[b.id] = { scores: c.scores, signature: c.signature.score, verdict: verdict(c), tells: c.findings.map((x) => x.tell), jsc: c.findings.filter((x) => /^[JSC]\d{2}$/.test(x.tell)).length };
    } catch (e) { bad.push(e.message); }
  }
  if (contracts.size > 1) bad.push(`outputs mix contract versions ${[...contracts].join(', ')}`);
  if (bad.length) { console.error(`score: ${bad.length} invalid or missing critic file(s):\n  ` + bad.join('\n  ')); process.exit(1); }
  const ids = Object.keys(pages), all = ids.map((id) => pages[id]), cal = tryJson(join(here, 'CALIBRATION.json'), null);
  const key = { critic: a.critic, effort: a.effort, contract: [...contracts][0] ?? 1, critiqueSha: critiqueSha(), briefs: briefs.version, generator: a.generator, verdictVersion: VERDICT_VERSION };
  const rec = { at: new Date().toISOString(), run: a.run, key, skill, calibration: cal?.id ?? null, calibrated: !!cal && cal.status === 'calibrated' && ['critic', 'effort', 'contract', 'critiqueSha', 'verdictVersion'].every((k) => cal.key?.[k] === key[k]),
    pages, summary: { n: ids.length, slopFree: r3(mean(all.map(METRICS.slop))), zeroJsc: r3(mean(all.map(METRICS.jsc0))), meanJudged: r3(mean(all.map(pageScore))), mean: Object.fromEntries(KEYS.map((k) => [k, r3(mean(all.map((p) => p.scores[k])))])) } };
  const rf = a.records && a.records !== true ? resolve(a.records) : join(here, 'records.jsonl');
  const prevAll = existsSync(rf) ? readFileSync(rf, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  if (prevAll.some((r) => r.run === a.run)) die(`score: run "${a.run}" is already in ${rf}; a re-score is not a repeat run, so it must not feed the noise floor. Use a new run name.`);
  mkdirSync(dirname(rf), { recursive: true }); appendFileSync(rf, JSON.stringify(rec) + '\n');
  console.log(`score: recorded ${a.run} (${ids.length} pages) slop-free ${pct(rec.summary.slopFree)}, zero J/S/C findings ${pct(rec.summary.zeroJsc)}, mean judged ${rec.summary.meanJudged}${rec.calibrated ? '' : ' [judge not calibrated]'}`);
  const prev = prevAll[prevAll.length - 1];
  if (prev) printCompare(compare(prev, rec, [...prevAll, rec]), prev, rec); // informational: the record is already written, so a key mismatch does not fail score
}
function cmdCompare(a) {
  const rf = a.records && a.records !== true ? resolve(a.records) : join(here, 'records.jsonl');
  const recs = existsSync(rf) ? readFileSync(rf, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  const cur = a.cur ? recs.filter((r) => r.run === a.cur).pop() : recs[recs.length - 1];
  const prev = a.prev ? recs.filter((r) => r.run === a.prev).pop() : cur && recs[recs.indexOf(cur) - 1];
  if (!cur || !prev) die(`compare: need two records in ${rf} (or check --prev/--cur run names)`, 2);
  const res = compare(prev, cur, recs); printCompare(res, prev, cur); process.exit(res.ok ? 0 : 1);
}

// ---------- calibration ----------
const klass = (s) => (s >= 8 ? 'excellent' : s >= 6 ? 'acceptable' : 'weak');
function cmdCalibScore(a, B) {
  for (const k of ['calib', 'critic', 'effort']) if (!a[k] || a[k] === true) die(`calib-score: --${k} required`, 2);
  const full = corpusFile(a), labels = tryJson(labelsFile(a), null), base = join(B, 'calib', a.calib), bad = [], sp = a.split || 'all';
  if (!['all', 'dev', 'holdout'].includes(sp)) die('calib-score: --split must be dev|holdout|all', 2);
  if (a.out === true) die('calib-score: --out needs a directory', 2);
  if (typeof a.corpus === 'string' && typeof a.out !== 'string') die('calib-score: --corpus needs --out so fixtures never overwrite bench/CALIBRATION.json', 2);
  const calFile = typeof a.out === 'string' ? join(resolve(a.out), 'CALIBRATION.json') : join(here, 'CALIBRATION.json'), touched = sp !== 'dev', ledgerF = join(B, 'holdout-touches.json');
  // the hold-out is only touched when its pages are scored. hoKey (hold-out ids + tile shas) is the only identity: the BENCH_DIR ledger survives a changed --out, and CALIBRATION.json counts only when it carries the same holdoutKey
  if (!full.pages.length) die('calib-score: corpus.json has no pages', 2);
  if (full.pages.some((p) => !p.split)) die('calib-score: corpus has no split yet; run `split --seed N` first', 2);
  const hoPages = full.pages.filter((p) => p.split === 'holdout'), hoKey = sha256(JSON.stringify(hoPages.sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)).map((p) => [p.id, p.sha?.desktop ?? [], p.sha?.mobile ?? []])));
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o), HEX = /^[0-9a-f]{64}$/, cnt = (v) => { const x = typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v; return Number.isInteger(x) && x >= 0 ? x : null; };
  // migration hints never lower a spent count: older keys cannot be told apart, so they are summed (conservative), and every source that already counts this hold-out is included
  const setKey = (n, changed = 'drop only the entries whose key is not 64-hex') => `; to keep the spent rounds, set "${hoKey}": ${Math.min(n, 2)} in ${ledgerF} (keep other 64-hex entries, as integers; drop the rest); if the hold-out changed since those rounds, ${changed}`, KEEP = '; fix it by hand (deleting resets the hold-out budget unless the hold-out changed)', KNOW = '; fix or delete it knowingly';
  let prev = null; if (existsSync(calFile)) { try { prev = readJson(calFile); } catch { prev = undefined; } if (!isObj(prev)) die(`calib-score: ${calFile} is unreadable (not a JSON object); fix or delete it knowingly`, 2); }
  const prevOk = !prev || (prev.holdoutTouches === undefined || (Number.isInteger(prev.holdoutTouches) && prev.holdoutTouches >= 0 && typeof prev.holdoutKey === 'string' && HEX.test(prev.holdoutKey))), prevSame = prev && prevOk && prev.holdoutKey === hoKey ? prev.holdoutTouches ?? 0 : 0, prevCount = prev && !prevOk ? cnt(prev.holdoutTouches) ?? 0 : prevSame;
  let ledger = {}; if (existsSync(ledgerF)) { try { ledger = readJson(ledgerF); } catch { ledger = null; } if (!isObj(ledger) || Object.entries(ledger).some(([k, v]) => !HEX.test(k) || !Number.isInteger(v) || v < 0)) { const es = isObj(ledger) ? Object.entries(ledger) : null, ok = es && hoPages.length && es.every(([, v]) => cnt(v) !== null), n = ok ? Math.max(es.filter(([k]) => !HEX.test(k)).reduce((s, [, v]) => s + cnt(v), 0), cnt(ledger[hoKey]) ?? 0, prevCount) : 0; die(`calib-score: ${ledgerF} is unreadable (keys must be hold-out content hashes, values non-negative integers; an older version-keyed ledger is not trusted)${ok && n > 0 ? setKey(n) : !es || !es.some(([, v]) => cnt(v) !== 0) ? KNOW : KEEP}`, 2); } }
  if (!prevOk) { const pt = cnt(prev.holdoutTouches), cur = ledger[hoKey] ?? 0; die(`calib-score: ${calFile} has an unreadable holdoutTouches/holdoutKey (an older format counts rounds without a content key)${pt === 0 ? KNOW : !hoPages.length || !pt ? KEEP : pt <= cur ? `; the ledger already counts ${cur} round(s) for this hold-out, so move this file aside` : setKey(pt, 'leave the ledger as is') + '; either way, then move this file aside'}`, 2); }
  const touches = Math.max(ledger[hoKey] ?? 0, prevSame);
  if (touched && touches >= 2) die('calib-score: hold-out used 2 rounds; ship as uncalibrated per plan F7', 2);
  const inSp = (id) => sp === 'all' || full.pages.find((p) => p.id === id)?.split === sp; // pairs follow page a, as in jobs
  const man = { ...full, pages: full.pages.filter((p) => inSp(p.id)), pairs: full.pairs.filter((p) => inSp(p.a)), repeats: full.repeats.filter(inSp), variance: full.variance.filter(inSp) };
  const xs = crossSplitPairs(full); if (xs.length) die(`calib-score: pair(s) ${xs.join(', ')} have their two pages in different splits; a pair must sit in one split; add pairs before split`, 2);
  if (!man.pages.length) die(`calib-score: no pages in split ${sp}`, 2);
  if (!labels) die(`calib-score: no labels at ${labelsFile(a)}`, 2);
  const lerr = validateLabels(labels, full); if (lerr.length) die('calib-score: labels invalid:\n  ' + lerr.join('\n  '), 2);
  const unl = man.pages.filter((p) => !labels.pages[p.id]).map((p) => p.id); if (unl.length) die(`calib-score: unlabelled pages: ${unl.join(', ')}`, 2);
  const unr = full.repeats.filter((id) => !labels.repeats?.[id]); if (unr.length) die(`calib-score: unlabelled repeats: ${unr.join(', ')}`, 2);
  const unp = man.pairs.filter((p) => !labels.pairs?.[p.id]).map((p) => p.id); if (unp.length) die(`calib-score: unlabelled pairs: ${unp.join(', ')}`, 2);
  for (const id of tileMismatches(man, B)) bad.push(`${id}: tiles missing, changed since corpus.json was written, or never captured`);
  if (bad.length) die('calib-score: refusing, images do not match corpus.json:\n  ' + bad.join('\n  '), 2);
  const load = (f) => { try { const { c, errs } = loadCritic(f, 1); if (errs.length) { bad.push(...errs); return null; } return c; } catch (e) { bad.push(e.message); return null; } };
  const rows = [], contracts = new Set(), byPage = {};
  for (const p of man.pages) { const f = join(base, `${p.id}.critic.json`); if (!existsSync(f)) { bad.push(`${p.id}.critic.json: missing`); continue; } const c = load(f); if (!c) continue; contracts.add(c.contract ?? 1); byPage[p.id] = c; rows.push({ id: p.id, split: p.split, owner: labels.pages[p.id].label, critic: verdict(c) }); }
  const pw = [], pwOut = [], warnings = [], win1 = ['first', 'second', 'tie'];
  // outside --split: unscored, but a valid AB+BA still counts toward the all-pairs flip rate (it needs no owner label); invalid files are skipped with a warning
  for (const p of full.pairs.filter((p) => !inSp(p.a))) {
    const o = {};
    for (const order of ['AB', 'BA']) { const f = join(base, `${p.id}-${order}.json`); if (!existsSync(f)) continue; try { const j = readJson(f); if (j.pair === p.id && j.order === order && win1.includes(j.winner)) o[order] = j.winner; else warnings.push(`${p.id}-${order}.json: invalid pair/order/winner, skipped from the flip rate`); } catch (e) { warnings.push(`${p.id}-${order}.json: unreadable (${e.message}), skipped from the flip rate`); } }
    if (o.AB && o.BA) pwOut.push({ split: full.pages.find((x) => x.id === p.a)?.split, ab: o.AB, ba: o.BA });
  }
  for (const p of man.pairs) {
    const o = {};
    for (const order of ['AB', 'BA']) { const f = join(base, `${p.id}-${order}.json`); if (!existsSync(f)) { bad.push(`${p.id}-${order}.json: missing`); continue; } try { const j = readJson(f); if (j.pair !== p.id || j.order !== order) bad.push(`${p.id}-${order}.json: pair/order must be "${p.id}"/"${order}" (got ${JSON.stringify(j.pair)}/${JSON.stringify(j.order)})`); else if (!win1.includes(j.winner)) bad.push(`${p.id}-${order}.json: winner must be first|second|tie`); else o[order] = j.winner; } catch (e) { bad.push(`${p.id}-${order}.json: unreadable (${e.message})`); } }
    const L = labels.pairs[p.id];
    if (o.AB && o.BA) pw.push({ split: full.pages.find((x) => x.id === p.a)?.split, owner: L.pick === 'tie' ? 'tie' : L.pick === p.a ? 'a' : 'b', ab: o.AB, ba: o.BA });
  }
  const varRows = [];
  for (const id of man.variance) { const f = join(base, `${id}.critic.b.json`); if (!existsSync(f)) { bad.push(`${id}.critic.b.json: missing`); continue; } const c2 = load(f); if (c2 && byPage[id]) varRows.push([byPage[id], c2]); }
  if (contracts.size > 1) bad.push(`outputs mix contract versions ${[...contracts].join(', ')}`);
  if (bad.length) die(`calib-score: ${bad.length} problem(s):\n  ` + bad.join('\n  '));
  const sub = (s) => agreement(rows.filter((r) => !s || r.split === s));
  const absolute = { all: sub(), dev: sub('dev'), holdout: sub('holdout') };
  const perKey = Object.fromEntries(KEYS.map((k) => { const ok = rows.filter((r) => klass(byPage[r.id].scores[k]) === r.owner).length; return [k, { n: rows.length, agree: rows.length ? r3(ok / rows.length) : 0, ci: wilson(ok, rows.length), note: 'directional' }]; }));
  const pairwise = pairSummary(pw), pairHo = pairSummary(pw.filter((x) => x.split === 'holdout')); // the verdict gates on hold-out pages and pairs only, whatever --split scores
  const reps = full.repeats.filter((id) => labels.repeats[id] && labels.pages[id]), selfN = reps.filter((id) => labels.repeats[id].label === labels.pages[id].label).length; // owner self-consistency always uses ALL repeats (dev + hold-out)
  const selfConsistency = { n: reps.length, agree: reps.length ? r3(selfN / reps.length) : null };
  const variance = { pages: varRows.length, meanAbsDiff: Object.fromEntries(KEYS.map((k) => [k, varRows.length ? r3(mean(varRows.map(([x, y]) => Math.abs(x.scores[k] - y.scores[k])))) : 0])), verdictChangeRate: varRows.length ? r3(varRows.filter(([x, y]) => verdict(x) !== verdict(y)).length / varRows.length) : 0 };
  const allPw = [...pw, ...pwOut], flipAll = pairSummary(allPw).flipRate, flipRateAll = { n: allPw.length, nDev: allPw.filter((x) => x.split === 'dev').length, nHoldout: allPw.filter((x) => x.split === 'holdout').length, rate: flipAll };
  const short = allPw.length < full.pairs.length;
  if (short && touched) die(`calib-score: flip rate needs every pair; ${allPw.length} of ${full.pairs.length} scored. Score all pairs into --calib ${a.calib} first (no round spent)${warnings.length ? '\n  ' + warnings.join('\n  ') : ''}`, 2);
  if (short) warnings.push(`flip rate covers ${allPw.length} of ${full.pairs.length} pairs; score the other split's pairs into the same --calib dir`);
  const threshold = { holdoutExact: 0.7, holdoutMin: 0.5, beatMajority: true, minHoldoutPairs: 5, minSelfN: 6, pairAgree: 0.8, flipMax: 0.25 };
  const { status, failed } = touched ? judgeCalibration(absolute.holdout, rows.filter((r) => r.split === 'holdout').map((r) => r.owner), pairHo, selfConsistency, threshold, flipAll) : { status: 'uncalibrated', failed: ['hold-out not scored (--split dev)'] };
  const ts = new Date().toISOString().replace(/\D/g, '').slice(0, 14), seen = new Set([prev?.id, ...(prev?.history ?? [])]);
  let id = `cal-${ts.slice(0, 8)}-${ts.slice(8)}`; for (let n = 2; seen.has(id); n++) id = `cal-${ts.slice(0, 8)}-${ts.slice(8)}-${n}`; // an id already in the history gets -2, -3
  const out = { id, history: [...seen].filter(Boolean), key: { critic: a.critic, effort: a.effort, contract: [...contracts][0] ?? 1, critiqueSha: critiqueSha(), verdictVersion: VERDICT_VERSION }, corpus: man.version, split: sp, round: touched ? touches + 1 : touches, holdoutTouches: touches + (touched ? 1 : 0), holdoutKey: hoKey, threshold, absolute, perKey, pairwise, holdoutPairwise: pairHo, flipRateAll, variance, selfConsistency, status, failed, warnings };
  const dest = touched ? calFile : join(B, 'calibration-dev.json'); // a dev-only run is exploratory: it never overwrites CALIBRATION.json or spends a round
  if (touched) writeJson(ledgerF, { ...ledger, [hoKey]: touches + 1 }); // ledger first: a crash between the writes must never lose a spent round
  writeJson(dest, out);
  const L = (n, s) => `${n} n=${s.n} exact ${pct(s.exact)} [${s.ci.join(', ')}] within-one ${pct(s.adjacent)} inversions ${s.inversions}`;
  console.log(`calib-score ${out.id} round ${out.round} split ${sp} -> ${dest}\n  ${L('scored ', absolute[sp])}${sp === 'all' ? `\n  ${L('dev    ', absolute.dev)}\n  ${L('holdout', absolute.holdout)}` : ''}\n  pairs (${sp}): ${pairwise.consistent}/${pairwise.pairs} consistent, flip rate ${pct(pairwise.flipRate)}, agree ${pct(pairwise.agree)}${touched ? `\n  hold-out pairs: n=${pairHo.pairs}, ${pairHo.consistent} consistent, hold-out pairwise agreement ${pct(pairHo.agree)} [${pairHo.ci.join(', ')}]\n  flip rate, all pairs (dev + hold-out): ${pct(flipRateAll.rate)} (n=${flipRateAll.n})` : ''}\n  owner self-consistency ${pct(selfConsistency.agree)} (n=${selfConsistency.n}); critic verdict change on re-run ${pct(variance.verdictChangeRate)}\n  status: ${status}${failed.length ? ' (' + failed.join('; ') + ')' : ''}`);
  for (const w of warnings) console.log('WARNING: ' + w);
}
export function judgeCalibration(ho, hoOwner, pw, self, t, flipAll = pw.flipRate) { // hold-out only: dev disagreement guides revisions, it never gates
  const counts = LABELS.map((l) => hoOwner.filter((x) => x === l).length), majority = hoOwner.length ? Math.max(...counts) / hoOwner.length : 1, exactK = LABELS.reduce((s, l) => s + ho.confusion[l][l], 0), failed = [];
  // compare counts, not the rounded rates
  if (!(exactK > Math.max(...counts))) failed.push(`hold-out exact ${pct(ho.exact)} does not beat the majority-class rate ${pct(majority)}`);
  if (ho.exact < t.holdoutMin) failed.push(`hold-out exact ${pct(ho.exact)} < ${pct(t.holdoutMin)}`);
  const need = self.n >= t.minSelfN ? Math.min(t.holdoutExact, self.agree ?? t.holdoutExact) : t.holdoutExact; // a thin self-consistency sample never lowers the bar
  if (ho.exact < need) failed.push(self.n >= t.minSelfN ? `hold-out exact ${pct(ho.exact)} < ${pct(need)} (min of ${pct(t.holdoutExact)} and owner self-consistency)` : `hold-out exact ${pct(ho.exact)} < ${pct(need)}`);
  if (ho.inversions) failed.push(`${ho.inversions} excellent<->weak inversion(s) on hold-out`);
  if (pw.consistent < t.minHoldoutPairs) failed.push(`only ${pw.consistent} consistent hold-out pairs (of ${pw.pairs}); need >=${t.minHoldoutPairs}`);
  else if (pw.agree < t.pairAgree) failed.push(`hold-out pairwise agreement ${pct(pw.agree)} < ${pct(t.pairAgree)}`);
  if (flipAll > t.flipMax) failed.push(`flip rate (all pairs) ${pct(flipAll)} > ${pct(t.flipMax)}`);
  return { status: failed.length ? 'uncalibrated' : 'calibrated', failed };
}

// ---------- split ----------
function cmdSplit(a) {
  const p = corpusPath(a), man = corpusFile(a), seed = Number(a.seed);
  if (!Number.isInteger(seed)) die('split: --seed <integer> required', 2);
  if (!man.pages.length) die('split: corpus.json has no pages');
  if (man.pages.some((x) => x.split) || man.seed != null) die('split: a split already exists; it is fixed before labelling and never redrawn');
  let s; try { s = split(man.pages, seed, man.pairs ?? []); } catch (e) { die(e.message); } man.seed = seed; for (const x of man.pages) x.split = s[x.id];
  if (s.fallback) console.error('split: per-source stratification not achievable with these pairs; used an exact fill over all groups');
  writeJson(p, man); console.log(`split: seed ${seed}, ${man.pages.filter((x) => x.split === 'holdout').length} hold-out of ${man.pages.length}`);
}

// ---------- capture ----------
const VIEWS = { desktop: { vp: { width: 1440, height: 900 }, dpr: 1, mob: false }, mobile: { vp: { width: 390, height: 844 }, dpr: 2, mob: true } };
const PIXEL_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36';
async function openBrowser() {
  const { ensureTools } = await import(pathToFileURL(join(here, '..', 'scripts', 'setup.mjs')).href);
  const { dir } = await ensureTools(), { chromium } = createRequire(join(dir, 'x.js'))('playwright');
  return chromium.launch();
}
// Per view: k = min(4, max(1, ceil(total/h))) tiles, every one a FULL viewport-size clip (never trimmed), spread evenly down the page;
// the last tile may overlap the previous. A page shorter than one screen gets a plain viewport screenshot. Returns PNG buffers.
async function shoot(browser, view, url) {
  const v = VIEWS[view], h = v.vp.height;
  const ctx = await browser.newContext({ viewport: v.vp, deviceScaleFactor: v.dpr, isMobile: v.mob, hasTouch: v.mob, ...(v.mob ? { userAgent: PIXEL_UA } : {}) });
  try {
    const page = await ctx.newPage(); page.setDefaultTimeout(30000);
    await page.goto(url, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(async (h) => { for (let y = 0; y < document.documentElement.scrollHeight && y < h * 40; y += h) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); }, h); // trigger lazy loads
    await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') e.style.setProperty(p === 'fixed' ? 'visibility' : 'position', p === 'fixed' ? 'hidden' : 'static', 'important'); } }); // same as motion-qa's full-page shot
    await page.waitForTimeout(1000);
    const total = await page.evaluate(() => document.documentElement.scrollHeight), k = Math.min(4, Math.max(1, Math.ceil(total / h))), bufs = [];
    for (let i = 0; i < k; i++) {
      const y = k === 1 ? 0 : Math.max(0, Math.round(i * (total - h) / (k - 1)));
      bufs.push(k === 1 ? await page.screenshot() : await page.screenshot({ fullPage: true, clip: { x: 0, y, width: v.vp.width, height: h } }));
    }
    const w = v.vp.width * v.dpr, ht = h * v.dpr;
    bufs.forEach((b, i) => { if (b.readUInt32BE(16) !== w || b.readUInt32BE(20) !== ht) throw new Error(`${view} tile ${i + 1} is ${b.readUInt32BE(16)}x${b.readUInt32BE(20)}, expected ${w}x${ht}`); });
    return bufs;
  } finally { await ctx.close(); }
}
// All-or-nothing per page: tiles are written (and old ones removed) only after both views were captured. Returns {view: [sha256 per tile]}.
async function capturePage(browser, urls, outDir) {
  const got = {};
  for (const view of Object.keys(VIEWS)) {
    if (!urls?.[view]) throw new Error(`no ${view} url`);
    got[view] = await shoot(browser, view, urls[view]);
    if (!got[view].length) throw new Error(`${view}: no tiles`);
  }
  mkdirSync(outDir, { recursive: true });
  const sha = {};
  for (const [view, bufs] of Object.entries(got)) {
    for (let k = 1; k <= 4; k++) { const f = join(outDir, `${view}-${k}.png`); if (existsSync(f)) unlinkSync(f); }
    bufs.forEach((b, i) => writeFileSync(join(outDir, `${view}-${i + 1}.png`), b));
    sha[view] = bufs.map(sha256);
  }
  return sha;
}
async function cmdCapture(a, B) {
  // Validate every argument and build the work list BEFORE launching a browser.
  const work = [], fails = []; let man, outDesc, total = 0;
  if (a.url && !a.only) die('capture: --url needs --only <corpus id> (it would overwrite every page\'s url)', 2);
  if (a.url === true) die('capture: --url needs a value', 2);
  if (a.run) {
    if (!nameOk(a.run)) die('capture: bad --run name', 2);
    const base = join(B, 'runs', a.run), sel = parseSel(a.briefs);
    if (!existsSync(base)) die(`capture: ${base} does not exist (generate first)`, 2);
    const ids = readdirSync(base).filter((d) => existsSync(join(base, d, 'desktop.html')) && existsSync(join(base, d, 'mobile.html')) && (!sel || sel.has(d)));
    if (!ids.length) die(`capture: no <id>/desktop.html + mobile.html under ${base}`, 2);
    for (const id of ids) work.push({ id, urls: Object.fromEntries(Object.keys(VIEWS).map((v) => [v, pathToFileURL(join(base, id, `${v}.html`)).href])), outDir: join(base, id) });
    outDesc = base; total = ids.length;
  } else if (a.corpus) {
    man = corpusFile(a); const labels = tryJson(labelsFile(a), { pages: {}, repeats: {}, pairs: {} });
    const todo = man.pages.filter((x) => !a.only || x.id === a.only);
    if (a.only && !todo.length) die(`capture: no corpus page ${a.only}`, 2);
    if (a.url && todo.some((x) => x.local)) die(`capture: ${a.only} has a local source; --url would be ignored`, 2);
    const pairIds = man.pairs.filter((p) => labels.pairs?.[p.id]).flatMap((p) => [p.a, p.b]); // a labelled pair froze both of its pages
    const locked = todo.filter((x) => labels.pages?.[x.id] || labels.repeats?.[x.id] || pairIds.includes(x.id)).map((x) => x.id);
    if (locked.length) die(`capture: refusing to re-capture labelled page(s): ${locked.join(', ')} (labels would no longer match what the operator saw)`, 2);
    for (const pg of todo) {
      const urls = pg.local ? Object.fromEntries(Object.keys(VIEWS).map((v) => [v, pathToFileURL(join(B, 'runs', pg.local.run, pg.local.id, `${v}.html`)).href])) : a.url ? { desktop: a.url, mobile: a.url } : pg.urls;
      if (!urls) { fails.push(`${pg.id}: no urls or local source`); continue; }
      work.push({ id: pg.id, urls, outDir: join(B, 'corpus', pg.id), pg, newUrls: a.url ? urls : null });
    }
    outDesc = join(B, 'corpus'); total = todo.length;
  } else die('capture: --run <name> or --corpus [--only id --url u]', 2);
  let okN = 0;
  const browser = await openBrowser();
  try {
    for (const w of work) {
      try {
        const sha = await capturePage(browser, w.urls, w.outDir); okN++;
        if (w.pg) { w.pg.sha = sha; w.pg.capturedAt = new Date().toISOString(); if (w.newUrls) w.pg.urls = w.newUrls; writeJson(corpusPath(a), man); } // a failed page keeps its old sha, capturedAt and urls; written per page so a crash loses nothing
      } catch (e) { fails.push(`${w.id}: ${e.message}${w.pg ? ' (sha left unchanged)' : ''}`); }
    }
  } finally { await browser.close(); }
  console.log(`capture: ${okN} of ${total} page(s) -> ${outDesc}`);
  if (fails.length) die('capture: failures:\n  ' + fails.join('\n  '));
}

// ---------- label server ----------
function cmdLabel(a, B) {
  const man = corpusFile(a), lp = labelsFile(a), blank = () => ({ corpus: man.version, pages: {}, pairs: {}, repeats: {} });
  if (!man.pages.length) die('label: corpus.json has no pages', 2);
  const stale = tileMismatches(man, B); if (stale.length) die(`label: refusing to start, tiles missing or changed since corpus.json was written for: ${stale.join(', ')} (run capture --corpus first)`, 2);
  const blind = { version: man.version, seed: man.seed, pages: man.pages.map((p) => ({ id: p.id, what: p.what })), pairs: man.pairs, repeats: man.repeats }; // no source/split/urls: the owner labels blind
  const ids = new Set(man.pages.map((p) => p.id)), send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
  const srv = createServer((req, res) => {
    const port = srv.address().port, origin = `http://127.0.0.1:${port}`, url = new URL(req.url, origin);
    if (req.headers.host !== `127.0.0.1:${port}`) return send(res, 403, { error: 'bad host' });
    if (req.headers.origin !== undefined && req.headers.origin !== origin) return send(res, 403, { error: 'foreign origin' });
    if (req.method === 'GET') {
      if (url.pathname === '/') return send(res, 200, readFileSync(join(here, 'label.html')), 'text/html; charset=utf-8');
      if (url.pathname === '/corpus.json') return send(res, 200, blind);
      if (url.pathname === '/labels.json') return send(res, 200, tryJson(lp, blank()));
      const m = /^\/img\/([A-Za-z0-9_-]+)\/(desktop|mobile)-([1-4])\.png$/.exec(url.pathname), f = m && ids.has(m[1]) && join(B, 'corpus', m[1], `${m[2]}-${m[3]}.png`);
      if (f && existsSync(f)) return send(res, 200, readFileSync(f), 'image/png');
      return send(res, 404, { error: 'not found' });
    }
    if (req.method === 'POST' && url.pathname === '/labels') {
      if (!/^application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, { error: 'json only' });
      let body = ''; req.setEncoding('utf8');
      req.on('data', (d) => { body += d; if (body.length > 262144) req.destroy(); });
      req.on('end', () => { let o; try { o = JSON.parse(body); } catch { return send(res, 400, { errors: ['bad json'] }); } const errs = validateLabels(o, man); if (errs.length) return send(res, 400, { errors: errs }); try { writeJson(lp, o); } catch (e) { return send(res, 500, { errors: ['write failed: ' + e.message] }); } send(res, 200, { ok: true }); });
      return;
    }
    send(res, 405, { error: 'method' });
  });
  srv.on('error', (e) => die('label: ' + e.message, 2));
  srv.listen(a.port && a.port !== true ? +a.port : 0, '127.0.0.1', () => {
    const u = `http://127.0.0.1:${srv.address().port}/`;
    console.log(`label: ${u}\n  labels -> ${lp}\n  Ctrl+C when done`);
    if (win && !a['no-open']) spawn('cmd', ['/c', 'start', '', u], { stdio: 'ignore', detached: true }).unref();
  });
}

// ---------- main ----------
async function main() {
  const a = parseArgs(process.argv.slice(2)), cmd = a._[0], B = benchDir(), err = benchDirError(B);
  if (err) die(err, 2);
  const run = { capture: cmdCapture, split: cmdSplit, label: cmdLabel, jobs: cmdJobs, score: cmdScore, compare: cmdCompare, 'calib-score': cmdCalibScore }[cmd];
  if (!run) die('usage: node bench.mjs <capture|split|label|jobs|score|compare|calib-score> [flags]; see README.md', 2);
  await run(a, B);
}
if (process.argv[1] && norm(fileURLToPath(import.meta.url)) === norm(process.argv[1])) main().catch((e) => die('bench: ' + (e.stack || e.message), 2));
