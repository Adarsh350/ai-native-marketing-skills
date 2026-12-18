// check-indexability: crawl a running build and fail on any indexability miss (indexability.md §8).
// Runs on plain `node` (type stripping): erasable TS only. Exit 0 clean, 1 findings, 2 tool/usage error.
// Usage: node check-indexability.ts --base http://localhost:3000 [--json] [--exempt path] [--tools dir] [--preview]
// IX07 Vary names User-Agent or Sec-CH-UA-Mobile: Next 16 drops the proxy's Vary on prerendered pages, so tree safety rests on rewrite-keyed caching (MN §1): warn on Vercel or with `cache: device-keyed` in BRIEF.md, error otherwise; IX15 exempt redirects count when noindex; IX19 AI search bots not blocked in robots.txt; IX20 flat sitemap index and W3C lastmod with timezone.
// --preview: a Vercel preview must be noindex (IX03 inverts); sends x-vercel-protection-bypass from VERCEL_AUTOMATION_BYPASS_SECRET.
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

type Finding = { code: string; url: string; msg: string; sev?: 'warn' | 'error' };
type Page = { status: number; headers: Record<string, string>; html: string };

const argv = process.argv.slice(2);
const flag = (n: string) => argv.includes(n);
const opt = (n: string, d: string) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const base = opt('--base', '').replace(/\/$/, '');
// IX07 severity: Vercel keys its cache by rewrite destination; any other host needs a device-keyed cache (MN §1).
const brief = (() => { try { return readFileSync(join(process.cwd(), 'BRIEF.md'), 'utf8'); } catch { return ''; } })();
const onVercel = /^\W*hosting:\W*vercel/im.test(brief);
const deviceKeyed = /^\W*cache:\W*device-keyed/im.test(brief); // a non-Vercel CDN whose cache key includes the device signal
// Edit mode, small edits on an existing one-layout site (edit.md): tree checks IX07/IX08/IX09/IX12/IX16 do not apply.
const singleTree = /^\W*trees:\W*single/im.test(brief);
// MN static fallback: one HTML mounts both trees and CSS picks one, so no UA routing exists; IX07/IX08/IX12/IX16 go to sign-off (manual key tree-override).
const cssSwitch = /^\W*trees:\W*css-switch/im.test(brief);
const noRouting = singleTree || cssSwitch;
const ix07 = new Set<string>();
const asJson = flag('--json');
const preview = flag('--preview');
const bypass = preview && process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? { 'x-vercel-protection-bypass': process.env.VERCEL_AUTOMATION_BYPASS_SECRET } : {};
// The bypass secret goes only to the base origin (never extraHTTPHeaders: that leaks it to every third party).
const sameOrigin = (u: string) => { try { return new URL(u).origin === new URL(base).origin; } catch { return false; } };
const withBypass = async (ctx: any) => {
  if (!Object.keys(bypass).length) return;
  await ctx.route('**/*', (r: any) => (sameOrigin(r.request().url()) ? r.continue({ headers: { ...r.request().headers(), ...bypass } }) : r.continue()));
};
const exemptFile = opt('--exempt', '.website/indexability-exempt.json');
const GOOGLEBOT = 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';
const BINGBOT = 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36';
const UAS: Array<[string, string, string]> = [['googlebot-smartphone', GOOGLEBOT, 'mobile'], ['bingbot-desktop', BINGBOT, 'desktop']];

class ToolError extends Error {}
const findings: Finding[] = [];
const seen = new Set<string>();
const fail = (code: string, url: string, msg: string, sev?: 'warn' | 'error') => {
  if (seen.has(code + url)) return; // one finding per rule+url, not per UA
  seen.add(code + url);
  findings.push(sev ? { code, url, msg, sev } : { code, url, msg });
};
const errors = () => findings.filter((f) => f.sev !== 'warn');

function loadPlaywright(): any {
  const dirs = [opt('--tools', ''), join(tmpdir(), 'website-tools'), join(import.meta.dirname, '..'), process.cwd()].filter(Boolean); // setup.mjs's pinned copy first
  for (const d of dirs) {
    try { return createRequire(join(d, 'x.js'))('playwright'); } catch { /* try next */ }
  }
  throw new ToolError(`playwright not found in: ${dirs.join(', ')} (run setup.mjs or pass --tools <dir>)`);
}

const attr = (tag: string, name: string) => new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag)?.[1];
const tagsOf = (html: string, re: RegExp) => html.match(re) ?? [];
const strip = (s: string) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
const norm = (u: string) => (u.length > 1 ? u.replace(/\/$/, '') : u);

function meta(html: string) {
  const metas = tagsOf(html, /<meta\b[^>]*>/gi);
  const named = (n: string) => metas.find((t) => attr(t, 'name')?.toLowerCase() === n);
  const robots = (attr(named('robots') ?? '', 'content') ?? '').toLowerCase();
  const canonical = attr(tagsOf(html, /<link\b[^>]*>/gi).find((t) => /rel\s*=\s*["']canonical["']/i.test(t)) ?? '', 'href');
  const ld = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1].trim());
  return {
    robots, canonical, ld,
    title: strip(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? ''),
    description: attr(named('description') ?? '', 'content') ?? '',
    h1: strip(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1] ?? ''),
    h2: [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => strip(m[1])),
    tree: /<body\b[^>]*data-tree\s*=\s*["'](\w+)["']/i.exec(html)?.[1],
    links: [...html.matchAll(/<a\s[^>]*href\s*=\s*["']([^"'#][^"']*)["']/gi)].map((m) => m[1]),
  };
}

async function main() {
  if (!/^https?:\/\//.test(base)) throw new ToolError('usage: --base <url> is required, e.g. --base http://localhost:3000');
  const { chromium, request } = loadPlaywright();
  const api = await request.newContext();
  const get = async (path: string, ua = BINGBOT, cookie = ''): Promise<Page> => {
    const target = path.startsWith('http') ? path : base + path;
    const r = await api.get(target, {
      maxRedirects: 0, failOnStatusCode: false, headers: { 'user-agent': ua, ...(sameOrigin(target) ? bypass : {}), ...(cookie ? { cookie } : {}) },
    });
    return { status: r.status(), headers: r.headers(), html: await r.text() };
  };
  try {
    // 1. robots
    const robots = await get('/robots.txt');
    if (robots.status !== 200) fail('IX01', '/robots.txt', `robots.txt returned ${robots.status}`);
    const lines = robots.html.split(/\r?\n/).map((l) => l.replace(/#.*/, '').trim()).filter(Boolean); // comments and blank lines carry no rules
    const star = lines.slice(lines.findIndex((l) => /^user-agent:\s*\*/i.test(l)) + 1);
    const rules = star.slice(0, star.findIndex((l) => /^user-agent:/i.test(l)) < 0 ? undefined : star.findIndex((l) => /^user-agent:/i.test(l)))
      .filter((l) => /^disallow:/i.test(l)).map((l) => l.replace(/^disallow:\s*/i, ''));
    if (!lines.some((l) => /^user-agent:\s*\*/i.test(l))) fail('IX01', '/robots.txt', 'no "User-agent: *" group');
    if (rules.includes('/')) fail('IX01', '/robots.txt', 'Disallow: / blocks everything for *');
    for (const r of rules) if (/_next|\.(css|js|png|jpe?g|webp|avif|svg|woff2?|mp4)\b|\/(assets|static|images|fonts|media)/i.test(r)) fail('IX01', '/robots.txt', `blocks assets: Disallow ${r}`);
    // IX19: AI search bots must not be shut out (own group, else the * group)
    const groups: Array<{ agents: string[]; disallow: string[] }> = [];
    let cur: { agents: string[]; disallow: string[] } | undefined, lastWasAgent = false;
    for (const l of lines) {
      if (/^user-agent:/i.test(l)) {
        const a = l.replace(/^user-agent:\s*/i, '').trim().toLowerCase();
        if (cur && lastWasAgent) cur.agents.push(a); else groups.push((cur = { agents: [a], disallow: [] }));
        lastWasAgent = true;
      } else { if (/^disallow:/i.test(l) && cur) cur.disallow.push(l.replace(/^disallow:\s*/i, '').trim()); lastWasAgent = false; }
    }
    for (const bot of ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot']) {
      const g = groups.find((x) => x.agents.includes(bot.toLowerCase())) ?? groups.find((x) => x.agents.includes('*'));
      if (g?.disallow.includes('/')) fail('IX19', '/robots.txt', `${bot} is blocked by Disallow: / (AI search visibility)`);
    }
    const smLines = lines.filter((l) => /^sitemap:/i.test(l)).map((l) => l.replace(/^sitemap:\s*/i, ''));
    if (!smLines.length) fail('IX01', '/robots.txt', 'does not name a sitemap');
    for (const s of smLines) if (!/^https?:\/\//i.test(s)) fail('IX01', '/robots.txt', `Sitemap must be an absolute URL, got ${s}`);

    // sitemaps: every robots `Sitemap:` line, each index followed one level; a missing or empty sitemap is an IX01 error, and the run still checks `/`
    const pathOf = (u: string) => { const x = new URL(u, base); return x.pathname + x.search; };
    const smPaths = smLines.length ? smLines.map(pathOf) : ['/sitemap.xml'];
    const smPath = smPaths[0];
    const unCdata = (x: string) => x.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
    const locOf = (x: string) => [...x.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
    const isIndex = (x: string) => /<sitemapindex\b/i.test(x);
    const xmls: Array<[string, string]> = [];
    let locs: string[] = [];
    let smStatus = 0;
    for (const p of smPaths) {
      const sm = await get(p);
      smStatus ||= sm.status;
      if (sm.status !== 200) { if (smLines.length) fail('IX01', p, `sitemap returned ${sm.status}`); continue; }
      const html = unCdata(sm.html);
      xmls.push([p, html]);
      if (!isIndex(html)) { locs.push(...locOf(html)); continue; }
      const kidPaths = locOf(html).map(pathOf);
      const kids = await Promise.all(kidPaths.map((k) => get(k)));
      for (const [i, k] of kids.entries()) {
        const kp = kidPaths[i], kh = unCdata(k.html);
        if (k.status !== 200) { fail('IX01', kp, `child sitemap returned ${k.status}`); continue; }
        xmls.push([kp, kh]);
        // IX20: Google does not support nested sitemap indexes; their <loc>s are sitemaps, not pages
        if (isIndex(kh)) { fail('IX20', kp, 'nested sitemap index (Google reads only a flat index)'); continue; }
        locs.push(...locOf(kh));
      }
    }
    // IX20: lastmod is W3C Datetime: a date alone is fine, a time needs a timezone offset
    const W3C = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01])(T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d))?)?)?$/;
    for (const [p, x] of xmls) for (const [, v] of x.matchAll(/<lastmod>\s*([^<]*?)\s*<\/lastmod>/g)) if (!W3C.test(v)) fail('IX20', p, `lastmod "${v}" is not W3C Datetime (a time needs a timezone offset)`);
    locs = [...new Set(locs)]; // robots may name both an index and its children
    if (!locs.length) { fail('IX01', smPath, `sitemap missing or empty (${smPaths.join(', ')}; first status ${smStatus}); checking / only`); locs = [new URL('/', base).href]; }
    const route = (loc: string) => { const u = new URL(loc); return u.pathname + u.search; };
    const routes = locs.map(route);
    // Sitemap locs carry the production host; on a local crawl an absolute link to that host is still internal.
    const siteOrigins = new Set([new URL(base).origin, ...locs.map((l) => new URL(l).origin)]);
    const localPath = (h: string, from: string) => {
      if (/^(mailto|tel|javascript|data):/i.test(h)) return null;
      const u = new URL(h, base + from);
      return siteOrigins.has(u.origin) ? u.pathname + u.search : null;
    };
    // F3 exempt routes (indexability.md): loaded before IX10 so gated links may answer 401/403.
    let exempt: Array<{ route: string; reason: string; noindex: boolean }> = [];
    if (existsSync(exemptFile)) {
      try { exempt = JSON.parse(readFileSync(exemptFile, 'utf8').replace(/^﻿/, '')); } catch { throw new ToolError(`cannot parse ${exemptFile}`); }
    }
    const exemptRoutes = new Set(exempt.filter((e) => e.route).map((e) => norm(e.route)));

    // 2. every sitemap URL x {Googlebot Smartphone, Bingbot desktop}
    const linked = new Set<string>();
    const bySite: Record<string, Array<ReturnType<typeof meta>>> = {};
    const allLinks = new Set<string>();
    for (const [i, loc] of locs.entries()) {
      const path = routes[i];
      for (const [, ua, tree] of UAS) {
        const p = await get(path, ua);
        if (p.status !== 200) { fail('IX02', path, `expected 200 in one hop, got ${p.status}`); continue; }
        const m = meta(p.html);
        (bySite[path] ??= []).push(m);
        const noindex = /noindex/.test(m.robots) || /noindex/i.test(p.headers['x-robots-tag'] ?? '');
        if (noindex !== preview) fail('IX03', path, preview ? 'preview deployment is indexable (expected noindex)' : 'noindex in a sitemap URL');
        if (!m.canonical) fail('IX04', path, 'missing canonical');
        else if (norm(m.canonical) !== norm(loc) || /\/m(\/|$)/.test(new URL(m.canonical).pathname)) fail('IX04', path, `canonical ${m.canonical} != ${loc}`);
        if (!m.h1 || !m.title || !m.description) fail('IX05', path, `JS-off HTML missing ${[!m.h1 && 'h1', !m.title && 'title', !m.description && 'description'].filter(Boolean).join(', ')}`);
        if (!m.ld.length) fail('IX06', path, 'no JSON-LD');
        for (const j of m.ld) { try { JSON.parse(j); } catch { fail('IX06', path, 'JSON-LD does not parse'); } }
        if (!noRouting && !ix07.has(path) && !/user-agent|sec-ch-ua-mobile/i.test(p.headers['vary'] ?? '')) {
          ix07.add(path);
          const vercel = onVercel || 'x-vercel-id' in p.headers;
          const safe = vercel || deviceKeyed;
          fail('IX07', path, `Vary lacks User-Agent/Sec-CH-UA-Mobile ("${p.headers['vary'] ?? ''}"): ${vercel ? 'fine on Vercel (cache keyed by rewrite destination)' : deviceKeyed ? 'BRIEF.md records `cache: device-keyed`; confirm the CDN cache key on the live site' : 'BRIEF.md records neither `hosting: vercel` nor `cache: device-keyed`, so key the shared cache on the device signal and record it'} (MN §1)`, safe ? 'warn' : 'error');
        }
        if (!noRouting && m.tree !== tree) fail('IX08', path, `data-tree=${m.tree} for ${ua.includes('Googlebot') ? 'Googlebot Smartphone' : 'Bingbot'}, expected ${tree}`);
        for (const h of m.links) {
          const lp = localPath(h, path);
          if (lp === null) continue;
          allLinks.add(lp);
          if (norm(lp) !== norm(path)) linked.add(norm(lp));
        }
      }
      const [a, b] = bySite[path] ?? [];
      if (!singleTree && a && b && bySite[path].length === 2) {
        // The one parity check (MN §9). Site paths only: tel:/mailto:/external links may differ per tree (a native call button is mobile-only).
        const local = (ls: string[]) => [...new Set(ls.map((h) => localPath(h, path)).filter((x): x is string => x !== null).map(norm))].sort();
        const sig = (x: ReturnType<typeof meta>) => JSON.stringify([x.title, x.description, x.canonical, x.h1, x.h2, local(x.links), x.ld.map((j) => j.replace(/\s+/g, ''))]);
        if (sig(a) !== sig(b)) fail('IX09', path, 'title/description/canonical/h1/h2/links/JSON-LD differ between mobile and desktop tree');
      }
    }

    // 3. internal links resolve in <=1 redirect; no orphan sitemap URLs
    for (const l of allLinks) {
      let r = await get(l);
      if (r.status >= 300 && r.status < 400) r = await get(new URL(r.headers['location'] ?? '', base + l).href);
      // A gated exempt route may refuse an anonymous crawler outright.
      if (r.status !== 200 && !(exemptRoutes.has(norm(new URL(l, base).pathname)) && (r.status === 401 || r.status === 403))) fail('IX10', l, `internal link ends at ${r.status} after <=1 redirect`);
    }
    for (const p of routes) if (!linked.has(norm(p))) fail('IX11', p, 'sitemap URL is not linked from any other page (orphan)');

    // 4. /m/* 308s, unknown path 404
    const m308 = noRouting ? null : await get('/m/__indexability-check');
    if (m308 && (m308.status !== 308 || /^\/m(\/|$)/.test(m308.headers['location'] ?? '/m'))) fail('IX12', '/m/__indexability-check', `expected 308 to a public URL, got ${m308.status} ${m308.headers['location'] ?? ''}`);
    const nf = await get('/__no-such-page-indexability');
    if (nf.status !== 404) fail('IX13', '/__no-such-page-indexability', `unknown path returned ${nf.status}, expected 404`);

    // 5. JS-off render of "/" in a mobile and a desktop context
    const browser = await chromium.launch();
    for (const [name, o] of [['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: GOOGLEBOT }], ['desktop', { viewport: { width: 1440, height: 900 }, userAgent: BINGBOT }]] as const) {
      const ctx = await browser.newContext({ ...o, javaScriptEnabled: false });
      await withBypass(ctx);
      await ctx.addCookies([{ name: 'tree', value: name, url: base }]);
      const page = await ctx.newPage();
      await page.goto(base + '/', { waitUntil: 'load' });
      if (!(await page.locator('h1').first().isVisible().catch(() => false))) fail('IX14', `/ (${name})`, 'JS-off h1 not visible');
      const bad: number = await page.$$eval('img', (imgs: any[]) => imgs.filter((i) => i.getBoundingClientRect().top < innerHeight && !(i.complete && i.naturalWidth > 0)).length);
      if (bad) fail('IX14', `/ (${name})`, `${bad} above-the-fold img not complete with JS off`);
      await ctx.close();
    }
    await browser.close();

    // 6. override-cookie tree flip (mobile-native: the tree cookie beats the UA)
    if (!noRouting) for (const [ua, ck, want] of [[GOOGLEBOT, 'tree=desktop', 'desktop'], [BINGBOT, 'tree=mobile', 'mobile']] as const) {
      const t = meta((await get('/', ua, ck)).html).tree;
      if (t !== want) fail('IX16', '/', `cookie ${ck} gave data-tree=${t}, expected ${want}`);
    }

    // 7. F3 exempt routes: must be noindex AND absent from the sitemap
    {
      for (const e of exempt) {
        if (!e.route || !e.reason || e.noindex !== true) { fail('IX15', e.route ?? '?', 'exempt entry needs route, reason and noindex:true'); continue; }
        if (routes.map(norm).includes(norm(e.route))) fail('IX15', e.route, 'exempt route is in the sitemap');
        const isNoindex = (q: Page) => /noindex/.test(meta(q.html).robots) || /noindex/i.test(q.headers['x-robots-tag'] ?? '');
        let p = await get(e.route);
        // a 3xx passes on its own X-Robots-Tag: noindex, else the target (followed once) must be noindex
        if (p.status >= 300 && p.status < 400 && !/noindex/i.test(p.headers['x-robots-tag'] ?? '')) p = await get(new URL(p.headers['location'] ?? '', base + e.route).href);
        if (!isNoindex(p)) fail('IX15', e.route, 'exempt route is not noindex');
      }
    }
  } finally {
    await api.dispose();
  }
}

try {
  await main();
} catch (e) {
  const msg = e instanceof Error ? e.message : String(e);
  if (asJson) console.log(JSON.stringify({ base, error: msg, findings }));
  else console.error(`check-indexability: error: ${msg}`);
  process.exit(2);
}
if (asJson) console.log(JSON.stringify({ base, ok: !errors().length, findings }, null, 2));
else {
  for (const f of findings) console.log(`${f.sev === 'warn' ? 'WARN ' : ''}${f.code}  ${f.url}  ${f.msg}`);
  console.log(errors().length ? `FAIL: ${errors().length} finding(s)` : 'OK: indexability clean');
}
process.exit(errors().length ? 1 : 0);
