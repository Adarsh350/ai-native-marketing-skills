// Tiny fixture server. Usage: node serve.mjs [--port N] [--fixed]
// Emulates the two-tree proxy: tree cookie > UA, Vary header, /m/* -> 308, 404 for unknown.
// --fixed overlays site/fixed/* so the three planted defects are repaired.
// gated: { '/members': 401 } answers that path with the status (and X-Robots-Tag: noindex), like a login wall.
// Exports start() for in-process use (WP1d selftest); runs standalone when invoked directly.
import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), 'site');
const types = { '.xml': 'application/xml', '.txt': 'text/plain', '.html': 'text/html; charset=utf-8' };

export function start({ port = 0, fixed = false, robots = '', vary = true, gated = {}, xml = {} } = {}) {
  const srv = http.createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://x');
    const origin = `http://${req.headers.host}`;
    if (pathname === '/m' || pathname.startsWith('/m/')) {
      res.writeHead(308, { location: pathname.slice(2) || '/' });
      return res.end();
    }
    if (robots && pathname === '/robots.txt') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end(robots.replaceAll('{{ORIGIN}}', origin)); }
    if (xml[pathname]) { res.writeHead(200, { 'content-type': 'application/xml' }); return res.end(xml[pathname].replaceAll('{{ORIGIN}}', origin)); }
    const gate = gated[pathname];
    const name = pathname === '/' ? 'index.html' : pathname.replace(/^\//, '');
    const file = /\.\w+$/.test(name) ? name : `${name}.html`;
    const cands = fixed ? [join(root, 'fixed', file), join(root, file)] : [join(root, file)];
    const hit = cands.find((f) => !file.includes('..') && existsSync(f));
    if (!hit) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end('<h1>404</h1>'); }
    const cookie = /(?:^|;\s*)tree=(mobile|desktop)/.exec(req.headers.cookie || '')?.[1];
    const tree = cookie || (/Mobile|iPhone|Android/i.test(req.headers['user-agent'] || '') ? 'mobile' : 'desktop');
    const ext = hit.slice(hit.lastIndexOf('.'));
    res.writeHead(gate ?? 200, { 'content-type': types[ext], ...(gate ? { 'x-robots-tag': 'noindex' } : {}), ...(vary ? { vary: 'User-Agent, Sec-CH-UA-Mobile, Cookie' } : {}) });
    res.end(readFileSync(hit, 'utf8').replaceAll('{{ORIGIN}}', origin).replaceAll('{{TREE}}', tree));
  });
  return new Promise((ok) => srv.listen(port, '127.0.0.1', () => ok({ srv, port: srv.address().port })));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv;
  const port = a.includes('--port') ? Number(a[a.indexOf('--port') + 1]) : 4173;
  const { port: p } = await start({ port, fixed: a.includes('--fixed') });
  console.log(`index-site fixture on http://127.0.0.1:${p}`);
}
