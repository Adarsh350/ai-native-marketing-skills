// a11y: axe-core over every sitemap URL in both trees, plus tap-target size on the mobile tree.
// Usage: node a11y.mjs --base http://localhost:3000 [--json] [--preview] [--tools <dir>]
// --preview sends x-vercel-protection-bypass from VERCEL_AUTOMATION_BYPASS_SECRET. Inline text links are exempt from the tap-target size.
// Exit 0 clean, 1 findings (serious|critical axe violations, or interactive targets < 44px on mobile), 2 tool/usage error.
import { createRequire } from 'node:module';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const argv = process.argv.slice(2);
const opt = (n, d = '') => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const base = opt('--base').replace(/\/$/, '');
const asJson = argv.includes('--json');
const here = dirname(fileURLToPath(import.meta.url));
const MOBILE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const CONTEXTS = [
  ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: MOBILE_UA }],
  ['desktop', { viewport: { width: 1440, height: 900 } }],
];
const MIN_TAP = 44;
const bypass = argv.includes('--preview') && process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET } : {};
// Same-origin only: extraHTTPHeaders would leak the secret to every third-party request.
const prep = async (ctx, tree) => {
  if (Object.keys(bypass).length) await ctx.route('**/*', (r) => (new URL(r.request().url()).origin === new URL(base).origin ? r.continue({ headers: { ...r.request().headers(), ...bypass } }) : r.continue()));
  await ctx.addCookies([{ name: 'tree', value: tree, url: base }]);
};

// setup.mjs's pinned tools dir first (a site's own playwright may want another browser build), then the site.
function load(name) {
  const dirs = [opt('--tools'), join(tmpdir(), 'website-tools'), join(here, '..'), process.cwd()].filter(Boolean);
  for (const d of dirs) {
    try { return createRequire(join(d, 'x.js'))(name); } catch { /* try next */ }
  }
  throw new Error(`${name} not found in: ${dirs.join(', ')} (run setup.mjs or pass --tools <dir>)`);
}

const tapTargets = (min) => {
  const sel = 'a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=link],[tabindex]:not([tabindex="-1"])';
  return [...document.querySelectorAll(sel)].flatMap((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if (!r.width || !r.height || cs.visibility === 'hidden' || cs.display === 'none') return [];
    if (r.width >= min && r.height >= min) return [];
    // WCAG 2.5.8 inline exception: a link inside a run of prose is exempt. Prose = real text beside it (direct text node, or a
    // non-link inline sibling). A nav/list/footer row whose only separators are punctuation (· | •) is a link list, not prose.
    if (el.tagName === 'A' && cs.display === 'inline' && el.parentElement) {
      const sep = /[\s·|•]/g, p = el.parentElement;
      const direct = [...p.childNodes].some((n) => n !== el && n.nodeType === 3 && n.textContent.replace(sep, ''));
      const sibling = [...p.children].some((s) => s !== el && !/^(A|BUTTON)$/.test(s.tagName) && getComputedStyle(s).display === 'inline' && s.textContent.replace(sep, ''));
      if ((direct || sibling) && !(el.closest('nav,li,footer') && !direct)) return [];
    }
    return [`${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} "${(el.innerText || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`];
  });
};

const findings = [];
try {
  if (!/^https?:\/\//.test(base)) throw new Error('usage: --base <url> is required');
  const { chromium } = load('playwright');
  const AxeBuilder = load('@axe-core/playwright').default ?? load('@axe-core/playwright').AxeBuilder;
  // Sitemap hosts are rewritten to --base so localhost works. A sitemap index is followed one level;
  // no sitemap at all falls back to `/` (check-indexability reports the missing sitemap as IX01).
  const locs = async (u) => { try { const r = await fetch(u, { headers: bypass }); return r.ok ? [...(await r.text()).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => new URL(m[1])) : []; } catch { return []; } };
  let urls = await locs(base + '/sitemap.xml');
  if (urls.length && urls.every((u) => /\.xml$/i.test(u.pathname))) urls = (await Promise.all(urls.map((u) => locs(base + u.pathname)))).flat();
  const paths = urls.length ? [...new Set(urls.map((u) => u.pathname + u.search))] : ['/'];
  const browser = await chromium.launch();
  for (const [name, o] of CONTEXTS) {
    const ctx = await browser.newContext({ ...o });
    await prep(ctx, name);
    for (const p of paths) {
      const page = await ctx.newPage();
      try { await page.goto(base + p, { waitUntil: 'load' }); } catch (e) {
        findings.push({ ctx: name, tree: name, url: p, rule: 'goto', impact: 'serious', detail: `navigation failed: ${String(e.message).split('\n')[0]}` });
        await page.close(); continue;
      }
      const { violations } = await new AxeBuilder({ page }).analyze();
      for (const v of violations.filter((x) => x.impact === 'serious' || x.impact === 'critical')) {
        findings.push({ ctx: name, tree: name, url: p, rule: `axe:${v.id}`, impact: v.impact, detail: `${v.nodes.length} node(s): ${v.help}` });
      }
      if (name === 'mobile') {
        for (const t of await page.evaluate(tapTargets, MIN_TAP)) findings.push({ ctx: name, tree: name, url: p, rule: 'tap-target', impact: 'serious', detail: `${t} (< ${MIN_TAP}px)` });
      }
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
} catch (e) {
  const error = e instanceof Error ? e.message : String(e);
  if (asJson) console.log(JSON.stringify({ base, error, findings }));
  else console.error(`a11y: error: ${error}`);
  process.exit(2);
}
if (asJson) console.log(JSON.stringify({ base, ok: !findings.length, findings }, null, 2));
else {
  for (const f of findings) console.log(`${f.ctx.padEnd(7)} ${f.url}  ${f.rule}  ${f.detail}`);
  console.log(findings.length ? `FAIL: ${findings.length} finding(s)` : 'OK: a11y clean');
}
process.exit(findings.length ? 1 : 0);
