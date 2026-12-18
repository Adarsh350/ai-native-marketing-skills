// Origami campaign health check. FREE (read-only, spends zero credits).
// Usage: node health.mjs        Exit 0 = all normal, 1 = anomalies flagged.
import { CONFIG, api, allRows, allSequences, tally } from './og.mjs';

const anomalies = [];
const out = (s = '') => console.log(s);

// 1. Credits
const credits = await api('/account/credits');
const now = new Date();
let reset = new Date(now.getFullYear(), now.getMonth(), 25);
if (now.getDate() >= 25) reset = new Date(now.getFullYear(), now.getMonth() + 1, 25);
const daysToReset = Math.ceil((reset - now) / 86400000);
out(`CREDITS: ${credits.balance} (reset in ~${daysToReset} days on the 25th — no rollover, spend down before then)`);

// 2. Campaign pause state per column
out('\nCAMPAIGN COLUMNS:');
for (const col of CONFIG.campaignColumns) {
  const c = await api(`/tables/${CONFIG.tableId}/columns/${col.id}/campaign`);
  const state = c.paused ? 'PAUSED' : 'LIVE (sending daily)';
  out(`  ${col.label}: ${state}`);
  if (!c.paused) anomalies.push(`${col.label} is LIVE — it keeps sending daily until paused. Intentional?`);
}

// 3. Sequence tallies + replies
const seqs = await allSequences();
out(`\nSEQUENCES: ${seqs.length} total`);
for (const col of CONFIG.campaignColumns) {
  const mine = seqs.filter(s => s.columnId === col.id);
  out(`  ${col.label}: ${mine.length} | status ${JSON.stringify(tally(mine, s => s.status))} | sendStatus ${JSON.stringify(tally(mine, s => s.sendStatus))} | stopReason ${JSON.stringify(tally(mine, s => s.stopReason))}`);
}

const replySeqs = seqs.filter(s => /repl/i.test(String(s.stopReason)) || /repl/i.test(String(s.status)));
const rows = await allRows();
const rowById = new Map(rows.map(r => [r.id, r]));

if (replySeqs.length) {
  out(`\nREPLIES (${replySeqs.length}) — every one of these is a human waiting on you:`);
  for (const s of replySeqs) {
    const r = rowById.get(s.rowId) || {};
    out(`  ${r.firstname || r.ownername || '?'} — ${r.company || '?'} <${r.email || '?'}> [${s.columnId === CONFIG.campaignColumns[0].id ? 'Arm A' : 'Arm B'}]`);
  }
  anomalies.push(`${replySeqs.length} repliers in the table — confirm each has been answered (health can't see your inbox).`);
}

// 4. Lead hygiene on the table
const noName = rows.filter(r => !r.firstname && !r['extracted-first-name']).length;
const noCompany = rows.filter(r => !r.company).length;
const noEmail = rows.filter(r => !r.email).length;
out(`\nLEAD HYGIENE: ${rows.length} rows | missing first name: ${noName} | missing company: ${noCompany} | missing email: ${noEmail}`);
out('  (rows missing FirstName or Company must be SKIPPED by the sequencer, never greeted "Hi there")');

// 5. Verdict
out('');
if (anomalies.length) {
  for (const a of anomalies) out('!! ' + a);
  process.exit(1);
}
out('OK: no anomalies.');
