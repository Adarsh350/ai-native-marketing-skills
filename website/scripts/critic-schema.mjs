// critic-schema: validates a critic JSON (references/critique.md §Gate contract). Pure: no process.exit.
// Structural problems throw Error (unusable file); range / enum problems are returned in `errs`.
import { readFileSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const KEYS = ['hierarchy', 'typography', 'colour_roles', 'layout_rhythm', 'copy_specificity', 'proof_integrity', 'motion_restraint', 'mobile_native'];
// Judged (non-script) rows of references/mobile-native.md §10. Response, Performance, Parity and SEO, Accessibility are covered or manual by motion-qa / check-indexability / a11y.
export const MN10 = ['first_screen', 'reach_flow', 'native_patterns', 'type_composition', 'motion_gesture', 'signature_moment'];
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8').replace(/^﻿/, '')); // PS 5.1 `Set-Content -Encoding UTF8` writes a BOM
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const hasPass = (o) => o && typeof o === 'object' && Object.entries(o).some(([k, v]) => k === 'pass' || hasPass(v));
export function loadCritic(p, round) {
  let c; try { c = readJson(p); } catch (e) { throw new Error(`${basename(p)}: unreadable JSON (${e.message})`); }
  const bad = (m) => { throw new Error(`${basename(p)}: ${m}`); };
  if (!c || typeof c !== 'object' || Array.isArray(c)) bad('critic file must be a JSON object');
  const errs = [], range = (m) => errs.push(`${basename(p)}: ${m}`);
  if (hasPass(c)) bad('a `pass` key is not allowed; the gate decides');
  if (!int(c.round, 1, Number.MAX_SAFE_INTEGER) || c.round !== round) range(`round must be a positive integer equal to the file name (${round})`);
  if ('contract' in c && !int(c.contract, 1, 99)) range('contract must be an integer 1-99');
  const ks = Object.keys(c.scores || {});
  if (ks.length !== 8 || !KEYS.every((k) => ks.includes(k))) bad('scores must have exactly the eight category keys');
  for (const k of KEYS) if (!int(c.scores[k], 1, 10)) range(`score ${k} must be an integer 1-10`);
  const s = c.signature;
  if (!s || typeof s.score !== 'number' || typeof s.brief_ok !== 'boolean' || !Array.isArray(s.evidence) || s.evidence.length !== 5 || !s.evidence.every((e) => typeof e === 'string')) bad('signature needs score 1-5, brief_ok boolean, evidence of 5 strings');
  if (!int(s.score, 1, 5)) range('signature.score must be an integer 1-5');
  if (!Array.isArray(c.findings)) bad('findings must be an array');
  let ids; try { ids = new Set(readJson(join(here, 'slop-rules.json')).map((r) => r.id)); } catch (e) { throw new Error('slop-rules.json: ' + e.message); }
  for (const f of c.findings) {
    if (!['route', 'tree', 'section', 'tell', 'fix'].every((k) => typeof f?.[k] === 'string')) bad('each finding needs string route, tree, section, tell, fix');
    if (!['mobile', 'desktop', 'both'].includes(f.tree)) range(`finding tree must be mobile|desktop|both, got ${f.tree}`);
    if (!(ids.has(f.tell) || f.tell === 'REF' || /^(?:[JR]\d{2}|MN\d{1,2}|TF9\.[1-9])$/.test(f.tell) || f.tell.startsWith('NEW:'))) range(`finding tell "${f.tell}" must be a slop-rules id, Jnn, Rnn, MNn, TF9.n, "REF" or "NEW:..."`);
    if ('category' in f && ![...KEYS, 'signature'].includes(f.category)) range(`finding category must be a score key or "signature", got ${f.category}`);
  }
  if (!c.findings.length && !(KEYS.every((k) => c.scores[k] === 10) && s.score === 5)) range('findings may be empty only if every score is 10 and signature 5');
  if (!c.mn10 || typeof c.mn10 !== 'object' || Array.isArray(c.mn10)) bad(`mn10 must be an object with the six ids: ${MN10.join(', ')}`);
  for (const id of MN10) if (c.mn10[id] !== 'pass' && c.mn10[id] !== 'fail') range(`mn10.${id} must be "pass" or "fail"`);
  for (const id of Object.keys(c.mn10)) if (!MN10.includes(id)) range(`mn10.${id} is not a judged MN §10 row`);
  return { c, errs };
}
