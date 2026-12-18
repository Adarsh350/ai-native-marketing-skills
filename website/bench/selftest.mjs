// bench selftest: called from scripts/selftest.mjs (skipped when this folder is absent, e.g. a site copy of scripts/).
// Pure-function checks launch no browser; only the capture check does.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { agreement, benchDirError, compare, crossSplitPairs, fillExact, judgeCalibration, keyMismatch, noiseFloor, pairOutcome, pairSummary, split, tileMismatches, validateLabels, verdict, wilson } from './bench.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const bench = join(here, 'bench.mjs');

export async function benchChecks({ check, tmp, fx }) {
  const cli = (B, ...args) => spawnSync(process.execPath, [bench, ...args], { env: { ...process.env, WEBSITE_BENCH_DIR: B }, encoding: 'utf8', timeout: 20000 });
  const sc = (n, extra = {}) => ({ scores: { hierarchy: n, typography: n, colour_roles: n, layout_rhythm: n, copy_specificity: n, proof_integrity: n, motion_restraint: n, mobile_native: n }, ...extra });

  check('bench wilson 7/10 -> [0.397, 0.892]', JSON.stringify(wilson(7, 10)) === '[0.397,0.892]', JSON.stringify(wilson(7, 10)));
  const v = (judged, masked = 9) => verdict({ scores: { ...sc(judged).scores, layout_rhythm: masked, proof_integrity: masked, motion_restraint: masked }, signature: { score: 1 } });
  check('bench verdict: >=8 excellent, 6-7 acceptable, <=5 weak; masked keys and signature ignored', v(8, 2) === 'excellent' && v(7) === 'acceptable' && v(6) === 'acceptable' && v(5) === 'weak' && v(9, 1) === 'excellent', [v(8, 2), v(7), v(5)].join());
  const ag = agreement([{ owner: 'weak', critic: 'weak' }, { owner: 'acceptable', critic: 'excellent' }, { owner: 'excellent', critic: 'weak' }, { owner: 'excellent', critic: 'excellent' }]);
  check('bench agreement exact / within-one / inversion', ag.exact === 0.5 && ag.adjacent === 0.75 && ag.inversions === 1 && ag.confusion.excellent.weak === 1, JSON.stringify(ag));
  const ps = pairSummary([{ owner: 'a', ab: 'first', ba: 'second' }, { owner: 'a', ab: 'first', ba: 'first' }, { owner: 'tie', ab: 'tie', ba: 'tie' }, { owner: 'b', ab: 'tie', ba: 'first' }]);
  check('bench pair: opposite picks / one-order tie = flip (excluded); both-order tie = tie', pairOutcome('first', 'first') === 'flip' && pairOutcome('tie', 'second') === 'flip' && pairOutcome('tie', 'tie') === 'tie' && pairOutcome('first', 'second') === 'a'
    && ps.pairs === 4 && ps.flips === 2 && ps.consistent === 2 && ps.agree === 1, JSON.stringify(ps));

  const key = { critic: 'c', effort: 'high', contract: 2, critiqueSha: 'x', briefs: 1, generator: 'g', verdictVersion: 1 };
  const page = (n) => ({ ...sc(n), signature: 3, verdict: n >= 8 ? 'excellent' : n <= 5 ? 'weak' : 'acceptable', tells: [], jsc: 0 });
  const ids = ['b01', 'b02', 'b03', 'b04', 'b05', 'b06', 'b07', 'b08', 'b09', 'b10', 'b11', 'b12'];
  const rec = (hash, fn, k = key, run = hash) => ({ run, key: k, skill: { hash }, calibrated: true, pages: Object.fromEntries(ids.map((id, i) => [id, page(fn(i))])) });
  const base = (i) => 6 + (i % 3); // 6,7,8
  const bad = ['critic', 'effort', 'contract', 'critiqueSha', 'briefs', 'generator', 'verdictVersion'].map((f) => { const r = compare(rec('H', base), rec('K', base, { ...key, [f]: 'other' })); return !r.ok && r.mismatch.join() === f; });
  check('bench compare refuses a mismatched key, per field', bad.every(Boolean) && keyMismatch(key, key).length === 0, JSON.stringify(bad));
  const unm = compare(rec('H', base), rec('K', (i) => base(i) + 1), []);
  check('bench compare: no same-skill pair -> floor unmeasured, no evidence', unm.ok && unm.rows.every((r) => r.call === 'no call') && unm.warnings.some((w) => w.includes('noise floor unmeasured')), JSON.stringify(unm.rows[0]));
  const r1 = rec('H', base), r2 = rec('H', (i) => base(i) + (i % 2 ? 1 : -1), key, 'H2'); // same skill, noisy, different run names
  const small = compare(r1, rec('K', (i) => base(i) + (i === 0 ? 3 : 0)), [r1, r2]), big = compare(r1, rec('K', (i) => base(i) + 3), [r1, r2]);
  const devScore = (r) => r.rows.find((x) => x.set === 'dev' && x.metric === 'score');
  check('bench compare: delta below the floor -> no detectable change; above -> better', devScore(small)?.call === 'no detectable change' && devScore(big)?.call === 'better' && big.warnings.some((w) => w.startsWith(`${big.rows.filter((r) => r.floor > 0).length} aggregate comparisons`)) && big.rows.some((r) => r.floor > 0), JSON.stringify([devScore(small), devScore(big)]));
  const hi = (i) => base(i) + 3, zero = compare(r1, rec('K', hi), [r1, rec('H', base, key, 'H2')]), dupName = compare(r1, rec('K', hi), [r1, rec('H', (i) => base(i) + (i % 2 ? 1 : -1))]);
  check('bench compare: floor 0, or a same-run-name pair -> "no call" + floor unmeasured, never better/worse', zero.rows.every((r) => r.call === 'no call') && zero.warnings.some((w) => w.includes('floor unmeasured')) && dupName.rows.every((r) => r.call === 'no call'), JSON.stringify([zero.rows[0], dupName.rows[0]]));
  const cu = compare(r1, { ...rec('K', hi), calibrated: false }, [r1, r2]), cuNon = cu.rows.filter((r) => r.metric !== 'slop');
  check('bench compare: an uncalibrated current record gives no verdict for a non-slop metric (printed, marked not evidence)', cuNon.length === 4 && cuNon.every((r) => r.call === 'uncalibrated, not evidence') && cu.rows.some((r) => r.metric === 'slop' && r.call !== 'uncalibrated, not evidence'), JSON.stringify(cu.rows.map((r) => [r.metric, r.call])));
  const nf = noiseFloor({ pages: { a: page(5), b: page(5), c: page(5) } }, { pages: { a: page(6), b: page(7), c: page(5) } });
  check('bench noise floor uses t(n-1): n=3, sd 1 -> 4.303/sqrt(3)', Math.abs(nf - 4.303 / Math.sqrt(3)) < 1e-6, String(nf));

  const srcs = { 'real-craft': 7, 'real-ordinary': 4, 'ai-oneshot': 6, sloppy: 4, agency: 3, bench: 6 };
  const pages = Object.entries(srcs).flatMap(([s, n]) => Array.from({ length: n }, (_, i) => ({ id: `${s}-${i}`, source: s })));
  const s1 = split(pages, 7), s2 = split(pages, 7), ho = pages.filter((p) => s1[p.id] === 'holdout');
  check('bench split: deterministic, exactly 10 of 30 hold-out, stratified (largest remainder)', pages.length === 30 && JSON.stringify(s1) === JSON.stringify(s2) && ho.length === 10
    && Object.entries(srcs).every(([s, n]) => Math.abs(ho.filter((p) => p.source === s).length - n / 3) < 1), String(ho.length));

  const links = [{ a: 'real-craft-0', b: 'sloppy-1' }, { a: 'real-ordinary-0', b: 'real-ordinary-1' }, { a: 'ai-oneshot-2', b: 'bench-3' }, { a: 'agency-0', b: 'agency-1' }], sl = split(pages, 7, links), sl2 = split(pages, 7, links);
  check('bench split with pairs: pair members share a split, exactly 10 hold-out, seeded', pages.filter((p) => sl[p.id] === 'holdout').length === 10 && links.every((p) => sl[p.a] === sl[p.b]) && JSON.stringify(sl) === JSON.stringify(sl2), JSON.stringify(links.map((p) => [sl[p.a], sl[p.b]])));

  check('bench fillExact: [3,2,2] needing 4 -> indices of the two 2s; unreachable -> null; 0 -> empty', JSON.stringify(fillExact([3, 2, 2], 4)) === '[1,2]' && fillExact([3], 4) === null && JSON.stringify(fillExact([2, 3], 0)) === '[]' && JSON.stringify(fillExact([3, 2, 2], 7)) === '[0,1,2]', JSON.stringify(fillExact([3, 2, 2], 4)));
  let linkErr = ''; try { split(['p', 'q', 'r'].map((id) => ({ id, source: 's' })), 1, [{ a: 'p', b: 'q' }, { a: 'q', b: 'r' }]); } catch (e) { linkErr = e.message; }
  check('bench split with pairs: truly unreachable hold-out size throws with the seed/rebalance hint', linkErr.endsWith('; pairs force this, try another --seed or rebalance pairs'), linkErr);
  // greedy per-source quotas fail here (1 + 1 hold-out wanted from sources of [a1][a2a3] and chain b1-b2-b3); the all-groups redraw must find the 2-page group
  const lk = ['a1', 'a2', 'a3', 'b1', 'b2', 'b3'].map((id) => ({ id, source: id[0] })), lkp = [{ a: 'a2', b: 'a3' }, { a: 'b1', b: 'b2' }, { a: 'b2', b: 'b3' }];
  const lkOk = Array.from({ length: 20 }, (_, i) => { try { const r = split(lk, i + 1, lkp), h = lk.filter((p) => r[p.id] === 'holdout').map((p) => p.id); return h.length === 2 && h.join() === 'a2,a3'; } catch { return false; } });
  check('bench split with pairs: quota dead end falls back to a redraw over all groups -> exactly 2 hold-out pages, a whole linked group (seeds 1..20)', lkOk.every(Boolean), lkOk.join());
  const T = { holdoutExact: 0.7, holdoutMin: 0.5, beatMajority: true, minHoldoutPairs: 5, minSelfN: 6, pairAgree: 0.8, flipMax: 0.25 }, okPw = { pairs: 5, consistent: 5, agree: 1, flipRate: 0 };
  const jr = (pairs) => pairs.map(([owner, critic]) => ({ owner, critic })), jq = (pairs, pw, self, flip = 0) => judgeCalibration(agreement(jr(pairs)), pairs.map((x) => x[0]), pw, self, T, flip);
  const pairs66 = [['weak', 'weak'], ['weak', 'weak'], ['weak', 'weak'], ['weak', 'weak'], ['weak', 'weak'], ['weak', 'weak'], ['acceptable', 'excellent'], ['acceptable', 'excellent'], ['acceptable', 'excellent']];
  const j1 = jq(pairs66, okPw, { n: 0, agree: null });
  check('bench judge: 6 of 9 correct with majority 6 does not beat the majority class (counts, not rounded rates)', j1.failed.some((x) => x.includes('does not beat the majority-class rate')), JSON.stringify(j1.failed));
  const five = ['a', 'a', 'a', 'a', 'a'].map((owner, i) => ({ owner, ab: 'first', ba: i < 3 ? 'first' : 'second' })), pwF = pairSummary(five), j2 = jq([['weak', 'weak'], ['acceptable', 'acceptable'], ['excellent', 'excellent']], pwF, { n: 0, agree: null }, 0.25);
  check('bench judge: 5 hold-out pairs, 3 flips + 2 consistent agreeing, flip rate 0.25 -> uncalibrated with the consistent-pair floor message', pwF.pairs === 5 && pwF.consistent === 2 && j2.status === 'uncalibrated' && j2.failed.includes('only 2 consistent hold-out pairs (of 5); need >=5'), JSON.stringify([pwF, j2]));
  const six = [['weak', 'weak'], ['weak', 'weak'], ['acceptable', 'acceptable'], ['acceptable', 'weak'], ['excellent', 'excellent'], ['excellent', 'acceptable']];
  check('bench judge: self-consistency lowers the 0.70 bar only when n >= 6 (n=2 agree 0.5 does not)', jq(six, okPw, { n: 6, agree: 0.6 }).status === 'calibrated' && jq(six, okPw, { n: 2, agree: 0.5 }).failed.some((x) => x.includes('< 70%')), JSON.stringify([jq(six, okPw, { n: 6, agree: 0.6 }), jq(six, okPw, { n: 2, agree: 0.5 })]));

  const man = { version: 1, pages: [{ id: 'c01' }, { id: 'c02' }], pairs: [{ id: 'p01', a: 'c01', b: 'c02' }], repeats: ['c01'] };
  const good = { corpus: 1, pages: { c01: { label: 'weak', reason: 'x', at: 't' } }, pairs: { p01: { pick: 'tie', left: 'c02' } }, repeats: { c01: { label: 'weak' } } };
  check('bench validateLabels accepts a good file, rejects bad shape', validateLabels(good, man).length === 0 && validateLabels({ ...good, pages: { c01: { label: 'great' } } }, man).length > 0 && validateLabels({ ...good, pairs: { p01: { pick: 'c09', left: 'c02' } } }, man).length > 0
    && validateLabels({ ...good, extra: 1 }, man).length > 0 && validateLabels({ ...good, corpus: 2 }, man).length > 0 && validateLabels(null, man).length > 0 && validateLabels({ ...good, pages: { zz: { label: 'weak' } } }, man).length > 0);

  const repoRoot = resolve(here, '..', '..', '..'), inRepo = join(repoRoot, 'skills', 'website', 'bench', 'x');
  const refused = cli(inRepo, 'jobs', '--run', 'dry');
  check('bench refuses a BENCH_DIR inside the repo -> 2', refused.status === 2 && /inside the ~\/\.claude repo/.test(refused.stderr) && benchDirError(tmp('bench-ok-'), [repoRoot]) === null && benchDirError(inRepo, [repoRoot]) !== null, `exit ${refused.status} ${refused.stderr.slice(0, 200)}`);

  const B = tmp('bench-dir-');
  for (const id of ids) { const d = join(B, 'runs', 'dry', id); mkdirSync(d, { recursive: true }); for (const v of ['desktop', 'mobile']) writeFileSync(join(d, `${v}-1.png`), 'x'); }
  const dry = cli(B, 'jobs', '--run', 'dry');
  check('bench jobs --run dry lists 12 jobs', dry.status === 0 && /12 pending of 12/.test(dry.stdout), `exit ${dry.status} ${dry.stdout.slice(0, 120)}${dry.stderr.slice(0, 200)}`);
  unlinkSync(join(B, 'runs', 'dry', 'b01', 'mobile-1.png'));
  const skip = cli(B, 'jobs', '--run', 'dry');
  check('bench jobs: a page with no tiles for one view is skipped with a warning', skip.status === 0 && /11 pending of 11/.test(skip.stdout) && /skipped b01/.test(skip.stderr), `exit ${skip.status} ${skip.stdout.slice(0, 120)}${skip.stderr.slice(0, 200)}`);

  // score: one invalid critic -> 1 listing the file; then a valid one -> exactly one record line
  const run = join(B, 'runs', 'sc'), recs = join(B, 'records.jsonl');
  cli(B, 'jobs', '--run', 'sc', '--briefs', 'b01');
  const critic = { round: 1, contract: 2, ...sc(9), signature: { score: 4, brief_ok: true, evidence: ['a', 'b', 'c', 'd', 'e'] },
    mn10: { first_screen: 'pass', reach_flow: 'pass', native_patterns: 'pass', type_composition: 'pass', motion_gesture: 'pass', signature_moment: 'pass' }, findings: [{ route: '/', tree: 'both', section: 'hero', tell: 'S01', fix: 'x' }] };
  const noTypo = structuredClone(critic); delete noTypo.scores.typography;
  writeFileSync(join(run, 'b01.critic.json'), JSON.stringify(noTypo));
  const args = ['score', '--run', 'sc', '--briefs', 'b01', '--critic', 'c', '--effort', 'high', '--generator', 'g', '--records', recs];
  const inv = cli(B, ...args);
  check('bench score: invalid critic -> 1, lists the file, no record', inv.status === 1 && inv.stderr.includes('b01.critic.json') && !existsSync(recs), `exit ${inv.status} ${inv.stderr.slice(0, 200)}`);
  writeFileSync(join(run, 'b01.critic.json'), JSON.stringify(critic));
  const okS = cli(B, ...args), lines = existsSync(recs) ? readFileSync(recs, 'utf8').split('\n').filter(Boolean) : [];
  check('bench score: valid critic -> 0 and one record line', okS.status === 0 && lines.length === 1 && JSON.parse(lines[0]).pages.b01.verdict === 'excellent' && JSON.parse(lines[0]).key.contract === 2 && JSON.parse(lines[0]).key.verdictVersion === 1, `exit ${okS.status} ${okS.stderr.slice(0, 200)} lines ${lines.length}`);

  const dup = cli(B, ...args), lines2 = readFileSync(recs, 'utf8').split('\n').filter(Boolean);
  check('bench score: a run name already recorded -> 1, no second record', dup.status === 1 && /already in/.test(dup.stderr) && lines2.length === 1, `exit ${dup.status} ${dup.stderr.slice(0, 200)} lines ${lines2.length}`);
  const urlOnly = cli(tmp('bench-url-'), 'capture', '--corpus', '--url', 'http://127.0.0.1:9/');
  check('bench capture --url without --only -> 2 (usage, before any browser)', urlOnly.status === 2 && /--url needs --only/.test(urlOnly.stderr), `exit ${urlOnly.status} ${urlOnly.stderr.slice(0, 200)}`);
  const badRun = cli(tmp('bench-badrun-'), 'capture', '--run', '../x');
  check('bench capture: bad --run name -> 2', badRun.status === 2 && /bad --run name/.test(badRun.stderr), `exit ${badRun.status} ${badRun.stderr.slice(0, 200)}`);

  // ---- tiny fake corpus (no browser): pages d1,d2 dev; h1-h4 hold-out; pair pd (dev), ph..ph5 (5 hold-out); tile counts differ per page
  const tc = { d1: [2, 1], d2: [3, 1], h1: [2, 1], h2: [2, 1], h3: [1, 1], h4: [1, 1] }, shaOf = (t) => createHash('sha256').update(t).digest('hex');
  const fake = (B) => {
    const pagesF = Object.entries(tc).map(([id, [nd, nm]]) => {
      const sha = { desktop: [], mobile: [] };
      for (const [v, n] of [['desktop', nd], ['mobile', nm]]) for (let i = 1; i <= n; i++) { const t = `${id}-${v}-${i}`; mkdirSync(join(B, 'corpus', id), { recursive: true }); writeFileSync(join(B, 'corpus', id, `${v}-${i}.png`), t); sha[v].push(shaOf(t)); }
      return { id, source: 'x', what: `page ${id}`, split: id[0] === 'd' ? 'dev' : 'holdout', sha };
    });
    const dir = tmp('bench-fake-'), corpus = join(dir, 'corpus.json'), labels = join(dir, 'labels.json');
    writeFileSync(corpus, JSON.stringify({ version: 1, seed: 1, pages: pagesF, pairs: [{ id: 'pd', a: 'd1', b: 'd2' }, { id: 'ph', a: 'h1', b: 'h2' }, { id: 'ph2', a: 'h1', b: 'h3' }, { id: 'ph3', a: 'h2', b: 'h3' }, { id: 'ph4', a: 'h1', b: 'h4' }, { id: 'ph5', a: 'h2', b: 'h4' }], repeats: ['h1', 'd1'], variance: [] }));
    writeFileSync(labels, JSON.stringify({ corpus: 1, pages: { d1: { label: 'excellent' }, d2: { label: 'weak' }, h1: { label: 'excellent' }, h2: { label: 'weak' }, h3: { label: 'acceptable' }, h4: { label: 'acceptable' } }, pairs: { pd: { pick: 'd1', left: 'd1' }, ph: { pick: 'h1', left: 'h1' }, ph2: { pick: 'h1', left: 'h1' }, ph3: { pick: 'h3', left: 'h2' }, ph4: { pick: 'h1', left: 'h1' }, ph5: { pick: 'h4', left: 'h2' } }, repeats: { h1: { label: 'excellent' }, d1: { label: 'weak' } } })); // the DEV repeat d1 disagrees with its page label
    return { corpus, labels, dir };
  };
  const F = fake(B), corpusArgs = ['--corpus', F.corpus];

  // jobs --calib: pair jobs carry first/second tile lists and both context lines; a page missing one listed tile is skipped
  const jc = cli(B, 'jobs', '--calib', 'jb', ...corpusArgs), pj = JSON.parse(readFileSync(join(B, 'calib', 'jb', 'jobs.json'), 'utf8')).filter((j) => j.kind === 'pair');
  const ab = pj.find((j) => j.id === 'pd-AB'), ba = pj.find((j) => j.id === 'pd-BA');
  check('bench jobs --calib: pair job has first/second split by tile count, both context lines, inputs = first then second', jc.status === 0 && pj.length === 12 && ab?.first.length === 3 && ab.second.length === 4 && ba?.first.length === 4 && ba.second.length === 3
    && ab.firstWhat === 'page d1' && ab.secondWhat === 'page d2' && ba.firstWhat === 'page d2' && JSON.stringify(ab.inputs) === JSON.stringify([...ab.first, ...ab.second]) && ab.pair === 'pd', `exit ${jc.status} ${jc.stderr.slice(0, 200)} ${JSON.stringify(ab)?.slice(0, 200)}`);
  unlinkSync(join(B, 'corpus', 'd2', 'desktop-3.png'));
  const jc2 = cli(B, 'jobs', '--calib', 'jb2', ...corpusArgs), ids2 = JSON.parse(readFileSync(join(B, 'calib', 'jb2', 'jobs.json'), 'utf8')).map((j) => j.id);
  check('bench jobs --calib: a page with one listed tile deleted is skipped (and its pair)', jc2.status === 0 && !ids2.includes('d2') && !ids2.some((i) => i.startsWith('pd-')) && ids2.includes('ph-AB') && /skipped .*d2/.test(jc2.stderr), `exit ${jc2.status} ${ids2.join()} ${jc2.stderr.slice(0, 200)}`);
  writeFileSync(join(B, 'corpus', 'd2', 'desktop-3.png'), 'd2-desktop-3');

  // calib-score end to end. Critic matches the owner on every page; the DEV pair disagrees (critic picks the opposite of the owner in both orders)
  const cj = (n) => ({ ...critic, scores: sc(n).scores }), N = { d1: 9, d2: 3, h1: 9, h2: 3, h3: 7, h4: 7 };
  const seedCal = (Bx) => {
    const d = join(Bx, 'calib', 'cal'); mkdirSync(d, { recursive: true });
    for (const [id, n] of Object.entries(N)) writeFileSync(join(d, `${id}.critic.json`), JSON.stringify(cj(n)));
    const pr = (id, order, winner) => writeFileSync(join(d, `${id}-${order}.json`), JSON.stringify({ pair: id, order, winner, why: 'x' }));
    const pa = (id, w) => { pr(id, 'AB', w === 'a' ? 'first' : 'second'); pr(id, 'BA', w === 'a' ? 'second' : 'first'); };
    pa('ph', 'a'); pa('ph2', 'a'); pa('ph3', 'b'); pa('ph4', 'a'); pa('ph5', 'b'); pa('pd', 'b');
    return d;
  };
  // the hold-out touch ledger lives in BENCH_DIR, so every test that touches the hold-out past round 2 needs a fresh BENCH_DIR
  const cal = seedCal(B), fresh = () => { const Bx = tmp('bench-dir-'); return { Bx, Fx: fake(Bx), cal: seedCal(Bx) }; };
  const csx = (Bx, Fx, split, out, ...more) => cli(Bx, 'calib-score', '--calib', 'cal', '--critic', 'c', '--effort', 'high', '--split', split, '--labels', Fx.labels, '--corpus', Fx.corpus, '--out', out, ...more);
  const outD = tmp('bench-out-'), cs = (split, out = outD, ...more) => cli(B, 'calib-score', '--calib', 'cal', '--critic', 'c', '--effort', 'high', '--split', split, '--labels', F.labels, ...corpusArgs, '--out', out, ...more);
  const calOf = (d = outD) => { try { return JSON.parse(readFileSync(join(d, 'CALIBRATION.json'), 'utf8')); } catch { return null; } }; // null, not a throw: one regression must not abort the later checks
  const rH = cs('holdout'), calH = calOf(), stH = calH?.status, rA = cs('all'), calA = calOf(), stA = calA?.status;
  check('bench calib-score: owner self-consistency uses ALL repeats (dev + hold-out) even under --split holdout', calH?.selfConsistency?.n === 2 && calH.selfConsistency.agree === 0.5, JSON.stringify(calH?.selfConsistency));
  check('bench calib-score: --split all and --split holdout give the SAME status (dev pair disagreement ignored)', rH.status === 0 && rA.status === 0 && stH === 'calibrated' && stA === stH && calH?.holdoutPairwise?.pairs === 5 && calH?.flipRateAll?.rate === 0 && /hold-out pairs: n=5/.test(rA.stdout), `holdout ${rH.status} ${stH} ${rH.stderr.slice(0, 200)} | all ${rA.status} ${stA} ${rA.stderr.slice(0, 200)}`);
  const before = readFileSync(join(outD, 'CALIBRATION.json'), 'utf8'), rD = cs('dev');
  const histOk = calOf()?.round === 2 && calOf()?.holdoutTouches === 2;
  check('bench calib-score --split dev: CALIBRATION file untouched (no round), result in BENCH_DIR/calibration-dev.json', histOk && rD.status === 0 && readFileSync(join(outD, 'CALIBRATION.json'), 'utf8') === before && (() => { try { return JSON.parse(readFileSync(join(B, 'calibration-dev.json'), 'utf8')).round === 2; } catch { return false; } })() && /split dev/.test(rD.stdout), `exit ${rD.status} ${rD.stderr.slice(0, 200)} ${rD.stdout.slice(0, 120)}`);
  const rF = cs('holdout');
  check('bench calib-score: hold-out already used 2 rounds -> 2 (plan F7), CALIBRATION untouched; --split dev still allowed', rF.status === 2 && /hold-out used 2 rounds; ship as uncalibrated per plan F7/.test(rF.stderr) && readFileSync(join(outD, 'CALIBRATION.json'), 'utf8') === before && cs('dev').status === 0, `exit ${rF.status} ${rF.stderr.slice(0, 200)}`);
  // fewer than 5 hold-out pairs -> uncalibrated with the explicit message (corpus minus ph4/ph5)
  const F2 = fresh(), c5 = JSON.parse(readFileSync(F2.Fx.corpus, 'utf8')), l5 = JSON.parse(readFileSync(F2.Fx.labels, 'utf8')), d5 = tmp('bench-few-');
  c5.pairs = c5.pairs.filter((p) => !['ph4', 'ph5'].includes(p.id)); delete l5.pairs.ph4; delete l5.pairs.ph5;
  writeFileSync(join(d5, 'corpus.json'), JSON.stringify(c5)); writeFileSync(join(d5, 'labels.json'), JSON.stringify(l5));
  const o5 = tmp('bench-out5-'), r5 = cli(F2.Bx, 'calib-score', '--calib', 'cal', '--critic', 'c', '--effort', 'high', '--split', 'holdout', '--labels', join(d5, 'labels.json'), '--corpus', join(d5, 'corpus.json'), '--out', o5), cal5 = calOf(o5);
  check('bench calib-score: fewer than 5 hold-out pairs -> uncalibrated, "only 3 consistent hold-out pairs (of 3); need >=5"', r5.status === 0 && cal5?.status === 'uncalibrated' && cal5.failed.some((x) => x === 'only 3 consistent hold-out pairs (of 3); need >=5') && cal5.threshold.minHoldoutPairs === 5, `exit ${r5.status} ${JSON.stringify(cal5?.failed)} ${r5.stderr.slice(0, 200)}`);
  writeFileSync(join(F2.cal, 'ph-AB.json'), JSON.stringify({ pair: 'pd', order: 'AB', winner: 'first' }));
  const rW = csx(F2.Bx, F2.Fx, 'holdout', tmp('bench-outw-'));
  check('bench calib-score: a pair answer with the wrong pair id/order is invalid -> 1', rW.status === 1 && /ph-AB\.json: pair\/order must be/.test(rW.stderr), `exit ${rW.status} ${rW.stderr.slice(0, 200)}`);

  // hold-out touch ledger (BENCH_DIR): two touched runs with different --out dirs, the third is refused
  const F3 = fresh(), t1 = csx(F3.Bx, F3.Fx, 'holdout', tmp('bench-t1-')), t2 = csx(F3.Bx, F3.Fx, 'holdout', tmp('bench-t2-')), t3 = csx(F3.Bx, F3.Fx, 'holdout', tmp('bench-t3-'));
  check('bench calib-score: hold-out touches are counted in BENCH_DIR, so a changed --out cannot reset them (third touched run -> 2)', t1.status === 0 && t2.status === 0 && t3.status === 2 && /hold-out used 2 rounds/.test(t3.stderr), `${t1.status} ${t2.status} ${t3.status} ${t3.stderr.slice(0, 120)}`);
  // the ledger is keyed by hold-out content: a corpus version bump with identical hold-out pages and shas still counts the prior touches
  const F5 = fresh(), v2 = (Fx) => { const d = tmp('bench-v2-'), c = JSON.parse(readFileSync(Fx.corpus, 'utf8')), l = JSON.parse(readFileSync(Fx.labels, 'utf8')); c.version = 2; l.corpus = 2; writeFileSync(join(d, 'corpus.json'), JSON.stringify(c)); writeFileSync(join(d, 'labels.json'), JSON.stringify(l)); return { corpus: join(d, 'corpus.json'), labels: join(d, 'labels.json') }; };
  const u1 = csx(F5.Bx, F5.Fx, 'holdout', tmp('bench-u1-')), u2 = csx(F5.Bx, F5.Fx, 'holdout', tmp('bench-u2-')), u3 = csx(F5.Bx, v2(F5.Fx), 'holdout', tmp('bench-u3-'));
  check('bench calib-score: bumping the corpus version with identical hold-out pages and shas still counts the prior touches (third run refused)', u1.status === 0 && u2.status === 0 && u3.status === 2 && /hold-out used 2 rounds/.test(u3.stderr), `${u1.status} ${u2.status} ${u3.status} ${u3.stderr.slice(0, 120)}`);
  // the hold-out budget is per hold-out content (holdoutKey): a CALIBRATION.json with the same key counts even with no ledger and a bumped version; changed tile content is a new hold-out
  const hk = (c) => shaOf(JSON.stringify(c.pages.filter((p) => p.split === 'holdout').sort((x, y) => (x.id < y.id ? -1 : x.id > y.id ? 1 : 0)).map((p) => [p.id, p.sha?.desktop ?? [], p.sha?.mobile ?? []])));
  const F6 = fresh(), o6 = tmp('bench-o6-'), v6 = v2(F6.Fx); writeFileSync(join(o6, 'CALIBRATION.json'), JSON.stringify({ id: 'cal-old', corpus: 1, holdoutKey: hk(JSON.parse(readFileSync(v6.corpus, 'utf8'))), holdoutTouches: 2, round: 2 }));
  const r6 = csx(F6.Bx, v6, 'holdout', o6);
  const F6b = fresh(), o6b = tmp('bench-o6b-'), c6b = JSON.parse(readFileSync(F6b.Fx.corpus, 'utf8')); writeFileSync(join(o6b, 'CALIBRATION.json'), JSON.stringify({ id: 'cal-old', corpus: 1, holdoutKey: hk(c6b), holdoutTouches: 2, round: 2 }));
  writeFileSync(join(F6b.Bx, 'corpus', 'h3', 'desktop-1.png'), 'h3-desktop-1-new'); c6b.pages.find((p) => p.id === 'h3').sha.desktop = [shaOf('h3-desktop-1-new')]; writeFileSync(F6b.Fx.corpus, JSON.stringify(c6b));
  const r6b = csx(F6b.Bx, F6b.Fx, 'holdout', o6b);
  check('bench calib-score: same hold-out content (holdoutKey) with no ledger and a bumped version is still refused at 2 touches; a changed hold-out tile sha is a new hold-out, not refused', r6.status === 2 && /hold-out used 2 rounds/.test(r6.stderr) && r6b.status === 0 && calOf(o6b)?.holdoutTouches === 1 && calOf(o6b)?.round === 1 && calOf(o6b)?.holdoutKey === hk(c6b), `${r6.status} ${r6.stderr.slice(0, 100)} | ${r6b.status} ${JSON.stringify(calOf(o6b))?.slice(0, 160)} ${r6b.stderr.slice(0, 100)}`);
  // an unparseable, non-object or non-integer-valued ledger is refused, never treated as empty
  const F7 = fresh(), bl = [];
  const hx = 'a'.repeat(64);
  for (const junk of ['{nope', 'null', '[]', '7', `{"${hx}":"x"}`, `{"${hx}":-1}`, `{"${hx}":1.5}`]) { writeFileSync(join(F7.Bx, 'holdout-touches.json'), junk); const r = csx(F7.Bx, F7.Fx, 'holdout', tmp('bench-o7-')); bl.push(r.status === 2 && /holdout-touches.json is unreadable .*(fix or delete it knowingly|fix it by hand \(deleting resets)/.test(r.stderr)); }
  check('bench calib-score: an unreadable / non-object / non-integer touch ledger -> 2, not an empty ledger', bl.every(Boolean), bl.join());
  // an older version-keyed ledger is refused with a migration hint naming the current hold-out key and a count never below what was spent, on --split dev too
  const k7 = hk(JSON.parse(readFileSync(F7.Fx.corpus, 'utf8'))), L7 = join(F7.Bx, 'holdout-touches.json'), setOf = (k, n) => `set "${k}": ${n} in `;
  writeFileSync(L7, '{"1":2}');
  const mh = csx(F7.Bx, F7.Fx, 'holdout', tmp('bench-o7-')), md = csx(F7.Bx, F7.Fx, 'dev', tmp('bench-o7-'));
  check('bench calib-score: an older version-keyed ledger -> 2 with a migration hint for <holdoutKey>: 2, also for --split dev, ledger left as is', mh.status === 2 && mh.stderr.includes(setOf(k7, 2)) && md.status === 2 && md.stderr.includes(setOf(k7, 2)) && readFileSync(L7, 'utf8') === '{"1":2}', `${mh.status} ${md.status} ${mh.stderr.slice(0, 300)}`);
  // version keys cannot be told apart, so they are summed; numeric strings count; a matching valid CALIBRATION.json count is included
  const hs = [];
  for (const [junk, prevCal, n] of [['{"1":1,"2":1}', null, 2], ['{"1":"2"}', null, 2], ['{"1":1}', { holdoutKey: k7, holdoutTouches: 2 }, 2], ['{"1":1}', { holdoutTouches: 2 }, 2]]) { writeFileSync(L7, junk); const o = tmp('bench-o7-'); if (prevCal) writeFileSync(join(o, 'CALIBRATION.json'), JSON.stringify(prevCal)); const r = csx(F7.Bx, F7.Fx, 'holdout', o); hs.push(r.status === 2 && r.stderr.includes(setOf(k7, n))); }
  check('bench calib-score: the ledger hint sums version keys, coerces numeric strings and includes a matching or legacy CALIBRATION.json count', hs.every(Boolean), hs.join());
  // nothing spent: a zero-count older ledger gets no "resets the budget" warning
  writeFileSync(L7, '{"1":0}'); const z7 = csx(F7.Bx, F7.Fx, 'holdout', tmp('bench-o7-'));
  const oz = tmp('bench-o7-'); writeFileSync(join(oz, 'CALIBRATION.json'), JSON.stringify({ holdoutTouches: 0 })); writeFileSync(L7, '{}'); const z8 = csx(F7.Bx, F7.Fx, 'holdout', oz);
  writeFileSync(L7, JSON.stringify({ 1: 0, ['b'.repeat(64)]: 2 })); const z9 = csx(F7.Bx, F7.Fx, 'holdout', tmp('bench-o7-'));
  check('bench calib-score: a zero-count older ledger or legacy output -> 2, "fix or delete it knowingly", no reset warning; another hold-out\'s spent rounds keep the warning', z7.status === 2 && /fix or delete it knowingly/.test(z7.stderr) && !/resets/.test(z7.stderr) && z8.status === 2 && /CALIBRATION\.json has an unreadable[^\n]*fix or delete it knowingly/.test(z8.stderr) && !/resets/.test(z8.stderr) && z9.status === 2 && /resets/.test(z9.stderr), `${z7.status} ${z8.status} ${z9.status} ${z8.stderr.slice(0, 200)} ${z9.stderr.slice(0, 200)}`);
  // following the hint, exactly as printed, keeps the budget: the next hold-out run is refused at 2 rounds
  writeFileSync(L7, '{"1":2}'); const hm = /set "([0-9a-f]{64})": (\d+) in /.exec(csx(F7.Bx, F7.Fx, 'holdout', tmp('bench-o7-')).stderr); if (hm) writeFileSync(L7, JSON.stringify({ [hm[1]]: Number(hm[2]) })); const rt = csx(F7.Bx, F7.Fx, 'holdout', tmp('bench-o7-'));
  check('bench calib-score: following the migration hint, the next hold-out run is refused at 2 rounds', !!hm && rt.status === 2 && /hold-out used 2 rounds/.test(rt.stderr), `${!!hm} ${rt.status} ${rt.stderr.slice(0, 200)}`);
  // a legacy CALIBRATION.json never gets a hint below the ledger: when the ledger already holds more, it says so
  const F9 = fresh(), k9 = hk(JSON.parse(readFileSync(F9.Fx.corpus, 'utf8'))), o9 = tmp('bench-o9-'); writeFileSync(join(F9.Bx, 'holdout-touches.json'), JSON.stringify({ [k9]: 2 })); writeFileSync(join(o9, 'CALIBRATION.json'), JSON.stringify({ holdoutTouches: 1 }));
  const r9 = csx(F9.Bx, F9.Fx, 'holdout', o9);
  check('bench calib-score: a legacy CALIBRATION.json with a lower count than the ledger -> 2, "already counts 2", no lowering hint', r9.status === 2 && /already counts 2 round\(s\)/.test(r9.stderr) && !r9.stderr.includes(setOf(k9, 1)), `${r9.status} ${r9.stderr.slice(0, 300)}`);
  // CALIBRATION.json is validated too: junk, junk touches, a non-hex key, or an older file with touches but no holdoutKey must not reset the budget
  const F8 = fresh(), pc = [], k8 = hk(JSON.parse(readFileSync(F8.Fx.corpus, 'utf8')));
  for (const [prevCal, split] of [[{ holdoutKey: k8, holdoutTouches: 'x' }, 'holdout'], [{ holdoutKey: k8, holdoutTouches: null }, 'holdout'], [{ holdoutKey: 'abc', holdoutTouches: 1 }, 'holdout'], [{ holdoutTouches: 2, round: 2 }, 'holdout'], [{ holdoutTouches: 2, round: 2 }, 'dev']]) { const o8 = tmp('bench-o8-'); writeFileSync(join(o8, 'CALIBRATION.json'), JSON.stringify({ id: 'cal-old', corpus: 1, ...prevCal })); const r = csx(F8.Bx, F8.Fx, split, o8); pc.push(r.status === 2 && /unreadable holdoutTouches\/holdoutKey/.test(r.stderr) && !existsSync(join(F8.Bx, 'holdout-touches.json')) && (prevCal.holdoutTouches !== 2 || r.stderr.includes(setOf(k8, 2)))); }
  check('bench calib-score: CALIBRATION.json with junk/null holdoutTouches, a non-hex holdoutKey, or touches without a key -> 2 (also --split dev), nothing written, hint for a legacy count', pc.every(Boolean), pc.join());
  const ju = [];
  for (const [junk, split] of [['{nope', 'holdout'], ['[]', 'holdout'], ['null', 'holdout'], ['{nope', 'dev']]) { const o8 = tmp('bench-o8-'); writeFileSync(join(o8, 'CALIBRATION.json'), junk); const r = csx(F8.Bx, F8.Fx, split, o8); ju.push(r.status === 2 && /CALIBRATION\.json is unreadable \(not a JSON object\)/.test(r.stderr) && !existsSync(join(F8.Bx, 'holdout-touches.json'))); }
  check('bench calib-score: an unparseable or non-object CALIBRATION.json -> 2, never read as "no previous result"', ju.every(Boolean), ju.join());
  // legitimate older outputs still run: a key without touches, or neither field
  const ok8 = [];
  for (const prevCal of [{ holdoutKey: k8 }, {}]) { const o8 = tmp('bench-o8-'); writeFileSync(join(o8, 'CALIBRATION.json'), JSON.stringify({ id: 'cal-old', corpus: 1, ...prevCal })); const Fk = fresh(), r = csx(Fk.Bx, Fk.Fx, 'holdout', o8); ok8.push(r.status === 0 && calOf(o8)?.holdoutTouches === 1); }
  check('bench calib-score: a CALIBRATION.json with a holdoutKey but no holdoutTouches, or with neither, still runs (1 touch)', ok8.every(Boolean), ok8.join());
  // outside-split pair files are validated like in-split ones: an invalid one is skipped with a warning, and the flip rate says how many pairs it covers
  const F4 = fresh(); writeFileSync(join(F4.cal, 'pd-AB.json'), JSON.stringify({ pair: 'ph', order: 'AB', winner: 'first' }));
  const o4 = tmp('bench-w4-'), w4 = csx(F4.Bx, F4.Fx, 'holdout', o4), cal4 = calOf(o4);
  check('bench calib-score: a touched run with partial pair coverage -> 2 before anything is written (no CALIBRATION.json, no ledger, no round spent); a full run reports flipRateAll n/nDev/nHoldout', w4.status === 2 && /flip rate needs every pair; 5 of 6 scored\. Score all pairs into --calib cal first \(no round spent\)\n  pd-AB\.json: invalid pair\/order\/winner/.test(w4.stderr) && cal4 === null && !existsSync(join(F4.Bx, 'holdout-touches.json')) && !existsSync(join(F4.Bx, 'calibration-dev.json')) && calH?.warnings?.length === 0 && calH.flipRateAll.nDev === 1 && calH.flipRateAll.nHoldout === 5, `${w4.status} ${w4.stderr.slice(0, 160)}`);
  // label problems are exit 2 before any output check: an unlabelled repeat, an unlabelled pair; score with an empty --briefs match
  const lR = JSON.parse(readFileSync(F.labels, 'utf8')), lP = JSON.parse(readFileSync(F.labels, 'utf8')), lrd = tmp('bench-lr-'); delete lR.repeats.d1; delete lP.pairs.pd;
  writeFileSync(join(lrd, 'r.json'), JSON.stringify(lR)); writeFileSync(join(lrd, 'p.json'), JSON.stringify(lP));
  const uR = cli(B, 'calib-score', '--calib', 'cal', '--critic', 'c', '--effort', 'high', '--split', 'dev', '--labels', join(lrd, 'r.json'), ...corpusArgs, '--out', tmp('bench-ur-')), uP = cli(B, 'calib-score', '--calib', 'cal', '--critic', 'c', '--effort', 'high', '--split', 'dev', '--labels', join(lrd, 'p.json'), ...corpusArgs, '--out', tmp('bench-up-'));
  check('bench calib-score: an unlabelled corpus repeat or pair -> 2 (a label problem)', uR.status === 2 && /unlabelled repeats: d1/.test(uR.stderr) && uP.status === 2 && /unlabelled pairs: pd/.test(uP.stderr), `${uR.status} ${uR.stderr.slice(0, 100)} | ${uP.status} ${uP.stderr.slice(0, 100)}`);
  const nb = cli(B, 'score', '--run', 'sc', '--briefs', 'b99', '--critic', 'c', '--effort', 'high', '--generator', 'g', '--records', recs);
  check('bench score: a --briefs id not in briefs.json -> 2', nb.status === 2 && /score: unknown brief id\(s\): b99/.test(nb.stderr), `${nb.status} ${nb.stderr.slice(0, 120)}`);
  // a dev run with an invalid outside-split pair file still runs, and says so: skipped file + partial flip coverage
  const F4d = fresh(); writeFileSync(join(F4d.cal, 'ph-AB.json'), JSON.stringify({ pair: 'pd', order: 'AB', winner: 'first' }));
  const w4d = csx(F4d.Bx, F4d.Fx, 'dev', tmp('bench-w4d-'));
  check('bench calib-score: a --split dev run with an invalid outside-split pair warns (file skipped, flip rate covers 5 of 6) and exits 0', w4d.status === 0 && /WARNING: ph-AB\.json: invalid pair\/order\/winner/.test(w4d.stdout) && /WARNING: flip rate covers 5 of 6 pairs/.test(w4d.stdout), `${w4d.status} ${w4d.stdout.slice(-240)} ${w4d.stderr.slice(0, 120)}`);
  const ne = cli(B, 'jobs', '--run', 'ne', '--briefs', 'b07-b06');
  check('bench jobs: a --briefs selection matching no brief -> 2 before anything is written', ne.status === 2 && /selects no brief/.test(ne.stderr) && !existsSync(join(B, 'runs', 'ne')), `${ne.status} ${ne.stderr.slice(0, 120)}`);
  const nj = cli(B, 'jobs', '--run', 'nj', '--briefs', 'b99');
  check('bench jobs: a --briefs id not in briefs.json -> 2 before anything is written', nj.status === 2 && /jobs: unknown brief id\(s\): b99/.test(nj.stderr) && !existsSync(join(B, 'runs', 'nj')), `${nj.status} ${nj.stderr.slice(0, 120)}`);
  const unc = compare(rec('H', base), { ...rec('K', base), calibrated: false }, [r1, r2]), uncN = unc.rows.filter((r) => r.floor > 0 && r.call !== 'uncalibrated, not evidence').length, flr = unc.rows.filter((r) => r.floor > 0).length;
  const noPair = compare(rec('H', base), rec('K', base), []);
  check('bench compare: the false-flag count counts only rows that can flag (uncalibrated and no-floor rows excluded)', uncN > 0 && uncN < flr && (unc.warnings.find((w) => w.includes('aggregate comparisons')) ?? '').startsWith(`${uncN} aggregate comparisons`) && !noPair.warnings.some((w) => w.includes('aggregate comparisons')), JSON.stringify([uncN, flr, unc.warnings]));
  const nco = cli(B, 'calib-score', '--calib', 'cal', '--critic', 'c', '--effort', 'high', '--split', 'dev', '--labels', F.labels, ...corpusArgs);
  check('bench calib-score: --corpus without --out -> 2 (fixtures never overwrite CALIBRATION.json)', nco.status === 2 && /--corpus needs --out/.test(nco.stderr), `${nco.status} ${nco.stderr.slice(0, 120)}`);

  // a pair across splits is refused by jobs and calib-score (exit 2); bare --out and a missing --corpus file are usage errors (exit 2)
  const cx = JSON.parse(readFileSync(F.corpus, 'utf8')), dx = tmp('bench-cross-'); cx.pairs.push({ id: 'px', a: 'd1', b: 'h1' }); writeFileSync(join(dx, 'corpus.json'), JSON.stringify(cx));
  const xj = cli(B, 'jobs', '--calib', 'jx', '--corpus', join(dx, 'corpus.json')), xc = cli(B, 'calib-score', '--calib', 'cal', '--critic', 'c', '--effort', 'high', '--split', 'dev', '--labels', F.labels, '--corpus', join(dx, 'corpus.json'), '--out', tmp('bench-outx-'));
  check('bench jobs / calib-score: a pair whose pages are in different splits -> 2', xj.status === 2 && /px/.test(xj.stderr) && xc.status === 2 && /px/.test(xc.stderr) && crossSplitPairs(cx).join() === 'px' && crossSplitPairs(JSON.parse(readFileSync(F.corpus, 'utf8'))).length === 0, `${xj.status} ${xj.stderr.slice(0, 120)} | ${xc.status} ${xc.stderr.slice(0, 120)}`);
  const bo = cli(B, 'calib-score', '--calib', 'cal', '--critic', 'c', '--effort', 'high', '--out'), nc = cli(B, 'jobs', '--calib', 'jn', '--corpus', join(dx, 'nope.json')), nc2 = cli(B, 'split', '--seed', '1', '--corpus', join(dx, 'nope.json'));
  check('bench: bare --out -> 2; --corpus pointing at a missing file -> 2 with a message, no stack (jobs and split)', bo.status === 2 && /--out needs/.test(bo.stderr) && nc.status === 2 && /is not a file/.test(nc.stderr) && !/\n\s+at /.test(nc.stderr) && nc2.status === 2 && /is not a file/.test(nc2.stderr), `${bo.status} ${bo.stderr.slice(0, 100)} | ${nc.status} ${nc.stderr.slice(0, 100)} | ${nc2.status}`);
  // label refuses to start when tiles are missing or changed (pure check, no server)
  const tmm = tileMismatches(JSON.parse(readFileSync(F.corpus, 'utf8')), B);
  writeFileSync(join(B, 'corpus', 'h3', 'desktop-1.png'), 'tampered');
  const tmm2 = tileMismatches(JSON.parse(readFileSync(F.corpus, 'utf8')), B), lab = cli(B, 'label', '--corpus', F.corpus, '--no-open');
  writeFileSync(join(B, 'corpus', 'h3', 'desktop-1.png'), 'h3-desktop-1');
  check('bench label: tileMismatches lists pages with missing/changed tiles; the label command exits 2 on them', tmm.length === 0 && tmm2.join() === 'h3' && lab.status === 2 && /refusing to start.*h3/.test(lab.stderr), `${tmm} | ${tmm2} | ${lab.status} ${lab.stderr.slice(0, 160)}`);

  // capture refusals that need no browser: --url on a local-source page, a labelled pair member
  const fakeLocal = tmp('bench-loc-'), lc = join(fakeLocal, 'corpus.json'), man0 = JSON.parse(readFileSync(F.corpus, 'utf8'));
  man0.pages[0].local = { run: 'r', id: 'b01' }; writeFileSync(lc, JSON.stringify(man0));
  const rL = cli(B, 'capture', '--corpus', lc, '--only', 'd1', '--url', 'http://127.0.0.1:9/');
  writeFileSync(join(fakeLocal, 'l2.json'), JSON.stringify({ corpus: 1, pages: {}, repeats: {}, pairs: { pd: { pick: 'tie', left: 'd1' } } }));
  const rP2 = cli(B, 'capture', '--corpus', F.corpus, '--only', 'd2', '--labels', join(fakeLocal, 'l2.json'));
  check('bench capture: --url on a local page -> 2; a page in a labelled pair is locked -> 2', rL.status === 2 && /local source/.test(rL.stderr) && rP2.status === 2 && /refusing to re-capture.*d2/.test(rP2.stderr), `${rL.status} ${rL.stderr.slice(0, 100)} | ${rP2.status} ${rP2.stderr.slice(0, 100)}`);

  // capture: every tile is a FULL viewport clip (IHDR dims). Fixture: desktop page 3000px (not a multiple of 900) -> k=4 tiles of 1440x900; mobile page 900px -> k=2 tiles of 780x1688.
  const cb = tmp('bench-cap-'), d0 = join(cb, 'runs', 't', 'b00'), src = join(fx, 'bench', 'b00');
  mkdirSync(d0, { recursive: true }); for (const f of ['desktop.html', 'mobile.html']) copyFileSync(join(src, f), join(d0, f));
  const tall = (h) => `<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><div style="height:${h}px;background:linear-gradient(#fff,#888)"></div>`;
  for (const [id, hd, hm] of [['b01', 300, 300], ['b02', 6000, 3000]]) { const d = join(cb, 'runs', 't', id); mkdirSync(d, { recursive: true }); writeFileSync(join(d, "desktop.html"), tall(hd)); writeFileSync(join(d, "mobile.html"), tall(hm)); } // b01 shorter than one screen (k=1); b02 desktop >4 screens (k capped at 4)
  const cap = cli(cb, 'capture', '--run', 't');
  const dims = (f) => { try { const b = readFileSync(join(d0, f)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; } catch { return 'missing'; } };
  const tiles = (v, k, d) => Array.from({ length: k }, (_, i) => dims(`${v}-${i + 1}.png`) === d).every(Boolean) && !existsSync(join(d0, `${v}-${k + 1}.png`));
  const dimsAt = (id, f) => { try { const b = readFileSync(join(cb, 'runs', 't', id, f)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; } catch { return 'missing'; } };
  const tilesAt = (id, v, k, d) => Array.from({ length: k }, (_, i) => dimsAt(id, `${v}-${i + 1}.png`) === d).every(Boolean) && dimsAt(id, `${v}-${k + 1}.png`) === 'missing';
  check('bench capture: page shorter than one screen -> 1 full-size tile per view; page of 6000px -> k capped at 4, all full size', tilesAt('b01', 'desktop', 1, '1440x900') && tilesAt('b01', 'mobile', 1, '780x1688') && tilesAt('b02', 'desktop', 4, '1440x900') && tilesAt('b02', 'mobile', 4, '780x1688'),
    `${['b01', 'b02'].map((id) => [1, 2, 3, 4, 5].map((n) => dimsAt(id, `desktop-${n}.png`) + '/' + dimsAt(id, `mobile-${n}.png`)).join(' ')).join(' || ')}`);
  check('bench capture fixture -> desktop 4 tiles all 1440x900, mobile 2 tiles all 780x1688', cap.status === 0 && tiles('desktop', 4, '1440x900') && tiles('mobile', 2, '780x1688'),
    `exit ${cap.status} ${cap.stderr.slice(0, 300)} ${[1, 2, 3, 4].map((n) => dims(`desktop-${n}.png`))} ${[1, 2, 3].map((n) => dims(`mobile-${n}.png`))}`);

  // capture failure: an unreachable URL leaves sha, capturedAt and urls exactly as they were, and exits 1
  const fc = tmp('bench-fail-'), fcp = join(fc, 'corpus.json'), orig = { version: 1, seed: 1, pages: [{ id: 'z1', source: 'x', what: 'z', split: 'dev', sha: { desktop: ['aa'], mobile: ['bb'] }, capturedAt: '2020-01-01T00:00:00.000Z', urls: { desktop: 'http://old.invalid/', mobile: 'http://old.invalid/' } }], pairs: [], repeats: [], variance: [] };
  writeFileSync(fcp, JSON.stringify(orig));
  const badCap = cli(fc, 'capture', '--corpus', fcp, '--only', 'z1', '--url', 'http://127.0.0.1:9/', '--labels', join(fc, 'none.json'));
  check('bench capture failure (unreachable --url): exit 1, sha/capturedAt/urls unchanged', badCap.status === 1 && JSON.stringify(JSON.parse(readFileSync(fcp, 'utf8'))) === JSON.stringify(orig), `exit ${badCap.status} ${badCap.stderr.slice(0, 200)}`);
}
