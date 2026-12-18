// Campaign pause/resume/status for the configured sequencer columns. FREE reads; pause/resume are reversible writes.
// Usage:
//   node campaign.mjs status
//   node campaign.mjs pause
//   node campaign.mjs resume --qa-passed     (refuses without the flag — run qa.mjs first)
import { CONFIG, api } from './og.mjs';

const cmd = process.argv[2];
if (!['status', 'pause', 'resume'].includes(cmd)) {
  console.log('Usage: node campaign.mjs status|pause|resume [--qa-passed]');
  process.exit(2);
}
if (cmd === 'resume' && !process.argv.includes('--qa-passed')) {
  console.log('REFUSED: resume requires --qa-passed.\nRun `node qa.mjs` first; only resume when it exits 0 (VERDICT: CLEAN).');
  process.exit(1);
}

for (const col of CONFIG.campaignColumns) {
  const base = `/tables/${CONFIG.tableId}/columns/${col.id}/campaign`;
  try {
    if (cmd === 'status') {
      const c = await api(base);
      console.log(`${col.label}: ${c.paused ? 'PAUSED' : 'LIVE (sending daily)'}`);
    } else {
      const c = await api(`${base}/${cmd}`, { method: 'POST', body: '{}' });
      console.log(`${col.label}: ${cmd} -> ${JSON.stringify(c)}`);
    }
  } catch (e) {
    console.log(`${col.label}: ${cmd} FAILED -> ${e.message}\n  Fallback: toggle it in the Origami UI (workspace ${CONFIG.workspaceId}).`);
    process.exitCode = 1;
  }
}
