#!/usr/bin/env node
// motion-qa: runtime rules R01-R10, optional --capture (one browser session), --signature (report-only).
// Exit 0 = pass, 1 = error findings, 2 = environment problem. Usage: see HELP below.
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const HELP = `node motion-qa.mjs [--base http://localhost:3000] [--routes /,/a] [--capture [dir]] [--signature [selector]]
  [--json] [--gpu] [--preview] [--tools <dir>] [--budget-mobile 170] [--budget-desktop 230]
  R01 hidden text  R02 overflow (also a width sweep: 320/768/1280/1920 desktop tree, 900 mobile tree)  R03 broken img  R04 console/net errors  R05 LoAF>50ms in signature
  R06 moving content w/o pause  R07 video under reduced motion  R08 script gz budget  R09 rAF canvas under reduced motion
  R10 LCP/CLS/INP proxy (Fast 4G + 4x CPU; LCP must be the poster, or an <img> inside the poster wrapper, when a poster video exists)
  --preview sends x-vercel-protection-bypass from VERCEL_AUTOMATION_BYPASS_SECRET.
  Timing rules (R05, R10 timing) are errors only with --gpu (native GPU run); warnings under emulation.
  WebKit contexts run R01-R04/R06 and record unthrottled LCP/INP metrics (engine: webkit, throttled: false) that no rule gates.`;
const argv = process.argv.slice(2);
const flag = n => argv.includes('--' + n);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const die = m => { console.error('motion-qa: ' + m); process.exit(2); };
if (flag('help')) { console.log(HELP); process.exit(0); }

const base = opt('base', 'http://localhost:3000').replace(/\/$/, '');
const tools = opt('tools', path.join(process.env.TEMP || os.tmpdir(), 'website-tools'));
const gpu = flag('gpu'), signature = flag('signature'), sigSel = opt('signature', 'body'), capture = flag('capture');
const capDir = opt('capture', path.join(process.cwd(), '.website', 'capture'));
// Next 16 App Router ships ~140KB gz of framework before site code; budgets leave ~30KB mobile / ~90KB desktop for the site.
const budget = { mobile: +opt('budget-mobile', 170), desktop: +opt('budget-desktop', 230) }; // KB gz, first load (scripts fetched by load + 500ms)
const lazyCap = { mobile: 40, desktop: 180 }; // KB gz after load: TF §9.7 WebGL chunk <=40KB, desktop-only three.js <=180KB
const preview = flag('preview');
const bypass = preview && process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET } : {};
// The bypass secret goes only to the base origin (never extraHTTPHeaders: it would leak to every third party).
// Every context also pins the `tree` cookie: Playwright isMobile still sends a desktop UA and Sec-CH-UA-Mobile ?0.
async function prep(ctx, tree) {
  if (Object.keys(bypass).length) await ctx.route('**/*', r => (new URL(r.request().url()).origin === new URL(base).origin ? r.continue({ headers: { ...r.request().headers(), ...bypass } }) : r.continue()));
  await ctx.addCookies([{ name: 'tree', value: tree, url: base }]);
}
const timingSev = gpu ? 'error' : 'warn';
// R02 culprit: outermost elements whose right edge passes the viewport (skips descendants of one already listed).
const WIDE = () => { const vw = document.documentElement.clientWidth, hit = [];
  for (const e of document.body.querySelectorAll('*')) { if (hit.some(h => h.contains(e))) continue; if (e.getBoundingClientRect().right > vw + 1) hit.push(e); if (hit.length === 3) break; }
  return hit.map(e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ` (right ${Math.round(e.getBoundingClientRect().right)}px)`).join(', '); };

function loadPW() {
  for (const d of [tools, process.cwd()]) { try { return createRequire(path.join(d, 'x.js'))('playwright'); } catch { /* next */ } }
  die(`playwright not found in ./node_modules or ${tools} (run setup.mjs)`);
}
const { chromium, webkit } = loadPW();

async function getRoutes() {
  if (opt('routes')) return opt('routes').split(',');
  try {
    const x = await (await fetch(base + '/sitemap.xml', { headers: bypass })).text();
    const r = [...x.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map(m => { try { return new URL(m[1]).pathname; } catch { return m[1]; } });
    if (r.length) return [...new Set(r)];
  } catch { /* fall through */ }
  return ['/'];
}

const C = (n, b, w, h, o = {}) => ({ n, b, w, h, tree: w <= 430 || h <= 430 ? 'mobile' : 'desktop', mob: w < 1000, ...o });
let CTX = [
  C('chromium-1440', 'chromium', 1440, 900, { thr: true }),
  C('chromium-390', 'chromium', 390, 844, { thr: true, net: true }),
  C('chromium-390-reduced', 'chromium', 390, 844, { reduced: true }),
  C('chromium-390-nojs', 'chromium', 390, 844, { js: false }),
  C('chromium-844x390-landscape', 'chromium', 844, 390),
  C('webkit-360', 'webkit', 360, 780), C('webkit-390', 'webkit', 390, 844), C('webkit-430', 'webkit', 430, 932),
];
if (signature) CTX = CTX.filter(c => c.thr);

// Runs in the page before any script: perf observers + rAF/draw counters.
function INIT() {
  const w = window; const q = w.__qa = { lcp: null, cls: 0, inp: 0, fi: false, loaf: [], frames: 0, draw: 0, sup: (w.PerformanceObserver && PerformanceObserver.supportedEntryTypes) || [] };
  const ob = (type, fn, x = {}) => { try { new PerformanceObserver(l => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...x }); } catch { /* unsupported */ } };
  ob('largest-contentful-paint', e => { q.lcp = { t: e.startTime, tag: e.element && e.element.tagName, inPoster: !!(e.element && e.element.closest && e.element.closest('[data-loop-poster],[class*="poster"]')) }; });
  ob('layout-shift', e => { if (!e.hadRecentInput) q.cls += e.value; });
  ob('event', e => { q.inp = Math.max(q.inp, e.duration); }, { durationThreshold: 16 });
  ob('first-input', () => { q.fi = true; }); // proves the interaction registered, so inp 0 means fast, not unseen
  ob('long-animation-frame', e => q.loaf.push({ s: e.startTime, d: e.duration }));
  const raf = w.requestAnimationFrame.bind(w);
  w.requestAnimationFrame = cb => raf(t => { cb(t); if (q.draw) { q.frames++; q.draw = 0; } });
  const mark = (p, names) => names.forEach(n => { const f = p && p[n]; if (f) p[n] = function (...a) { q.draw = 1; return f.apply(this, a); }; });
  mark(w.CanvasRenderingContext2D && w.CanvasRenderingContext2D.prototype, ['fillRect', 'strokeRect', 'drawImage', 'stroke', 'fill', 'fillText']);
  mark(w.WebGLRenderingContext && w.WebGLRenderingContext.prototype, ['drawArrays', 'drawElements']);
  mark(w.WebGL2RenderingContext && w.WebGL2RenderingContext.prototype, ['drawArrays', 'drawElements']);
}

// Runs in the page after the scroll pass.
function CHECK(vw) {
  const vis = e => e.getClientRects().length > 0;
  const hidden = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(e.tagName) || !vis(e)) continue;
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    if (e.closest('[aria-hidden="true"],[hidden],.sr-only')) continue;
    const r = e.getBoundingClientRect(); // shortcut: off-screen drawers/menus are skipped, upgrade if a closed in-flow menu hides text
    if (r.right <= 0 || r.left >= innerWidth) continue;
    let o = 1; for (let p = e; p; p = p.parentElement) o *= +getComputedStyle(p).opacity;
    if (o < 0.05 || getComputedStyle(e).visibility === 'hidden') hidden.push(e.tagName.toLowerCase() + ':' + e.textContent.trim().slice(0, 30));
  }
  const moving = [...document.querySelectorAll('video')].filter(v => v.loop && (v.autoplay || !v.paused)).length +
    document.getAnimations().filter(a => { const t = a.effect && a.effect.getComputedTiming(); return t && t.endTime > 5000 && a.playState === 'running' && a.effect.target && vis(a.effect.target); }).length;
  return {
    hidden, moving,
    over: document.documentElement.scrollWidth > vw + 1,
    bad: [...document.images].filter(i => i.complete && i.naturalWidth === 0 && (i.currentSrc || i.src)).map(i => i.currentSrc || i.src),
    pause: [...document.querySelectorAll('button,[role=button]')].some(b => vis(b) && /pause|play/i.test(b.getAttribute('aria-label') || b.getAttribute('title') || b.textContent)),
    poster: !!document.querySelector('video[poster],[data-loop-poster]'),
    qa: window.__qa || null,
  };
}

const slug = r => r.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'index';
const findings = [], metrics = [], shots = [], shotMeta = {};

async function runCtx(browser, c, routes) {
  const ctx = await browser.newContext({ viewport: { width: c.w, height: c.h }, deviceScaleFactor: 2, isMobile: c.mob, hasTouch: c.mob, reducedMotion: c.reduced ? 'reduce' : 'no-preference', javaScriptEnabled: c.js !== false });
  await prep(ctx, c.tree);
  await ctx.addInitScript(INIT);
  for (const route of routes) {
    const add = (id, sev, msg) => findings.push({ id, sev, route, ctx: c.n, msg });
    const page = await ctx.newPage();
    if (c.b === 'chromium' && (c.thr || c.net)) {
      const cdp = await ctx.newCDPSession(page);
      if (c.thr) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      if (c.net) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 165, downloadThroughput: 9 * 1024 * 1024 / 8, uploadThroughput: 1.5 * 1024 * 1024 / 8 }); }
    }
    const errs = new Set(), media = new Set(), pending = []; let gz = 0, lazyGz = 0, settled = false;
    page.on('console', m => { if (m.type() === 'error') errs.add('console.error: ' + m.text().slice(0, 120)); });
    page.on('pageerror', e => errs.add('pageerror: ' + String(e.message).slice(0, 120)));
    // JS-off: Chromium aborts the HTML's script preloads; that is the context working, not a broken asset.
    page.on('requestfailed', r => { if (!/favicon/.test(r.url()) && !(c.js === false && r.resourceType() === 'script')) errs.add('request failed: ' + r.url()); });
    page.on('request', r => { if (/\.(mp4|webm|av1|m3u8|mov)(\?|$)/i.test(r.url())) media.add(r.url()); });
    page.on('response', r => {
      if (r.status() >= 400 && !/favicon/.test(r.url())) errs.add(`HTTP ${r.status()}: ${r.url()}`);
      if (r.request().resourceType() === 'script') { const lazy = settled; pending.push(r.body().then(b => { const n = gzipSync(b).length; if (lazy) lazyGz += n; else gz += n; }).catch(() => {})); }
    });
    await page.goto(base + route, { waitUntil: 'load' }).catch(e => errs.add('goto: ' + e.message.slice(0, 100)));
    await page.waitForTimeout(500);
    settled = true; // scripts fetched after load + 500ms are lazy chunks (signature, WebGL), capped separately per TF §9.7
    let t0 = 0, t1 = 0;
    if (c.js !== false) {
      const [y0, y1] = await page.evaluate(sel => {
        const e = document.querySelector(sel) || document.body, r = e.getBoundingClientRect(), max = document.documentElement.scrollHeight - innerHeight;
        const cl = y => Math.max(0, Math.min(max, y)); return [cl(r.top + scrollY - innerHeight / 2), cl(r.bottom + scrollY - innerHeight / 2)];
      }, sigSel);
      t0 = await page.evaluate(() => performance.now());
      for (let i = 0; i <= 10; i++) { await page.evaluate(y => scrollTo(0, y), y0 + (y1 - y0) * i / 10); await page.waitForTimeout(150); }
      t1 = await page.evaluate(() => performance.now());
      // WebKit 27.2 emits no event timing for a synthetic tap, so WebKit gets a click
      if ((c.thr || c.b === 'webkit') && !c.reduced) { await (c.mob && c.b !== 'webkit' ? page.touchscreen.tap(2, 2) : page.mouse.click(2, 2)); await page.waitForTimeout(300); }
    }
    await page.waitForTimeout(700);
    await Promise.all(pending);
    const m = await page.evaluate(CHECK, c.w).catch(() => null);
    if (!m) { add('R04', 'error', 'page.evaluate failed'); await page.close(); continue; }
    const qa = m.qa || { loaf: [], frames: 0, cls: 0, inp: 0, lcp: null };
    errs.forEach(e => add('R04', 'error', e));
    if (m.hidden.length) add('R01', 'error', `${m.hidden.length} text element(s) still invisible after settle: ${m.hidden.slice(0, 3).join(' | ')}`);
    if (m.over) add('R02', 'error', `horizontal overflow at ${c.w}px: ${await page.evaluate(WIDE).catch(() => '?')}`);
    m.bad.forEach(s => add('R03', 'error', 'image failed to decode: ' + s));
    if (!c.reduced && c.js !== false && m.moving && !m.pause) add('R06', 'error', `${m.moving} autoplaying/looping or >5s animation(s) with no visible pause control`);
    if (c.reduced && media.size) add('R07', 'error', 'video requested under reduced motion: ' + [...media][0]);
    if (c.reduced && qa.frames > 1) add('R09', 'error', `rAF canvas drew ${qa.frames} frames under reduced motion`);
    const kb = +(gz / 1024).toFixed(1);
    if (c.thr && kb > budget[c.tree]) add('R08', 'error', `first-load script ${kb}KB gz over ${budget[c.tree]}KB (${c.tree} tree)`);
    const lazyKb = +(lazyGz / 1024).toFixed(1);
    if (c.thr && lazyKb > lazyCap[c.tree]) add('R08', 'warn', `lazy script ${lazyKb}KB gz after load over ${lazyCap[c.tree]}KB (${c.tree} tree, TF §9.7; Link prefetch chunks also land here, so check which chunk)`);
    const loaf = qa.loaf.filter(e => e.s + e.d >= t0 && e.s <= t1), loafMax = Math.ceil(Math.max(0, ...loaf.map(e => e.d)) * 10) / 10; // rounded up so 50.04 never prints as 50.0 (>50ms)
    if (c.thr && loafMax > 50) add('R05', timingSev, `long animation frame ${loafMax}ms (>50ms) during signature scroll`);
    if (c.thr) {
      const lim = c.tree === 'mobile' ? 2000 : 2500;
      if (qa.lcp && qa.lcp.t > lim) add('R10', timingSev, `LCP ${Math.round(qa.lcp.t)}ms > ${lim}ms`);
      if (m.poster && !(qa.lcp && (qa.lcp.tag === 'VIDEO' || (qa.lcp.tag === 'IMG' && qa.lcp.inPoster)))) add('R10', 'error', `LCP element is ${qa.lcp ? qa.lcp.tag : 'missing'}, not the video poster`);
      if (qa.cls > 0.05) add('R10', 'error', `CLS ${qa.cls.toFixed(3)} > 0.05`);
      if (qa.inp > 200) add('R10', timingSev, `INP proxy ${Math.round(qa.inp)}ms > 200ms`);
    }
    // WebKit rows are unthrottled (no CDP) and never gated; an entry type the engine lacks is null, never 0.
    if (c.thr || (c.b === 'webkit' && c.js !== false)) {
      const sup = t => (qa.sup || []).includes(t);
      metrics.push({ route, ctx: c.n, engine: c.b, throttled: !!c.thr, lcp: qa.lcp && Math.round(qa.lcp.t), cls: sup('layout-shift') ? +qa.cls.toFixed(3) : null, inp: sup('event') && qa.fi ? Math.round(qa.inp) : null, loafMax: sup('long-animation-frame') ? loafMax : null, scriptGzKB: kb });
    }
    if (capture) {
      const sig = await page.evaluate(() => !!document.querySelector('[data-signature]') || typeof window.__renderFrame === 'function');
      // full-page from the top: taken mid-scroll, fixed/sticky chrome is stamped at the scroll offset
      // and bottom-fixed bars land at the first-viewport line on emulated mobile, so hide fixed and un-stick sticky for this shot only (strips keep the chrome)
      await page.evaluate(() => { scrollTo(0, 0); for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if (p === 'fixed' || p === 'sticky') { e.dataset.mqaStyle = e.getAttribute('style') ?? ''; e.style.setProperty(p === 'fixed' ? 'visibility' : 'position', p === 'fixed' ? 'hidden' : 'static', 'important'); } } });
      await page.waitForTimeout(250);
      const f = `${slug(route)}__${c.n}.png`; await page.screenshot({ path: path.join(capDir, f), fullPage: true }); shots.push(f); shotMeta[f] = { route, ctx: c.n, tree: c.tree, kind: 'full', signature: sig };
      await page.evaluate(() => { for (const e of document.querySelectorAll('[data-mqa-style]')) { const s = e.dataset.mqaStyle; s ? e.setAttribute('style', s) : e.removeAttribute('style'); delete e.dataset.mqaStyle; } });
      // __renderFrame drives time, not scroll, so bring the signature ([data-signature], else the top) into view first
      if (c.thr) await page.evaluate(() => { if (typeof window.__renderFrame !== 'function') return; const el = document.querySelector('[data-signature]'); el ? el.scrollIntoView({ block: 'center' }) : scrollTo(0, 0); });
      if (c.thr) for (let i = 0; i < 6; i++) { // signature strip: __renderFrame(t) when the page exposes it, else scroll positions
        await page.evaluate(p => typeof window.__renderFrame === 'function' ? window.__renderFrame(p) : scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * p), i / 5);
        await page.waitForTimeout(250);
        const s = `${slug(route)}__${c.n}__strip-${i}.png`; await page.screenshot({ path: path.join(capDir, s) }); shots.push(s); shotMeta[s] = { route, ctx: c.n, tree: c.tree, kind: 'strip', signature: sig };
      }
    }
    await page.close();
  }
  await ctx.close();
}

// R02-only width sweep: one context per width, no timing or throttling. Desktop tree at 320/768/1280/1920, mobile tree at 900.
const SWEEP = [['desktop-768', 768, 1024], ['desktop-1280', 1280, 800], ['desktop-1920', 1920, 1080], ['desktop-320', 320, 700], ['mobile-900', 900, 1200, true]];
async function sweepOverflow(browser, routes) {
  for (const [n, w, h, mob] of SWEEP) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: !!mob, hasTouch: !!mob });
    await prep(ctx, mob ? 'mobile' : 'desktop');
    for (const route of routes) {
      const page = await ctx.newPage();
      const ok = await page.goto(base + route, { waitUntil: 'load' }).then(() => true, (e) => { findings.push({ id: 'R04', sev: 'error', route, ctx: n, msg: 'goto: ' + String(e.message).split('\n')[0].slice(0, 100) }); return false; });
      await page.waitForTimeout(300);
      const over = ok && await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth).catch(() => false);
      if (over) findings.push({ id: 'R02', sev: 'error', route, ctx: n, msg: `horizontal overflow at ${w}px: ${await page.evaluate(WIDE).catch(() => '?')}` });
      await page.close();
    }
    await ctx.close();
  }
}

const routes = await getRoutes();
try { await fetch(base, { headers: bypass }); } catch { die(`cannot reach ${base}`); }
if (capture) fs.mkdirSync(capDir, { recursive: true });
let cb; try { cb = await chromium.launch(); } catch (e) { die('chromium unavailable: ' + e.message.split('\n')[0]); }
let wb = null; const manual = [];
if (CTX.some(c => c.b === 'webkit')) { try { wb = await webkit.launch(); } catch (e) { manual.push('webkit (unavailable: ' + e.message.split('\n')[0] + ')'); } }
const browserArch = { os: `${process.platform}-${process.arch}`, chromium: cb.version(), webkit: wb ? wb.version() : null, gpuRun: gpu };
try {
  for (const c of CTX) {
    if (c.b === 'webkit' && !wb) { manual.push(c.n); continue; }
    await runCtx(c.b === 'webkit' ? wb : cb, c, routes);
  }
  if (!signature) await sweepOverflow(cb, routes);
} finally { await cb.close(); if (wb) await wb.close(); }
if (manual.length) findings.push({ id: 'MANUAL', sev: 'warn', route: '*', ctx: 'webkit', msg: 'check by hand: ' + manual.join(', ') });
if (capture) fs.writeFileSync(path.join(capDir, 'manifest.json'), JSON.stringify({ at: new Date().toISOString(), base, browserArch, shots, shotMeta }, null, 2));

const errors = findings.filter(f => f.sev === 'error').length;
if (flag('json')) console.log(JSON.stringify({ base, routes, mode: signature ? 'signature' : 'full', browserArch, metrics, findings, captured: shots.length }, null, 2));
else {
  findings.forEach(f => console.log(`${f.sev.toUpperCase().padEnd(5)} ${f.id} ${f.route} [${f.ctx}] ${f.msg}`));
  console.log(`motion-qa: ${errors} error(s), ${findings.length - errors} warning(s) over ${routes.length} route(s) | ${browserArch.os} chromium ${browserArch.chromium}${gpu ? '' : ' (emulated timing: warn-only)'}${signature ? ' | signature report-only' : ''}`);
}
process.exit(signature ? 0 : errors ? 1 : 0);
