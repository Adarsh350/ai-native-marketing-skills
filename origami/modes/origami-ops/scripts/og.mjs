// Shared Origami API helper for origami-ops guardrail scripts. Zero dependencies.
// Key comes from C:/Users/JobSearch/.env (ORIGAMI_API_KEY) — never inline keys.
import fs from 'node:fs';

export const CONFIG = {
  envPath: 'C:/Users/JobSearch/.env',
  base: 'https://origami.chat/api/v2',
  // June 2026 US RE campaign (DFW A/B). Update here if a new campaign table is created.
  tableId: '81669abd-d621-48b8-8b57-920836665906',
  workspaceId: '252cddca-28cb-4688-9120-e5514bf9646d',
  campaignColumns: [
    { id: '2755c8f9-98b3-4382-8a03-dc280e83417f', slug: 'website-outreach', label: 'Arm A (websites)' },
    { id: '7e6b34ea-352f-466d-bd77-86853caa25f9', slug: 'chatbot-outreach', label: 'Arm B (chatbot)' },
  ],
};

let KEY = null;
function apiKey() {
  if (!KEY) {
    const m = fs.readFileSync(CONFIG.envPath, 'utf8').match(/^ORIGAMI_API_KEY=(.+)$/m);
    if (!m) { console.error('FATAL: ORIGAMI_API_KEY not found in ' + CONFIG.envPath); process.exit(2); }
    KEY = m[1].trim().replace(/^"|"$/g, '');
  }
  return KEY;
}

export async function api(path, opts = {}, attempt = 0) {
  const res = await fetch(CONFIG.base + path, {
    ...opts,
    headers: { Authorization: 'Bearer ' + apiKey(), 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  // /sequences/:id rate-limits ~8 concurrent; always call sequentially and honor Retry-After.
  if ((res.status === 429 || res.status >= 500) && attempt < 5) {
    const ra = Number(res.headers.get('retry-after')) || 2 ** attempt;
    await new Promise(r => setTimeout(r, ra * 1000));
    return api(path, opts, attempt + 1);
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${opts.method || 'GET'} ${path} -> ${res.status} ${JSON.stringify(body)?.slice(0, 300)}`);
  return body;
}

export async function allRows(tableId = CONFIG.tableId) {
  const rows = [];
  let cursor = null;
  for (let page = 0; page < 50; page++) {
    const q = cursor ? `&cursor=${encodeURIComponent(cursor)}` : '';
    const b = await api(`/tables/${tableId}/rows?cells=flat&limit=100${q}`);
    rows.push(...(b.rows || []));
    cursor = b.nextCursor || null;
    if (!cursor) break;
  }
  return rows;
}

export async function allSequences(workspaceId = CONFIG.workspaceId) {
  const seqs = [];
  let cursor = null;
  for (let page = 0; page < 100; page++) {
    const q = cursor ? `&cursor=${encodeURIComponent(cursor)}` : '';
    const b = await api(`/sequences?workspaceId=${workspaceId}&limit=100${q}`);
    seqs.push(...(b.sequences || []));
    cursor = b.nextCursor || null;
    if (!cursor) break;
  }
  return seqs;
}

export function tally(items, keyFn) {
  const t = {};
  for (const it of items) {
    const k = String(keyFn(it) ?? 'null');
    t[k] = (t[k] || 0) + 1;
  }
  return t;
}
