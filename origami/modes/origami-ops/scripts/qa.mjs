// Draft QA gate — automated defect scan implementing IYARA-COLD-EMAIL-COPY-STANDARDS.md §6A.
// FREE (read-only). Usage:
//   node qa.mjs             scan PENDING (unsent) drafts only — the pre-send gate
//   node qa.mjs --all       scan everything including already-sent copy (audit mode)
// Exit 0 = clean (safe to enable sending), 1 = HARD violations (do NOT send), 2 = config/API error.
import { CONFIG, allRows } from './og.mjs';

const scanAll = process.argv.includes('--all');

// level HARD blocks sending; WARN is reported but doesn't block.
const RULES = [
  { id: 'em-dash', level: 'HARD', where: 'any', re: /—/, why: 'em dash — absolute Iyara ban' },
  { id: 'dollar-in-subject', level: 'HARD', where: 'subject', re: /\$/, why: '"$" in subject = spam trigger + June defect' },
  { id: 'hi-there', level: 'HARD', where: 'body', re: /\bHi there\b/, why: 'row missing FirstName must be skipped, not greeted generically' },
  { id: 'empty-greeting', level: 'HARD', where: 'body', re: /^Hi ?,/m, why: 'merge produced an empty first name' },
  { id: 'merge-artifact', level: 'HARD', where: 'any', re: /\{\{|\}\}|\bundefined\b|\[FirstName\]|\[Company\]/, why: 'unresolved merge token' },
  { id: 'banned-claim', level: 'HARD', where: 'any', re: /\$20k\/day|\$20,000\/day|700k arrivals|\b21x\b/i, why: 'fabricated/dead stat from the June incident' },
  { id: 'superlative', level: 'HARD', where: 'any', re: /#1|\b(guaranteed|award-winning|world-class|unparalleled|premier)\b/i, why: 'UAE Media Law + brand ban' },
  { id: 'jargon', level: 'HARD', where: 'any', re: /\b(GEO|AEO|SERP)\b|\bschema markup\b|\banswer engine\b|\bLLM\b/, why: 'prospect-facing jargon ban' },
  { id: 'emoji', level: 'HARD', where: 'any', re: /\p{Extended_Pictographic}/u, why: 'no emoji in cold email' },
  { id: 'exclamation', level: 'HARD', where: 'body', re: /!/, why: 'no exclamation marks in body copy' },
  { id: 'en-dash', level: 'WARN', where: 'any', re: /–/, why: 'en dash — usually an em-dash workaround, check it' },
  { id: 'hype-word', level: 'WARN', where: 'any', re: /\b(best|leading|top-rated|cutting-edge|revolutioniz\w*|game-chang\w*|seamless|transform\w*|empower\w*|unlock|unleash|elevate|supercharge|bespoke)\b/i, why: 'agency-hype ban list' },
];

const APPROVED_LINKS = ['cal.eu/adarsh/quick-chat', 'iyaralabs.com'];

function scanMessage(subject, body, companyName) {
  // The prospect's own trade name is always legitimate — mask it so rules
  // don't fire on "PREMIER HOMES REALTY" or "Texas Best Realty".
  if (companyName) {
    const esc = companyName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const mask = new RegExp(esc, 'gi');
    subject = subject.replace(mask, 'COMPANYNAME');
    body = body.replace(mask, 'COMPANYNAME');
  }
  const hits = [];
  for (const r of RULES) {
    const txt = r.where === 'subject' ? subject : r.where === 'body' ? body : subject + '\n' + body;
    const m = txt.match(r.re);
    if (m) hits.push({ ...r, sample: m[0] });
  }
  const words = body.trim().split(/\s+/).length;
  if (words > 130) hits.push({ id: 'over-length', level: 'WARN', why: `body is ${words} words (register is <120)` });
  for (const link of body.match(/https?:\/\/[^\s)>"]+/g) || []) {
    if (!APPROVED_LINKS.some(a => link.includes(a))) {
      hits.push({ id: 'unapproved-link', level: 'WARN', why: 'link not in approved list: ' + link });
    }
  }
  return hits;
}

const rows = await allRows();
const byRule = {}; // id -> {level, why, count, samples[]}
let scanned = 0, hardMsgs = 0;
const incompleteWithDraft = [];

for (const row of rows) {
  const rowIncomplete = (!row.firstname && !row['extracted-first-name']) || !row.company;
  for (const col of CONFIG.campaignColumns) {
    let cell = row[col.slug];
    if (cell == null) continue;
    if (typeof cell === 'string') { try { cell = JSON.parse(cell); } catch { continue; } }
    if (!cell.email_body && !cell.subject_line) continue;
    const pending = cell.sendStatus !== 'sent';
    if (!scanAll && !pending) continue;
    scanned++;
    if (rowIncomplete && pending) incompleteWithDraft.push(`${row.id.slice(0, 8)} (${row.company || 'no company'})`);
    const hits = scanMessage(cell.subject_line || '', cell.email_body || '', row.company);
    if (hits.some(h => h.level === 'HARD')) hardMsgs++;
    for (const h of hits) {
      byRule[h.id] ??= { level: h.level, why: h.why, count: 0, samples: [] };
      byRule[h.id].count++;
      if (byRule[h.id].samples.length < 3) {
        byRule[h.id].samples.push(`${row.company || row.id.slice(0, 8)} [${col.slug}]${h.sample ? ': "' + String(h.sample).slice(0, 40) + '"' : ''}`);
      }
    }
  }
}

console.log(`QA SCAN (${scanAll ? 'ALL messages' : 'PENDING drafts only'}): ${scanned} messages scanned across ${rows.length} rows\n`);
const ids = Object.keys(byRule).sort((a, b) => (byRule[a].level === byRule[b].level ? byRule[b].count - byRule[a].count : byRule[a].level === 'HARD' ? -1 : 1));
for (const id of ids) {
  const r = byRule[id];
  console.log(`${r.level === 'HARD' ? 'FAIL' : 'warn'}  ${id}: ${r.count} messages — ${r.why}`);
  for (const s of r.samples) console.log(`        e.g. ${s}`);
}
if (incompleteWithDraft.length) {
  console.log(`FAIL  draft-on-incomplete-row: ${incompleteWithDraft.length} pending drafts on rows missing FirstName/Company (must skip): ${incompleteWithDraft.slice(0, 3).join(', ')}`);
}

const hardRules = ids.filter(id => byRule[id].level === 'HARD').length + (incompleteWithDraft.length ? 1 : 0);
console.log(`\n${hardRules ? `VERDICT: BLOCKED — ${hardMsgs} messages carry HARD violations. Do NOT enable sending. Regenerate from the v5 templates.` : scanned ? 'VERDICT: CLEAN — safe to enable sending.' : 'VERDICT: nothing to scan (no matching drafts).'}`);
process.exit(hardRules ? 1 : 0);
