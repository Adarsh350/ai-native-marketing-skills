// Spend-capped Origami list-building run. Implements the proven control recipe:
// fresh agent + small ask, credit floor at HALF the budget (settlement ~doubles spend-at-cancel),
// 10-second polls, auto-cancel at the floor.
//
// SPENDS CREDITS. Dry-run by default; nothing launches without --confirm.
// Usage:
//   node run-list.mjs --prompt-file brief.txt --budget 400            (dry run: prints the plan)
//   node run-list.mjs --prompt-file brief.txt --budget 400 --confirm  (launches, ~5-30 min)
// --budget = TOTAL credits you are willing to lose on this run, settlement included.
import fs from 'node:fs';
import { api } from './og.mjs';

const arg = f => { const i = process.argv.indexOf(f); return i > -1 ? process.argv[i + 1] : null; };
const promptFile = arg('--prompt-file');
const promptInline = arg('--prompt');
const budget = Number(arg('--budget'));
const maxMinutes = Number(arg('--max-minutes')) || 30;
const confirm = process.argv.includes('--confirm');

const prompt = promptFile ? fs.readFileSync(promptFile, 'utf8').trim() : promptInline;
if (!prompt || !budget || budget < 20) {
  console.log('Usage: node run-list.mjs --prompt-file <file> --budget <credits> [--confirm] [--max-minutes 30]');
  process.exit(2);
}

const start = (await api('/account/credits')).balance;
const floor = start - Math.ceil(budget / 2); // cancel at half: settlement roughly doubles it
console.log(`PLAN
  balance now:      ${start} credits
  budget (max loss): ${budget} credits
  cancel floor:      ${floor} (cancel at half-spend; settlement ~doubles spend-at-cancel)
  poll cadence:      10s   | hard stop: ${maxMinutes} min
  prompt (${prompt.length} chars): ${prompt.slice(0, 200).replace(/\n/g, ' ')}${prompt.length > 200 ? '…' : ''}`);

if (start < budget) console.log(`!! balance ${start} < budget ${budget} — the run can drain to 0 and freeze enrichment cells`);
if (!confirm) {
  // No process.exit here: on Windows, exiting with fetch handles still open trips a libuv assertion.
  console.log('\nDRY RUN — nothing launched. Re-run with --confirm to spend credits.');
} else {

console.log('\nLAUNCHING…');
const created = await api('/agents', { method: 'POST', body: JSON.stringify({ prompt }) });
const agentId = created.agent?.id, runId = created.run?.id;
console.log(`agent ${agentId} run ${runId}`);

let cancelled = false;
const deadline = Date.now() + maxMinutes * 60000;
let run = created.run;
while (true) {
  await new Promise(r => setTimeout(r, 10000));
  const bal = (await api('/account/credits')).balance;
  run = await api(`/agents/${agentId}/runs/${runId}`);
  process.stdout.write(`  balance ${bal} (spent ${start - bal}) status ${run.status}\n`);
  if (run.status !== 'running') break;
  if (!cancelled && (bal <= floor || Date.now() > deadline)) {
    console.log(`  ${bal <= floor ? 'FLOOR HIT' : 'TIME CAP'} -> cancelling (settlement will keep charging for a while)`);
    await api(`/agents/${agentId}/cancel`, { method: 'POST', body: '{}' }).catch(e => console.log('  cancel failed: ' + e.message));
    cancelled = true;
  }
}

// Let enrichment cells settle before reading true cost (settling spend contaminates the next run's math).
console.log('SETTLING (waiting for cells.running -> 0, up to 10 min)…');
const tables = run.response?.tables || [];
for (let i = 0; i < 20; i++) {
  const states = [];
  for (const t of tables) {
    const fresh = await api('/tables/' + t.id);
    states.push(fresh.cells?.running ?? 0);
  }
  if (states.every(x => x === 0)) break;
  await new Promise(r => setTimeout(r, 30000));
}

const end = (await api('/account/credits')).balance;
console.log(`\nDONE status=${run.status}${cancelled ? ' (cancelled by guardrail)' : ''}
  true cost: ${start - end} credits (budget was ${budget})
  balance:   ${end}`);
for (const t of tables) {
  const fresh = await api('/tables/' + t.id);
  console.log(`  table "${fresh.name}": ${fresh.leadCount} rows -> ${fresh.url}`);
}
console.log('\nNEXT: log this run in ~/.claude/skills/iyara-labs/origami-runs-log.md (coverage map + cost).');
}
