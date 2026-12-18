#!/usr/bin/env node
// slop-scan: executable anti-slop floor. Zero deps, Node >=22. Rules live in slop-rules.json.
// Exit: 0 pass, 1 error findings, 2 usage/environment error.
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join, resolve, relative, sep, dirname, isAbsolute, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const die = (m) => { console.error('slop-scan: ' + m); process.exit(2); };
const VALUE_FLAGS = ['--root', '--baseline', '--url', '--changed', '--locale'];

function parseArgs(argv) {
  const o = { json: false, locale: 'en' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json') o.json = true;
    else if (a === '--write-baseline') o.writeBaseline = true;
    else if (VALUE_FLAGS.includes(a)) {
      if (i + 1 >= argv.length) die(`${a} needs a value`);
      o[a.slice(2)] = argv[++i];
    } else die(`unknown argument ${a}`);
  }
  if (o.writeBaseline && !o.baseline) die('--write-baseline needs --baseline <file>');
  return o;
}

// Tiny glob: **/ (zero or more dirs), **, *, ?, {a,b}, [x]. Matched against posix-relative paths.
const globRe = (g) => new RegExp('^' + g
  .replace(/[.+^$()|\\]/g, '\\$&')
  .replace(/\*\*\//g, '\u0000').replace(/\*\*/g, '\u0001')
  .replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]')
  .replace(/\{([^}]*)\}/g, (_, a) => '(?:' + a.split(',').join('|') + ')')
  .replace(/\u0000/g, '(?:.*/)?').replace(/\u0001/g, '.*') + '$');

const SKIP_DIRS = new Set(['node_modules', '.next', '.git', 'public', '.website', '.vercel', 'out', 'dist', 'build', 'coverage']); // build output, never source
const EXT = /\.(?:tsx?|jsx?|mjs|css|scss|html|vue|astro|svelte|liquid|mdx?|json)$/;
function walk(dir, root, out) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    const rel = relative(root, p).split(sep).join('/');
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name) && rel !== 'scripts/website') walk(p, root, out);
    } else if (EXT.test(e.name) && e.name !== 'package-lock.json' && statSync(p).size < 1e6) {
      out.push({ rel, text: readFileSync(p, 'utf8') });
    }
  }
}

const blank = (t, re) => t.replace(re, (m) => m.replace(/[^\n]/g, ' ')); // keeps line numbers
const COMMENTS = /\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?:^|(?<=\s))\/\/[^\n]*/gm;
// Copy rules see only string literals (with a preceding `key:`/`key=`) and JSX text in code files; the rest is blanked.
const CODE = /\.(?:tsx?|jsx?|mjs)$/;
const STR = /(?:\b[\w-]+\s*[:=]\s*)?(?:'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|[>}][^<>{}]+[<{]/g;
const IMPORT_SPEC = /(?:\bfrom|\bimport|\bimport\s*\(|\brequire\s*\()\s*$/;
const copyOnly = (t) => {
  const keep = new Uint8Array(t.length);
  for (const m of t.matchAll(STR)) {
    // an import/require specifier is a module path, not copy
    if (/^['"`]/.test(m[0]) && IMPORT_SPEC.test(t.slice(Math.max(0, m.index - 24), m.index))) continue;
    // JSX-text matches that read as code (a `}` or `>` followed by a declaration) are not copy
    if (/^[>}]/.test(m[0]) && (t[m.index - 1] === '=' || /^\}[ \t]*[;,)\]][^\n<]*\r?\n/.test(m[0]) || /^[>}][ \t]*\r?\n\s*(?:(?:export|import|function|const|let|var)\b|(?:if|for|while|switch)\s*\(|try\s*\{|(?:type|interface)\s+[A-Z])/.test(m[0]))) continue;
    // a value keyed by className/href/src/style etc. is markup plumbing, not copy
    if (/^(?:className|class|srcSet|sizes|style|href|src)\s*[:=]\s*['"`]/.test(m[0]) && !/^(?:href|src)\s*[:=]\s*['"`]https?:\/\//.test(m[0])) continue; // an absolute URL stays visible so C06 sees example.com placeholders
    keep.fill(1, m.index, m.index + m[0].length);
  }
  return t.split('').map((c, i) => (keep[i] || c === '\n' ? c : ' ')).join(''); // split('') walks UTF-16 units, like m.index
};
const COUNT = Symbol('count'); // count-type findings key on rule+file only, so the baseline survives a changed total
const lineOf = (t, i) => t.slice(0, i).split('\n').length;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function loadRules(file = fileURLToPath(new URL('./slop-rules.json', import.meta.url))) {
  let rules;
  try { rules = JSON.parse(readFileSync(file, 'utf8')); }
  catch (e) { die('cannot read slop-rules.json: ' + e.message); }
  for (const r of rules) {
    try {
      const mk = (s, extra = '') => new RegExp(s, (r.flags || '').replace(/[gy]/g, '') + extra);
      r._g = mk(r.pattern, 'g');
      r._p = mk(r.pattern);
      r._files = r.files.map(globRe);
      r._exclude = (r.exclude || []).map(globRe);
      for (const [k, f] of [['onlyIfFile', '_only'], ['unlessFile', '_unless'], ['when', '_when'], ['requiresProject', '_req'], ['designExempt', '_design']]) {
        if (r[k]) r[f] = mk(r[k]);
      }
      if (r.strip) r._strip = mk(r.strip, 'g');
      if (r.of) r._of = mk(r.of, 'g');
    } catch (e) { die(`bad rule ${r.id}: ${e.message}`); }
  }
  return rules;
}

async function urlFiles(base) {
  const get = async (u) => {
    const res = await fetch(u);
    if (!res.ok) throw new Error(`${u} -> HTTP ${res.status}`);
    return res.text();
  };
  try {
    const sm = await get(new URL('/sitemap.xml', base));
    const urls = [...sm.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
    const out = [];
    for (const u of urls) {
      const html = await get(u);
      const text = html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, '\n');
      out.push({ rel: u, text, virtual: true });
    }
    return out;
  } catch (e) { die('--url failed: ' + e.message); }
}

export function findAllows(f, findings) {
  f.allows = [];
  f.text.split('\n').forEach((ln, i) => {
    const m = ln.match(/slop-ok:\s*([SCA]\d{2}(?:\s*,\s*[SCA]\d{2})*)(.*)/);
    if (!m) return;
    const reason = m[2].replace(/(\*\/\s*\}?|-->|\}\s*)+$/, '').trim();
    if (!reason) findings.push({ id: 'A01', severity: 'error', file: f.rel, line: i + 1, message: 'slop-ok needs a reason after the id', match: m[0].slice(0, 50) });
    else f.allows.push({ line: i + 1, ids: m[1].split(/\s*,\s*/), reason });
  });
}

export function scan(files, allFiles, rules, opts, root) {
  const findings = [];
  const refs = {};
  const ref = (name) => (refs[name] ??= existsSync(join(root, name)) ? readFileSync(join(root, name), 'utf8') : '');
  const designFile = existsSync(join(root, 'DESIGN.md')) ? readFileSync(join(root, 'DESIGN.md'), 'utf8') : '';
  const tokens = designFile.split(/^## /m).find((s) => /^Tokens/i.test(s)) || '';
  const distinct = new Map();
  for (const r of rules) r._reqOk = r._req ? allFiles.some((f) => r._req.test(f.text)) : true;

  for (const f of files) {
    findAllows(f, findings);
    for (const r of rules) {
      if (r.locale && r.locale !== opts.locale) continue;
      if (f.virtual ? !r.copy : !r._files.some((g) => g.test(f.rel))) continue;
      if (r._exclude.some((g) => g.test(f.rel)) || !r._reqOk) continue;
      let t = f.text;
      if (!f.virtual) t = blank(t, COMMENTS);
      if (r.copy && !f.virtual && CODE.test(f.rel)) t = copyOnly(t);
      if (r._strip) t = blank(t, r._strip);
      if ((r._only && !r._only.test(t)) || (r._unless && r._unless.test(t))) continue;
      const add = (idx, snippet) => {
        const x = { id: r.id, severity: r.severity, file: f.rel, line: lineOf(t, idx), message: r.message, match: String(snippet).replace(/\s+/g, ' ').slice(0, 60) };
        if (r.kind === 'count') x[COUNT] = true;
        findings.push(x);
      };
      if (r.kind === 'regex') {
        for (const m of t.matchAll(r._g)) {
          if (r.mustAppearIn && new RegExp('(?<![\\w.-])' + esc(m[1] || '') + '(?![\\w.-])').test(ref(r.mustAppearIn))) continue;
          if (r.px && +m[1] * (m[2].toLowerCase() === 'rem' ? 16 : 1) >= r.px.min) continue;
          if (r._design) {
            const w = (m[0].match(r._design) || [])[0];
            if (w && tokens.toLowerCase().includes(w.toLowerCase())) continue;
          }
          add(m.index, m[0]);
          if (r.once) break;
        }
      } else if (r.kind === 'absence') {
        const w = t.match(r._when);
        if (w && !r._p.test(t)) add(w.index, w[0]);
      } else if (r.kind === 'count') {
        const ms = [...t.matchAll(r._g)];
        if (!ms.length) continue;
        if (r.distinct) {
          if (!distinct.has(r)) distinct.set(r, new Map());
          for (const m of ms) {
            const k = (m.slice(1).find(Boolean) || m[0]).toLowerCase();
            if (!distinct.get(r).has(k)) distinct.get(r).set(k, { file: f.rel, line: lineOf(t, m.index) });
          }
        } else if (r.dominant) {
          const groups = [];
          for (const m of ms) { const gi = m.findIndex((x, i) => i && x); (groups[gi] ??= []).push(m[gi]); }
          for (const g of groups) {
            if (!g || g.length < r.dominant.min) continue;
            const c = {};
            for (const v of g) c[v] = (c[v] || 0) + 1;
            const [v, n] = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
            if (n / g.length > r.dominant.ratio) add(ms[0].index, `${v} on ${n}/${g.length}`);
          }
        } else if (r._of) {
          const den = [...t.matchAll(r._of)].length;
          if (den >= r.min && ms.length / den > r.ratio) add(ms[0].index, `${ms.length}/${den}`);
        } else if (ms.length > (r.max ?? 0)) add(ms[r.max ?? 0].index, `${ms.length} uses`);
      }
    }
  }
  for (const [r, seen] of distinct) {
    if (seen.size > (r.max ?? 1)) {
      const first = [...seen.values()][0];
      findings.push({ id: r.id, severity: r.severity, file: first.file, line: first.line, message: r.message, match: [...seen.keys()].join(', '), [COUNT]: true });
    }
  }
  return findings;
}

export function applyAllows(findings, files, root, rules = []) {
  // rules that name their allowed slop-ok reasons: an allow whose reason holds none of those words does not suppress
  const reasonsOf = new Map(rules.filter((r) => r.reasons).map((r) => [r.id, r.reasons]));
  const reasonOk = (id, reason) => !reasonsOf.has(id) || reasonsOf.get(id).some((w) => new RegExp('(?<![\\w-])' + w + '(?![\\w-])', 'i').test(reason));
  let fileAllows = [];
  const ap = join(root, '.website', 'slop-allow.json');
  if (existsSync(ap)) {
    try { fileAllows = JSON.parse(readFileSync(ap, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { die('bad .website/slop-allow.json: ' + e.message); }
    fileAllows.forEach((a, i) => {
      if (!a.id || !a.path || !a.reason) findings.push({ id: 'A01', severity: 'error', file: '.website/slop-allow.json', line: i + 1, message: 'file allow needs id, path and reason', match: JSON.stringify(a).slice(0, 50) });
    });
    fileAllows = fileAllows.filter((a) => a.id && a.path && a.reason).map((a) => ({ id: a.id, re: globRe(a.path) }));
  }
  const byFile = new Map(files.map((f) => [f.rel, f]));
  return findings.filter((x) => {
    if (x.id === 'A01') return true;
    if (fileAllows.some((a) => a.id === x.id && a.re.test(x.file))) return false;
    const f = byFile.get(x.file);
    return !(f && f.allows.some((a) => a.ids.includes(x.id) && reasonOk(x.id, a.reason) && (a.line === x.line || a.line === x.line - 1)));
  });
}

export { walk };

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const root = resolve(opts.root || process.cwd());
  if (!existsSync(root) || !statSync(root).isDirectory()) die(`root not found: ${root}`);
  const rules = loadRules();
  let all = [];
  if (opts.url) all.push(...(await urlFiles(opts.url)));
  if (!opts.url || opts.root) walk(root, root, all);
  let files = all;
  if (opts.changed) {
    const norm = (s) => {
      let p = s.trim().replace(/\\/g, '/');
      if (isAbsolute(p)) p = relative(root, p).split(sep).join('/');
      return posix.normalize(p).replace(/^(?:\.\/)+/, '');
    };
    const want = opts.changed.split(',').filter((s) => s.trim()).map(norm);
    const known = new Set(all.map((f) => f.rel));
    const miss = want.filter((p) => !known.has(p) && !existsSync(resolve(root, p)));
    if (miss.length) die('--changed path(s) match no file: ' + miss.join(', '));
    const set = new Set(want);
    files = all.filter((f) => set.has(f.rel));
  }
  let findings = applyAllows(scan(files, all, rules, opts, root), files, root, rules);
  for (const x of findings) x.key = `${x.id}|${x.file}|${x[COUNT] ? '' : x.match}`;

  if (opts.writeBaseline) {
    const p = resolve(root, opts.baseline);
    const next = [...new Set(findings.map((x) => x.key))].sort();
    if (existsSync(p)) { // an existing baseline may only shrink
      let old; try { old = new Set(JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, ''))); } catch (e) { die('bad baseline: ' + e.message); }
      const grown = next.filter((k) => !old.has(k));
      if (grown.length) die(`refusing to grow the baseline by ${grown.length} key(s), e.g. ${grown[0]}`);
    }
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, JSON.stringify(next, null, 2) + '\n');
    console.log(`slop-scan: wrote ${findings.length} finding(s) to ${p}`);
    return 0;
  }
  let baselined = 0;
  const defBase = join(root, '.website', 'slop-baseline.json'); // picked up on its own; a missing default file is fine
  const baselineArg = opts.baseline ?? (existsSync(defBase) ? defBase : '');
  if (baselineArg) {
    const p = resolve(root, baselineArg);
    if (!existsSync(p)) die(`baseline not found: ${p}`);
    let keys;
    try { keys = new Set(JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, ''))); } catch (e) { die('bad baseline: ' + e.message); }
    const before = findings.length;
    findings = findings.filter((x) => !keys.has(x.key));
    baselined = before - findings.length;
  }
  const errors = findings.filter((x) => x.severity === 'error').length;
  const summary = { errors, warns: findings.length - errors, baselined, files: files.length };
  if (opts.json) console.log(JSON.stringify({ tool: 'slop-scan', findings, summary }, null, 2));
  else {
    for (const x of findings) console.log(`${x.file}:${x.line}  ${x.id} ${x.severity}  ${x.message}`);
    console.log(`slop-scan: ${errors} error(s), ${summary.warns} warning(s), ${baselined} baselined, ${files.length} file(s)`);
  }
  return errors ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().then((c) => { process.exitCode = c; }, (e) => die(e.stack || String(e)));
