#!/usr/bin/env node
// record-walkthrough: scripted product walkthrough -> .webm (recordVideo) or deterministic 30fps PNGs (--frames) for HyperFrames.
// Steps JSON: [{action: click|type|hover|scroll|wait|goto, selector?, text?, waitMs?}]. Exit 0 ok, 1 step failed, 2 environment.
import { createRequire } from 'node:module';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : d; };
const flag = n => argv.includes('--' + n);
const die = (m, code = 2) => { console.error('record-walkthrough: ' + m); process.exit(code); };
if (flag('help')) { console.log('node record-walkthrough.mjs --steps walkthrough.json [--base http://localhost:3000] [--route /] [--size 1440x900] [--out .website/walkthrough] [--frames] [--tools <dir>]'); process.exit(0); }

const base = opt('base', 'http://localhost:3000').replace(/\/$/, '');
const route = opt('route', '/');
const [W, H] = opt('size', '1440x900').split('x').map(Number);
const out = path.resolve(opt('out', path.join('.website', 'walkthrough')));
const frames = flag('frames'), FPS = 30, MS = 1000 / FPS;
const tools = opt('tools', path.join(process.env.TEMP || os.tmpdir(), 'website-tools'));
if (!opt('steps')) die('--steps <walkthrough.json> is required');
let steps; try { steps = JSON.parse(fs.readFileSync(opt('steps'), 'utf8')); } catch (e) { die('cannot read steps: ' + e.message); }
if (!Array.isArray(steps) || !W || !H) die('steps must be an array and --size WxH');

let pw;
for (const d of [process.cwd(), tools]) { try { pw = createRequire(path.join(d, 'x.js'))('playwright'); break; } catch { /* next */ } }
if (!pw) die(`playwright not found in ./node_modules or ${tools}`);
try { await fetch(base); } catch { die(`cannot reach ${base}`); }

fs.mkdirSync(out, { recursive: true });
const frameDir = path.join(out, 'frames');
if (frames) { fs.rmSync(frameDir, { recursive: true, force: true }); fs.mkdirSync(frameDir, { recursive: true }); }
const browser = await pw.chromium.launch().catch(e => die('chromium unavailable: ' + e.message.split('\n')[0]));
// Video size equals the viewport and DPR stays 1 so the recording is exactly W x H.
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, ...(frames ? {} : { recordVideo: { dir: out, size: { width: W, height: H } } }) });
await ctx.addInitScript(() => { // eased DOM cursor: follows real mouse events so hover/click states stay genuine
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;z-index:2147483647;pointer-events:none;will-change:transform;transform:translate(-100px,-100px)';
    c.innerHTML = '<svg width="22" height="22" viewBox="0 0 22 22"><path d="M3 2l14 8-6 1.5L8.5 18z" fill="#111" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    addEventListener('mousemove', e => { c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, true);
  });
});
const page = await ctx.newPage();
// shortcut: frames mode steps Playwright's fake clock, so rAF/timers are deterministic but CSS transitions still run on real time; upgrade to virtual-time CDP if a page depends on them.
if (frames) await page.clock.install({ time: 0 });

let n = 0;
async function tick() { // advance exactly one frame
  if (frames) { await page.clock.runFor(MS); await page.screenshot({ path: path.join(frameDir, `frame-${String(++n).padStart(5, '0')}.png`) }); }
  else { await page.waitForTimeout(MS); n++; }
}
const ticks = async ms => { for (let i = 0, k = Math.round(ms / MS); i < k; i++) await tick(); };
const ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
let cur = { x: W / 2, y: H / 2 };
await page.mouse.move(cur.x, cur.y);

async function moveTo(x, y, frameCount = 24) {
  const a = cur;
  for (let i = 1; i <= frameCount; i++) { const e = ease(i / frameCount); await page.mouse.move(a.x + (x - a.x) * e, a.y + (y - a.y) * e); await tick(); }
  cur = { x, y };
}
async function target(sel) {
  const loc = page.locator(sel).first();
  await loc.waitFor({ state: 'visible', timeout: 5000 });
  await loc.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const b = await loc.boundingBox();
  return { loc, x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

await page.goto(base + route, { waitUntil: 'load' });
await ticks(300);
let failed = 0;
for (const [i, s] of steps.entries()) {
  try {
    if (s.action === 'goto') { await page.goto(base + (s.selector || '/'), { waitUntil: 'load' }); }
    else if (s.action === 'wait') { /* waitMs below */ }
    else if (s.action === 'scroll') {
      const y0 = await page.evaluate(() => scrollY);
      const y1 = await page.evaluate(sel => { const e = document.querySelector(sel); return e ? Math.max(0, e.getBoundingClientRect().top + scrollY - innerHeight / 3) : scrollY; }, s.selector);
      for (let k = 1; k <= 30; k++) { await page.evaluate(y => scrollTo(0, y), y0 + (y1 - y0) * ease(k / 30)); await tick(); }
    } else if (['click', 'hover', 'type'].includes(s.action)) {
      const t = await target(s.selector);
      await moveTo(t.x, t.y);
      if (s.action === 'click') await page.mouse.click(t.x, t.y);
      if (s.action === 'type') { await page.mouse.click(t.x, t.y); for (const ch of s.text || '') { await page.keyboard.type(ch); await ticks(80); } }
    } else throw new Error('unknown action ' + s.action);
    await ticks(s.waitMs ?? 400);
  } catch (e) { failed++; console.error(`step ${i} (${s.action} ${s.selector || ''}) failed: ${e.message.split('\n')[0]}`); }
}
await ticks(300);
const video = frames ? null : page.video();
await ctx.close(); // flushes the video
let result = frameDir;
if (video) { result = path.join(out, 'walkthrough.webm'); fs.copyFileSync(await video.path(), result); fs.rmSync(await video.path(), { force: true }); }
await browser.close();
console.log(JSON.stringify({ mode: frames ? 'frames' : 'video', size: `${W}x${H}`, fps: FPS, frames: n, durationSec: +(n / FPS).toFixed(2), output: result, failedSteps: failed }));
process.exit(failed ? 1 : 0);
