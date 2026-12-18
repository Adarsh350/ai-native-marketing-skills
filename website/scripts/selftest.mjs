// selftest: runs every website script against its fixtures and the gate's critic/freeze logic. Usage: node selftest.mjs
// Prints `SELFTEST PASS n/n` (exit 0) or `SELFTEST FAIL` plus each failing case (exit 1). Cleans up servers and temp dirs.
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ensureTools } from './setup.mjs';
import { signaturePreconditions as sigPre } from './signature-check.mjs';
import { start } from './__fixtures__/index-site/serve.mjs';
import { loadRules, scan, applyAllows, walk } from './slop-scan.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fx = join(here, '__fixtures__');
const results = [], cleanups = [];
const node = (args, cwd = here) => new Promise((ok) => {
  const p = spawn(process.execPath, args, { cwd }); let out = '', err = ''; p.stdout.setEncoding('utf8'); p.stderr.setEncoding('utf8');
  p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (err += d));
  p.on('close', (code) => ok({ code, out, err }));
});
const ids = (r, pick) => { try { return pick(JSON.parse(r.out)); } catch { return []; } };
const check = (name, cond, extra = '') => results.push({ name, ok: !!cond, extra: cond ? '' : extra });
const tmp = (p) => { const d = mkdtempSync(join(tmpdir(), p)); cleanups.push(() => rmSync(d, { recursive: true, force: true })); return d; };
const serve = async (opts) => { const { srv, port } = await start(opts); cleanups.push(() => srv.close()); return `http://127.0.0.1:${port}`; };

try {
  await ensureTools();

  // slop-scan
  const bad = await node([join(here, 'slop-scan.mjs'), '--root', join(fx, 'slop-bad'), '--json']);
  check('slop-scan bad -> 1 with error id', bad.code === 1 && ids(bad, (j) => j.findings.filter((f) => f.severity === 'error')).length > 0, `exit ${bad.code}`);
  const good = await node([join(here, 'slop-scan.mjs'), '--root', join(fx, 'slop-good'), '--json']);
  const badIds = new Set(ids(bad, (j) => j.findings.map((f) => `${f.id}:${f.file}`)));
  const badFiles = readdirSync(join(fx, 'slop-bad'), { recursive: true }).map((p) => String(p).replaceAll('\\', '/')).filter((p) => /\.\w+$/.test(p));
  const unfired = badFiles.filter((p) => { const m = p.split('/').pop().match(/^[A-Z]\d{2}/); return m && !badIds.has(`${m[0]}:${p}`); });
  check('slop-scan each bad fixture fires its own rule', unfired.length === 0, `silent: ${unfired.join(', ')}`);
  const stray = readdirSync(join(fx, 'slop-bad'), { recursive: true }).map((p) => String(p).replaceAll('\\', '/')).filter((p) => /\.\w+$/.test(p) && !/^[A-Z]\d{2}/.test(p.split('/').pop()));
  check('slop-scan every bad fixture name starts with a rule id', stray.length === 0, `stray: ${stray.join(', ')}`);
  // every top-level branch of every rule pattern must match at least one bad fixture carrying that rule id (a branch with no fixture is untested)
  {
    const split = (p) => { const out = []; let d = 0, cls = false, cur = ''; for (let i = 0; i < p.length; i++) { const c = p[i]; if (c === '\\') { cur += c + p[++i]; continue; } if (cls) { if (c === ']') cls = false; cur += c; continue; } if (c === '[') cls = true; else if (c === '(') d++; else if (c === ')') d--; else if (c === '|' && d === 0) { out.push(cur); cur = ''; continue; } cur += c; } out.push(cur); return out; };
    const rules = JSON.parse(readFileSync(join(here, 'slop-rules.json'), 'utf8'));
    // each branch runs alone through the real scanner (globs, copyOnly, strip, unlessFile, mustAppearIn, slop-ok) over slop-bad and must fire on a fixture named for its rule
    const root = join(fx, 'slop-bad'), all = []; walk(root, root, all);
    const one = join(tmp('branch-'), 'rules.json');
    const dead = [];
    const covered = new Set(['S05', 'S19', 'S26', 'S27', 'S28', 'S29', 'S30', 'C05', 'C06', 'C08']); // the rules whose branches are fixture-complete; extend as other rules gain fixtures
    for (const [ri, r] of rules.entries()) if (covered.has(r.id)) split(r.pattern).forEach((b, bi) => {
      writeFileSync(one, JSON.stringify([{ ...r, pattern: b }]));
      const rs = loadRules(one);
      const hit = applyAllows(scan(all, all, rs, { locale: 'en' }, root), all, root, rs).some((f) => f.id === r.id && f.file.split('/').pop().startsWith(r.id));
      if (!hit) dead.push(`${r.id}#${ri}.${bi} ${b.slice(0, 60)}`);
    });
    check('slop-scan every rule branch matches a bad fixture', dead.length === 0, `unexercised: ${dead.join(' | ')}`);
  }
  const parsed = (r) => { try { return !!JSON.parse(r.out).summary; } catch { return false; } };
  check('slop-scan good -> 0 findings of any severity', parsed(good) && good.code === 0 && ids(good, (j) => j.findings).length === 0, `exit ${good.code} ${good.out.slice(0, 200)}`);

  { // slop-ok reason match is whole-word: "navy" must not satisfy a rule that allows "nav"
    const rs = [{ id: 'S27', reasons: ['nav'] }], fnd = [{ id: 'S27', file: 'a.css', line: 2 }];
    const left = (reason) => applyAllows(fnd, [{ rel: 'a.css', allows: [{ line: 1, ids: ['S27'], reason }] }], fx, rs).length;
    check('slop-ok reason is whole-word', left('navy') === 1 && left('nav') === 0 && left('active nav item') === 0, `navy:${left('navy')} nav:${left('nav')}`);
  }

  // build.md ui guide map: every backticked heading exists in the repo copy of its guide (catches upstream-refresh drift)
  {
    const src = readFileSync(join(here, '..', 'references', 'phases', 'build.md'), 'utf8').split('## ui guide section map')[1]?.split(/\r?\n## /)[0] ?? '';
    const miss = []; let seen = 0;
    for (const row of src.split(/\r?\n/).filter((l) => /^\| [a-z]/.test(l))) {
      const [, c1, c2] = row.split('|'); const mode = c1.trim().split(/\s+/)[0]; const file = (c1.match(/`([^`]+\.md)`/) || [, 'GUIDE.md'])[1];
      const p = join(here, '..', '..', 'ui', 'modes', mode, file);
      if (!existsSync(join(here, '..', '..', 'ui', 'modes', mode))) { if (/`{1,2} ?#{1,6} /.test(c2)) miss.push(`${mode}: mode dir missing`); continue; } // every cited mode, emil included, is vendored in this repo
      if (!existsSync(p)) { miss.push(`${mode}/${file}: file missing`); continue; }
      const heads = new Set(readFileSync(p, 'utf8').replace(/```[\s\S]*?```/g, '').split(/\r?\n/).map((l) => l.trim()));
      for (const m of c2.matchAll(/``\s?(#{1,6} .+?)\s?``|`(#{1,6} [^`]+)`/g)) { const h = m[1] ?? m[2]; seen++; if (!heads.has(h)) miss.push(`${mode}/${file}: ${h}`); }
    }
    check('build.md guide map headings exist', seen > 10 && miss.length === 0, `checked ${seen}; missing ${miss.join('; ')}`);
  }

  // check-indexability + a11y on index-site
  const ix = join(here, 'check-indexability.ts');
  const badUrl = await serve({ fixed: false }), fixedUrl = await serve({ fixed: true });
  const ixBad = await node([ix, '--base', badUrl, '--json']);
  const got = ids(ixBad, (j) => j.findings.map((f) => f.code));
  check('indexability bad -> 1 with IX03,IX04,IX11', ixBad.code === 1 && ['IX03', 'IX04', 'IX11'].every((c) => got.includes(c)), `exit ${ixBad.code} ids ${got}`);
  const ixFixed = await node([ix, '--base', fixedUrl, '--json']);
  check('indexability fixed -> 0', ixFixed.code === 0, `exit ${ixFixed.code} ids ${ids(ixFixed, (j) => j.findings.map((f) => f.code))}`);
  const blockUrl = await serve({ fixed: true, robots: 'User-agent: OAI-SearchBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: {{ORIGIN}}/sitemap.xml\n' });
  const allowUrl = await serve({ fixed: true, robots: 'User-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: {{ORIGIN}}/sitemap.xml\n' });
  const [ixBlock, ixAllow] = await Promise.all([node([ix, '--base', blockUrl, '--json']), node([ix, '--base', allowUrl, '--json'])]);
  const ixIds = (r) => ids(r, (j) => j.findings.map((f) => f.code));
  check('indexability IX19 OAI-SearchBot blocked -> IX19', ixBlock.code === 1 && ixIds(ixBlock).includes('IX19'), `exit ${ixBlock.code} ids ${ixIds(ixBlock)}`);
  check('indexability IX19 allowing robots -> 0', ixAllow.code === 0, `exit ${ixAllow.code} ids ${ixIds(ixAllow)}`);
  // IX20: nested sitemap index and a lastmod time without a timezone
  const nestUrl = await serve({ fixed: true, robots: 'User-agent: *\nAllow: /\n\nSitemap: {{ORIGIN}}/sm-index.xml\n', xml: {
    '/sm-index.xml': '<sitemapindex><sitemap><loc>{{ORIGIN}}/sm-nested.xml</loc></sitemap><sitemap><loc>{{ORIGIN}}/sm-pages.xml</loc></sitemap></sitemapindex>',
    '/sm-nested.xml': '<sitemapindex><sitemap><loc>{{ORIGIN}}/sm-pages.xml</loc></sitemap></sitemapindex>',
    '/sm-pages.xml': '<urlset><url><loc>{{ORIGIN}}/</loc><lastmod>2026-12-11T10:00:00</lastmod></url></urlset>' } });
  const ixNest = await node([ix, '--base', nestUrl, '--json']);
  const nestMsgs = ids(ixNest, (j) => j.findings.filter((f) => f.code === 'IX20').map((f) => f.msg)).join(' | ');
  check('indexability IX20 nested index + tz-less lastmod', ixNest.code === 1 && /nested sitemap index/.test(nestMsgs) && /lastmod/.test(nestMsgs), `exit ${ixNest.code} IX20 ${nestMsgs}`);
  // IX20 clean: a flat index whose lastmods are a bare date, an offset and Z with fractions raises no IX20
  const flatUrl = await serve({ fixed: true, robots: 'User-agent: *\nAllow: /\n\nSitemap: {{ORIGIN}}/sm-index.xml\n', xml: {
    '/sm-index.xml': '<sitemapindex><sitemap><loc>{{ORIGIN}}/sm-pages.xml</loc><lastmod>2026-12-11</lastmod></sitemap></sitemapindex>',
    '/sm-pages.xml': '<urlset><url><loc>{{ORIGIN}}/</loc><lastmod>2026-12-11T10:00:00+04:00</lastmod></url><url><loc>{{ORIGIN}}/</loc><lastmod><![CDATA[2026-12-11T06:00:00.123Z]]></lastmod></url></urlset>' } });
  const ixFlat = await node([ix, '--base', flatUrl, '--json']);
  check('indexability IX20 flat index + valid lastmods -> no IX20', !ixIds(ixFlat).includes('IX20'), `exit ${ixFlat.code} ids ${ixIds(ixFlat)}`);
  // multi Sitemap: lines (index + its own child), a 404 child is IX01, an impossible date is IX20
  const multiUrl = await serve({ fixed: true, robots: 'User-agent: *\nAllow: /\n\nSitemap: {{ORIGIN}}/sm-index.xml\nSitemap: {{ORIGIN}}/sm-pages.xml\n', xml: {
    '/sm-index.xml': '<sitemapindex><sitemap><loc>{{ORIGIN}}/sm-pages.xml</loc></sitemap><sitemap><loc>{{ORIGIN}}/sm-gone.xml</loc></sitemap></sitemapindex>',
    '/sm-pages.xml': '<urlset><url><loc>{{ORIGIN}}/</loc><lastmod>2026-13-45</lastmod></url></urlset>' } });
  const ixMulti = await node([ix, '--base', multiUrl, '--json']);
  const multiF = ids(ixMulti, (j) => j.findings);
  const keys = multiF.map((f) => f.code + ' ' + f.url);
  check('indexability multi Sitemap: lines -> child 404 IX01, bad date IX20', multiF.some((f) => f.code === 'IX01' && /child sitemap returned 404/.test(f.msg)) && multiF.some((f) => f.code === 'IX20' && /2026-13-45/.test(f.msg)), `exit ${ixMulti.code} ${keys.join(' | ')}`);
  // IX10: a linked gated route may answer 401/403 only when it is listed in the exempt file
  const exF = join(tmp('ix10-'), 'exempt.json');
  writeFileSync(exF, JSON.stringify([{ route: '/members', reason: 'login wall', noindex: true }]));
  const noEx = join(tmp('ix10-none-'), 'missing.json'); // explicit: no exempt list, not cwd-dependent
  const [g401, g403] = await Promise.all([serve({ fixed: true, gated: { '/members': 401 } }), serve({ fixed: true, gated: { '/members': 403 } })]);
  // both statuses x exempt or not, so neither the status nor the exempt list alone can make a case pass
  for (const [st, url] of [[401, g401], [403, g403]]) {
    const [bare, ex] = await Promise.all([node([ix, '--base', url, '--json', '--exempt', noEx]), node([ix, '--base', url, '--json', '--exempt', exF])]);
    check(`indexability gated ${st} link, not exempt -> IX10`, bare.code === 1 && ixIds(bare).includes('IX10'), `exit ${bare.code} ids ${ixIds(bare)}`);
    check(`indexability gated ${st} link, exempt -> 0`, ex.code === 0, `exit ${ex.code} ids ${ixIds(ex)}`);
  }
  // IX07 severity comes from BRIEF.md in cwd: error without a flag, warn with `cache: device-keyed`, skipped with `trees: single`
  const noVaryUrl = await serve({ fixed: true, vary: false });
  const briefDir = (line) => { const d = tmp('ix07-'); writeFileSync(join(d, 'BRIEF.md'), line + '\n'); return d; };
  const [ix07Err, ix07Keyed, ix07Single, ix07Css] = await Promise.all([
    node([ix, '--base', noVaryUrl, '--json'], briefDir('hosting: none')),
    node([ix, '--base', noVaryUrl, '--json'], briefDir('cache: device-keyed')),
    node([ix, '--base', noVaryUrl, '--json'], briefDir('trees: single')),
    node([ix, '--base', noVaryUrl, '--json'], briefDir('trees: css-switch')),
  ]);
  check('indexability no Vary, trees: css-switch -> no IX07', !ixIds(ix07Css).includes('IX07'), `exit ${ix07Css.code} ids ${ixIds(ix07Css)}`);
  check('indexability no Vary, no flag -> 1 with IX07', ix07Err.code === 1 && ixIds(ix07Err).includes('IX07'), `exit ${ix07Err.code} ids ${ixIds(ix07Err)}`);
  check('indexability no Vary, cache: device-keyed -> 0', ix07Keyed.code === 0, `exit ${ix07Keyed.code} ids ${ixIds(ix07Keyed)}`);
  check('indexability no Vary, trees: single -> no IX07', !ixIds(ix07Single).includes('IX07'), `exit ${ix07Single.code} ids ${ixIds(ix07Single)}`);
  const ixNone = await node([ix, '--json']);
  check('indexability no --base -> 2', ixNone.code === 2, `exit ${ixNone.code}`);
  const ax = await node([join(here, 'a11y.mjs'), '--base', badUrl, '--json']);
  check('a11y bad -> 1', ax.code === 1, `exit ${ax.code} ${ax.out.slice(0, 200)}`);

  // motion-qa on runtime fixtures (parallel; each run is ~25s per route)
  const types = { '.html': 'text/html', '.svg': 'image/svg+xml', '.json': 'application/json' };
  const rt = http.createServer((q, s) => {
    const f = join(fx, 'runtime', new URL(q.url, 'http://x').pathname.replace(/^\/+/, '').replace(/\.\./g, ''));
    if (!existsSync(f) || f.endsWith('runtime')) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); s.end(readFileSync(f));
  });
  await new Promise((ok) => rt.listen(0, '127.0.0.1', ok)); cleanups.push(() => rt.close());
  const rb = `http://127.0.0.1:${rt.address().port}`;
  const capDirs = { 'clean.html': tmp('mqcap-'), 'opacity0.html': tmp('mqcap-') }; // clean.html has [data-signature], opacity0.html does not: both shotMeta signature states
  const mq = (page) => node([join(here, 'motion-qa.mjs'), '--base', rb, '--routes', '/' + page, '--json', ...(capDirs[page] ? ['--capture', capDirs[page]] : [])]);
  const [clean, o0, ov, au] = await Promise.all(['clean.html', 'opacity0.html', 'overflow.html', 'autoplay.html'].map(mq));
  const errIds = (r) => ids(r, (j) => j.findings.filter((f) => f.sev === 'error').map((f) => f.id));
  check('motion-qa clean -> 0', clean.code === 0, `exit ${clean.code} ${errIds(clean)} ${clean.err.slice(0, 200)}`);
  for (const [n, r, id] of [['opacity0', o0, 'R01'], ['overflow', ov, 'R02'], ['autoplay', au, 'R06']]) check(`motion-qa ${n} -> 1 with ${id}`, r.code === 1 && errIds(r).includes(id), `exit ${r.code} ids ${errIds(r)}`);
  const metaOf = (d) => { try { return Object.values(JSON.parse(readFileSync(join(d, 'manifest.json'), 'utf8')).shotMeta); } catch { return []; } };
  const mC = metaOf(capDirs['clean.html']), mO = metaOf(capDirs['opacity0.html']);
  check('motion-qa capture shotMeta has tree/kind/signature per shot', mC.length > 0 && [...mC, ...mO].every((m) => ['mobile', 'desktop'].includes(m.tree) && ['full', 'strip'].includes(m.kind) && typeof m.signature === 'boolean' && m.route && m.ctx)
    && mC.some((m) => m.kind === 'strip') && mC.every((m) => m.signature === true) && mO.length > 0 && mO.every((m) => m.signature === false), JSON.stringify([mC.slice(0, 2), mO.slice(0, 2)]));
  // metrics rows: throttled chromium rows carry numbers; WebKit rows (only when it launched) are unthrottled with CLS/LoAF null, never 0
  // shortcut: asserts WebKit 27.2 lacks layout-shift/LoAF; relax when a WebKit ships them
  const cm = ids(clean, (j) => ({ wk: j.browserArch.webkit, rows: j.metrics }));
  const wkRows = (cm.rows || []).filter((x) => x.engine === 'webkit'), crRows = (cm.rows || []).filter((x) => x.engine === 'chromium');
  check('motion-qa metrics: chromium throttled numeric, webkit unthrottled with null CLS/LoAF', crRows.length === 2 && crRows.every((x) => x.throttled && ['lcp', 'cls', 'inp', 'loafMax'].every((k) => typeof x[k] === 'number'))
    && wkRows.length === (cm.wk ? 3 : 0) && wkRows.every((x) => x.throttled === false && x.cls === null && x.loafMax === null && typeof x.inp === 'number'), JSON.stringify(cm.rows).slice(0, 400));

  // a11y inline-link exemption: prose links are exempt, a punctuation-separated nav row is not
  const staticSite = async (dir) => {
    const s = http.createServer((q, r) => {
      const p = new URL(q.url, 'http://x').pathname;
      const f = join(fx, 'a11y', dir, p === '/' ? 'index.html' : p.replace(/^\/+/, '').replace(/\.\./g, ''));
      if (!existsSync(f) || f.endsWith(dir)) { r.writeHead(404, { 'content-type': 'text/html' }); return r.end('<h1>404</h1>'); }
      r.writeHead(200, { 'content-type': f.endsWith('.xml') ? 'application/xml' : 'text/html' }); r.end(readFileSync(f));
    });
    await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); cleanups.push(() => s.close());
    return `http://127.0.0.1:${s.address().port}`;
  };
  const [axProse, axNav] = await Promise.all([staticSite('prose'), staticSite('nav')].map(async (p) => node([join(here, 'a11y.mjs'), '--base', await p, '--json'])));
  check('a11y inline prose links exempt -> 0', axProse.code === 0, `exit ${axProse.code} ${axProse.out.slice(0, 300)}`);
  check('a11y punctuation-separated nav links -> tap-target', axNav.code === 1 && ids(axNav, (j) => j.findings.map((f) => f.rule)).includes('tap-target'), `exit ${axNav.code} ${axNav.out.slice(0, 300)}`);

  // gate --record-critic: each case gets a git-initialised temp site whose GATE.json carries the real tree hash.
  const gate = join(here, 'gate.mjs');
  const git = (cwd, ...a) => spawnSync('git', a, { cwd, encoding: 'utf8' });
  const mkSite = async (g = {}, brief) => {
    const d = tmp('gate-site-'); mkdirSync(join(d, '.website'));
    writeFileSync(join(d, 'a.txt'), 'one'); if (brief) writeFileSync(join(d, 'BRIEF.md'), brief); git(d, 'init', '-q'); git(d, 'add', '-A');
    const th = (await node([gate, '--root', d, '--tree-hash'])).out.trim();
    writeFileSync(join(d, '.website', 'GATE.json'), JSON.stringify({ run: 1, deterministic: 'pass', motionQa: 'ran', findings: [], manual: {}, treeHash: th, ...g }));
    return d;
  };
  const MN = { first_screen: 'pass', reach_flow: 'pass', native_patterns: 'pass', type_composition: 'pass', motion_gesture: 'pass', signature_moment: 'pass' };
  const critic = (o = {}) => ({ round: 1, scores: { hierarchy: 9, typography: 9, colour_roles: 9, layout_rhythm: 9, copy_specificity: 9, proof_integrity: 10, motion_restraint: 9, mobile_native: 9 },
    signature: { score: 5, brief_ok: true, evidence: ['a', 'b', 'c', 'd', 'e'] }, mn10: MN, findings: [{ route: '/', tree: 'both', section: 'hero', tell: 'S01', fix: 'x' }], ...o });
  const rec = (d, file, obj, extra = ['--no-freeze']) => { writeFileSync(join(d, '.website', file), JSON.stringify(obj)); return node([gate, '--root', d, '--record-critic', join(d, '.website', file), ...extra]); };

  const s1 = await mkSite();
  check('record-critic valid pass -> 0', (await rec(s1, 'critic-1.json', critic())).code === 0);
  check('record-critic `pass` key -> 2', (await rec(s1, 'critic-1.json', { ...critic(), pass: true })).code === 2);
  const missing = critic(); delete missing.scores.typography;
  check('record-critic missing score key -> 2', (await rec(s1, 'critic-1.json', missing)).code === 2);
  check('record-critic round mismatch -> 1', (await rec(s1, 'critic-1.json', critic({ round: 2 }))).code === 1);
  check('record-critic bad tell -> 1', (await rec(s1, 'critic-1.json', critic({ findings: [{ route: '/', tree: 'both', section: 'hero', tell: 'bogus', fix: 'x' }] }))).code === 1);
  check('record-critic wrong run N -> 1', (await rec(await mkSite({ run: 2 }), 'critic-1.json', critic())).code === 1);
  check('record-critic -b file as the argument -> 1', (await rec(s1, 'critic-1-b.json', critic())).code === 1);
  check('record-critic threshold score without -b -> 1', (await rec(await mkSite(), 'critic-1.json', critic({ scores: { ...critic().scores, typography: 8 } }))).code === 1);
  const s3 = await mkSite({ run: 3 });
  writeFileSync(join(s3, '.website', 'critic-3-b.json'), JSON.stringify(critic({ round: 3, scores: { ...critic().scores, typography: 5 } })));
  check('record-critic variance 9 vs 5 -> lower 5 -> fail (1)', (await rec(s3, 'critic-3.json', critic({ round: 3 }))).code === 1);
  const vr = (() => { try { return JSON.parse(readFileSync(join(s3, '.website', 'GATE.json'), 'utf8')).critic.variance; } catch { return []; } })();
  check('critic.variance recorded on a >2 split', vr.some((v) => v.key === 'typography' && v.a === 9 && v.b === 5), JSON.stringify(vr));
  check('record-critic null critic -> 2', (await rec(await mkSite(), 'critic-1.json', null)).code === 2);
  check('record-critic bad finding tree enum -> 1', (await rec(await mkSite(), 'critic-1.json', critic({ findings: [{ route: '/', tree: 'sideways', section: 'hero', tell: 'S01', fix: 'x' }] }))).code === 1);
  const sMiss = await mkSite({ motionQa: 'missing' });
  check('record-critic motion-qa missing -> 2', (await rec(sMiss, 'critic-1.json', critic())).code === 2);
  const sTree = await mkSite(); writeFileSync(join(sTree, 'a.txt'), 'changed after the gate run');
  check('record-critic tree changed since gate run -> 3', (await rec(sTree, 'critic-1.json', critic())).code === 3);
  const sDet = await mkSite({ deterministic: 'fail', findings: [{ tool: 'slop-scan', id: 'S01', severity: 'error' }] });
  const det = await rec(sDet, 'critic-1.json', critic(), []);
  check('deterministic fail + passing critic -> 1, no FREEZE', det.code === 1 && !existsSync(join(sDet, '.website', 'FREEZE.json')), `exit ${det.code}`);
  const noMn = critic(); delete noMn.mn10;
  check('record-critic missing mn10 -> 2', (await rec(await mkSite(), 'critic-1.json', noMn)).code === 2);
  const s4 = await mkSite();
  writeFileSync(join(s4, '.website', 'critic-1-b.json'), JSON.stringify(critic({ scores: { ...critic().scores, typography: 7 } })));
  check('record-critic 9 vs 7 is not averaged to 8 -> fail (1)', (await rec(s4, 'critic-1.json', critic())).code === 1);
  const weakSig = critic({ signature: { score: 1, brief_ok: false, evidence: ['a', 'b', 'c', 'd', 'e'] }, mn10: { ...MN, signature_moment: 'fail' } });
  check('trees: single skips the signature -> 0', (await rec(await mkSite({}, '- trees: single'), 'critic-1.json', weakSig)).code === 0);
  check('schema: optional contract + finding category accepted -> 0', (await rec(await mkSite(), 'critic-1.json', critic({ contract: 2, findings: [{ route: '/', tree: 'both', section: 'hero', tell: 'S01', fix: 'x', category: 'hierarchy' }] }))).code === 0);
  check('schema: bad finding category -> 1', (await rec(await mkSite(), 'critic-1.json', critic({ findings: [{ route: '/', tree: 'both', section: 'hero', tell: 'S01', fix: 'x', category: 'bogus' }] }))).code === 1);
  check('schema: bad contract -> 1', (await rec(await mkSite(), 'critic-1.json', critic({ contract: 0 }))).code === 1);
  for (const tell of ['MN3', 'TF9.4', 'REF', 'NEW:x']) check(`schema: tell ${tell} accepted -> 0`, (await rec(await mkSite(), 'critic-1.json', critic({ findings: [{ route: '/', tree: 'both', section: 'hero', tell, fix: 'x' }] }))).code === 0);
  const cw = await rec(await mkSite(), 'critic-1.json', critic({ contract: 2, scores: { ...critic().scores, typography: 7 } }));
  check('record-critic contract 2, score 7 without a category finding -> 1 + warning', cw.code === 1 && cw.err.includes('gate: warning: typography 7 has no finding with category typography'), `exit ${cw.code} ${cw.err.slice(0, 200)}`);
  check('two trees still need the signature -> 1', (await rec(await mkSite(), 'critic-1.json', weakSig)).code === 1);
  check('record-critic after a failed build -> 1 (code, not ENV)', (await rec(await mkSite({ deterministic: 'fail', motionQa: 'missing', findings: [{ tool: 'next-build', id: 'FAIL', severity: 'error' }] }), 'critic-1.json', critic())).code === 1);
  check('--na without --sign-off -> 2', (await node([gate, '--root', s1, '--na', 'x'])).code === 2);
  const css = await node([gate, '--root', await mkSite({}, '- trees: css-switch')]);
  check('gate css-switch without --url -> 2 (no next start)', css.code === 2 && /no next start/.test(css.err), `exit ${css.code} ${css.err.slice(0, 200)}`);
  check('gate unknown argument -> 2',(await node([gate, '--root', s1, '--bogus'])).code === 2);
  check('gate --sign-off unknown key -> 2', (await node([gate, '--root', s1, '--sign-off', 'no-such-key', '--by', 'test'])).code === 2);

  // freeze: pass writes FREEZE.json, then --check-freeze
  const mkeys = JSON.parse(readFileSync(join(here, 'manual-keys.json'), 'utf8')).map((k) => k.key).filter((k) => k !== 'signature-prod-diff');
  const [PEND, NAKEY] = mkeys;
  const signedExcept = (...skip) => Object.fromEntries(mkeys.filter((k) => !skip.includes(k)).map((k) => [k, { status: 'signed', by: 't', at: 'x' }]));
  const repo = await mkSite({ manual: signedExcept(PEND) });
  const fr = await rec(repo, 'critic-1.json', critic(), []);
  check('freeze written on full pass', fr.code === 0 && existsSync(join(repo, '.website', 'FREEZE.json')), `exit ${fr.code} ${fr.err}`);
  const cf = () => node([gate, '--root', repo, '--check-freeze']);
  check('check-freeze with a pending manual key -> 1', (await cf()).code === 1);
  const so = await node([gate, '--root', repo, '--sign-off', PEND, '--by', 'test']);
  check('sign-off then check-freeze -> 0', so.code === 0 && (await cf()).code === 0, `sign-off exit ${so.code} ${so.err}`);
  const na = await node([gate, '--root', repo, '--sign-off', NAKEY, '--na', 'not applicable here']);
  const nrow = (() => { try { return JSON.parse(readFileSync(join(repo, '.website', 'GATE.json'), 'utf8')).manual[NAKEY]; } catch { return {}; } })();
  check('sign-off --na records {status:na, reason, at}', na.code === 0 && nrow.status === 'na' && nrow.reason === 'not applicable here' && !!nrow.at, JSON.stringify(nrow));
  check('check-freeze match -> 0', (await cf()).code === 0);
  writeFileSync(join(repo, 'README.md'), 'excluded');
  check('check-freeze after README.md touch -> 0', (await cf()).code === 0);
  writeFileSync(join(repo, 'a.txt'), 'changed');
  check('check-freeze after edit -> 3', (await cf()).code === 3);
  writeFileSync(join(repo, '.website', 'FREEZE.json'), '{ not json');
  check('check-freeze malformed FREEZE.json -> 2', (await cf()).code === 2);
  const nogit = tmp('gate-nogit-');
  check('check-freeze non-git -> 2', (await node([gate, '--root', nogit, '--check-freeze'])).code === 2);

  // slop-scan: --changed normalisation, baseline may only shrink
  const ss = join(here, 'slop-scan.mjs');
  const sl = tmp('slop-chg-'); mkdirSync(join(sl, 'app'));
  writeFileSync(join(sl, 'app', 'page.tsx'), 'export default () => <div className="transition-all">x</div>;\n');
  const chg = await node([ss, '--root', sl, '--changed', '.\\app\\page.tsx', '--json']);
  check('slop-scan --changed ".\\app\\page.tsx" is matched', chg.code === 1 && ids(chg, (j) => j.findings.map((f) => f.id)).includes('S01'), `exit ${chg.code} ${chg.err}`);
  check('slop-scan --changed missing path -> 2', (await node([ss, '--root', sl, '--changed', 'app/nope.tsx'])).code === 2);
  check('slop-scan --write-baseline first write -> 0', (await node([ss, '--root', sl, '--baseline', '.website/slop-baseline.json', '--write-baseline'])).code === 0);
  writeFileSync(join(sl, 'app', 'other.tsx'), 'export default () => <div className="animate-bounce">x</div>;\n');
  check('slop-scan --write-baseline that grows -> 2', (await node([ss, '--root', sl, '--baseline', '.website/slop-baseline.json', '--write-baseline'])).code === 2);
  check('slop-scan auto-loads .website/slop-baseline.json (grandfathered, no --baseline) -> 0', (await node([ss, '--root', sl, '--changed', 'app/page.tsx'])).code === 0);
  check('slop-scan explicit missing --baseline -> 2', (await node([ss, '--root', sl, '--baseline', '.website/nope.json'])).code === 2);

  // slop-scan copy mask: JSX text after an expression is copy; an import specifier is not
  const sc = tmp('slop-copy-'); mkdirSync(join(sc, 'app'));
  writeFileSync(join(sc, 'app', 'jsx.tsx'), 'export default ({ n }: { n: number }) => <p>{n} seamless integrations</p>;\n');
  const jsx = await node([ss, '--root', sc, '--json']);
  check('slop-scan JSX text after an expression -> C02', jsx.code === 1 && ids(jsx, (j) => j.findings.map((f) => f.id)).includes('C02'), `exit ${jsx.code} ${ids(jsx, (j) => j.findings.map((f) => f.id))}`);
  const sc2 = tmp('slop-import-'); mkdirSync(join(sc2, 'app'));
  writeFileSync(join(sc2, 'app', 'imp.ts'), "import a from 'seamless-integrations';\nexport const b = require('seamless-integrations');\nexport const c = () => import('seamless-integrations');\nexport { a };\n");
  const imp = await node([ss, '--root', sc2, '--json']);
  check('slop-scan import specifier strings not flagged -> 0', imp.code === 0, `exit ${imp.code} ${imp.out.slice(0, 300)}`);

  // slop-scan S03: a hex-looking CSS id selector is not a colour; a real colour literal is
  const s03 = tmp('slop-s03-'); mkdirSync(join(s03, 'app'));
  writeFileSync(join(s03, 'app', 'a.css'), '#bed { color: var(--ink); }\n');
  const s03Id = await node([ss, '--root', s03, '--json']);
  check('slop-scan S03 id selector #bed -> no S03', !ids(s03Id, (j) => j.findings.map((f) => f.id)).includes('S03'), `exit ${s03Id.code} ${s03Id.out.slice(0, 300)}`);
  writeFileSync(join(s03, 'app', 'a.css'), '.x { color: #bed; }\n');
  const s03Hex = await node([ss, '--root', s03, '--json']);
  check('slop-scan S03 colour #bed -> S03', ids(s03Hex, (j) => j.findings.map((f) => f.id)).includes('S03'), `exit ${s03Hex.code} ${s03Hex.out.slice(0, 300)}`);

  // gate deterministic run: a `na` row survives a tree change, a `signed` row resets (fake next serves the a11y/prose fixture)
  const gs = await mkSite();
  mkdirSync(join(gs, 'node_modules', 'next', 'dist', 'bin'), { recursive: true });
  writeFileSync(join(gs, '.gitignore'), 'node_modules/\n.website/\n');
  writeFileSync(join(gs, 'node_modules', 'next', 'dist', 'bin', 'next'), `
const http = require('http'), fs = require('fs'), path = require('path');
if (process.argv[2] !== 'start') process.exit(0);
const root = ${JSON.stringify(join(fx, 'a11y', 'prose'))};
http.createServer((q, r) => { const p = q.url.split('?')[0]; const f = path.join(root, p === '/' ? 'index.html' : p.slice(1).replace(/\\.\\./g, ''));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.xml') ? 'application/xml' : 'text/html' }); r.end(fs.readFileSync(f)); }).listen(+process.argv[process.argv.indexOf('-p') + 1], '127.0.0.1');
`);
  const th0 = (await node([gate, '--root', gs, '--tree-hash'])).out.trim();
  writeFileSync(join(gs, '.website', 'GATE.json'), JSON.stringify({ run: 1, treeHash: th0, manual: { [PEND]: { status: 'signed', by: 't', at: 'x' }, [NAKEY]: { status: 'na', reason: 'r', at: 'x' } } }));
  const gm = () => { try { return JSON.parse(readFileSync(join(gs, '.website', 'GATE.json'), 'utf8')).manual; } catch { return {}; } };
  await node([gate, '--root', gs, '--no-critic']);
  const m1 = gm();
  check('gate run, same tree: signed and na rows both kept', m1[PEND]?.status === 'signed' && m1[NAKEY]?.status === 'na', JSON.stringify([m1[PEND], m1[NAKEY]]));
  writeFileSync(join(gs, 'a.txt'), 'tree changed');
  await node([gate, '--root', gs, '--no-critic']);
  const m2 = gm();
  check('gate run, tree changed: signed reset, na kept', m2[PEND]?.status === 'pending' && m2[NAKEY]?.status === 'na' && m2[NAKEY]?.reason === 'r', JSON.stringify([m2[PEND], m2[NAKEY]]));

  // P10-still / MD2-noun preconditions (pure; gate.mjs adds each as an error)
  const sp = (d, s) => sigPre(d, s).map((f) => f.id).sort().join(',');
  const okStill = JSON.stringify({ signature: { score: 4, brief_ok: true } });
  const D = (noun) => `# D\r\n## Signature\r\nx\r\n## Media brief\r\n${noun}\r\n## Next\r\n`;
  check('sig: no ## Signature -> nothing', sp('# D\n## Palette\n', null) === '');
  check('sig: missing still + no noun -> both', sp(D('- none'), null) === 'MD2-noun,P10-still');
  check('sig: score 3 -> P10-still', sp(D('- Real subject noun: "stage lighting"'), JSON.stringify({ signature: { score: 3, brief_ok: true } })) === 'P10-still');
  check('sig: brief_ok false -> P10-still', sp(D('- Real subject noun: "stage lighting"'), JSON.stringify({ signature: { score: 5, brief_ok: false } })) === 'P10-still');
  check('sig: string score -> P10-still', sp(D('- Real subject noun: "stage lighting"'), JSON.stringify({ signature: { score: '4', brief_ok: true } })) === 'P10-still');
  check('sig: BOM + bold + curly noun, CRLF -> pass', sp(D('- **Real subject noun:** “stage lighting”'), '﻿' + okStill) === '');
  check('sig: noun outside Media brief -> MD2-noun', sp('## Signature\n- Real subject noun: "stage lighting"\n## Media brief\n- x\n', okStill) === 'MD2-noun');
  check('sig: placeholder noun -> MD2-noun', sp(D('- Real subject noun: "<quoted from the client>"'), okStill) === 'MD2-noun');

  // bench checks live beside the bench (absent in a site copy of scripts/)
  const benchSelf = join(here, '..', 'bench', 'selftest.mjs');
  if (existsSync(benchSelf)) await (await import(pathToFileURL(benchSelf).href)).benchChecks({ check, tmp, fx });
} catch (e) {
  results.push({ name: 'selftest harness', ok: false, extra: e.stack || String(e) });
} finally { for (const c of cleanups.reverse()) { try { c(); } catch { /* best effort */ } } }

const fails = results.filter((r) => !r.ok);
if (fails.length) { console.log('SELFTEST FAIL'); fails.forEach((f) => console.log(`  FAIL ${f.name} ${f.extra}`)); }
else console.log(`SELFTEST PASS ${results.length}/${results.length}`);
process.exit(fails.length ? 1 : 0);
