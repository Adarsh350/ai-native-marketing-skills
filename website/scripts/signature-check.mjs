// P10 + MD §2 preconditions (gate.mjs): without these a generic signature stays gate-green until the P12 critic (smoke S1, 2026-12-05).
// Pure so selftest can cover it without a full gate run. Returns [{ id, msg }] (all errors); [] when DESIGN.md has no `## Signature`.
export function signaturePreconditions(design, stillText) {
  if (!/^##\s+Signatures?\b/im.test(design || '')) return [];
  const out = [];
  let still, why = 'missing';
  if (stillText != null) {
    try { still = JSON.parse(stillText.replace(/^﻿/, '')).signature; if (!still) why = 'has no `signature` object'; } // PS 5.1 `Set-Content -Encoding UTF8` writes a BOM
    catch (e) { why = 'unparseable (' + String(e.message).split('\n')[0] + ')'; }
  }
  if (!still) out.push({ id: 'P10-still', msg: `.website/critic-still.json ${why}: run the P10 still critic (critique.md §Still mode)` });
  else if (!(Number.isInteger(still.score) && still.score >= 4 && still.brief_ok === true)) out.push({ id: 'P10-still', msg: `still critic signature ${JSON.stringify(still.score)}, brief_ok ${still.brief_ok}: rework the still before animating (build.md P10)` });
  const brief = design.split(/^##\s+Media brief\b/im)[1]?.split(/^##\s/m)[0] ?? '';
  // Accepts a bold label and curly quotes (LLM/Word output); the quoted noun must sit on one line.
  if (!/Real subject noun:\**\s*["“][^"”<>\r\n]{3,}["”]/i.test(brief)) out.push({ id: 'MD2-noun', msg: '## Media brief lacks `Real subject noun: "<the client\'s own words>"` (media.md §2)' });
  return out;
}
