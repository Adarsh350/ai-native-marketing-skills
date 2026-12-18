---
name: laya
description: "Run cheap local typed decisions (classify / score / yes-no) with the Laya model instead of spending Claude tokens. Use for: triaging cold-email or LinkedIn replies (interested / not interested / OOO / unsubscribe / referral / question), routing or scoring inbound email/tickets/leads, any 2-6 way text classification, or a yes/no gate over text, especially batches. Returns a calibrated confidence and an escalate flag so low-confidence items go to Claude. Do NOT use for open-ended judgment, generation, 10+ way choices (zero-shot skill routing scored ~3/8), or anything where a wrong answer is expensive without a human or Claude check."
argument-hint: "<text or batch> [preset]"
license: MIT
metadata:
  version: 1.0.0
  author: adarsh
  category: tooling
  updated: 2026-10-04
---

# Laya: local decision engine

Non-autoregressive classifier (repo `NandhaKishorM/laya`, cloned at `C:/Users/JobSearch/Documents/Codex/laya`). One forward pass per request, no generation, no API, **zero tokens and zero spend**. Answers carry a calibrated `answer_confidence`.

## Cascade rule (the whole point)

1. Run Laya on the item.
2. `escalate: false` → trust it, act, never involve Claude.
3. `escalate: true` (any confidence < `min_confidence`, default 0.9) → hand that item to Claude.

Measured 2026-10-04 on 51 self-written replies (6 labels, incl. Arabic/French): 70% accurate overall; at confidence >= 0.9 it answers 35% of items with **0 wrong**, at 0.7 it answers 57% with 4 wrong. Hence the 0.9 default. Self-written data skews optimistic: expect somewhat worse on real mail.

## Run it

```powershell
'{"texts":["Please remove me from your list.","Send pricing and a call Thursday?"],"preset":"reply_triage"}' | C:/Users/JobSearch/.laya-venv/Scripts/python C:/Users/JobSearch/.claude/scripts/laya_decide.py
```

- Output: one object per text, `{"answers":{qid:{"value","confidence"}},"escalate":bool}` (a list when you pass `texts`).
- Custom questions: pass `"questions"` instead of `"preset"` (Laya types: `choice` with `criteria` {label: description}, `score` with ordered `criteria` list, `noul` yes/no). Add presets in `PRESETS` inside `laya_decide.py`.
- Escalation gates on the FIRST question only (others are advisory); pass `"gate_all": true` to gate on all.
- Always batch via `texts`: model load dominates a single call.

## Limits (measured on this machine)

- ARM64 CPU: **~1.8 s per item (3 questions), ~45 s first load**. Not a speed win here; the win is zero tokens. Batch it, or keep one process resident (`laya-serve` from the `serve` extra) if a hook needs it.
- **Keep choices to 2-6 options.** A 24-way zero-shot skill router scored 3/8 on `route-fixtures.jsonl`. Never replace the routing digest with it.
- Zero-shot is weak where labels overlap ("interested" vs "question" got confused). Sharpen criteria text, or fine-tune (README "Fine-tune": 0.36 to 0.77) before widening scope.
- **Compliance is never a model call.** Unsubscribe/"remove me" is honored by keyword rule first; Laya only labels.

## Presets and evidence

| Preset | Measured | Status |
|---|---|---|
| `reply_triage` | 36/51 overall; 18 answered at >=0.9, 0 wrong. Weak on `question` vs `interested` and on `referral` | pre-sort only: the ~35% it clears are free, the rest go to Claude/you |
| `inbound_email` | 25/30 overall, but only 13/30 reach confidence 0.7 (13/13 right); misses security/OTP/ToS mail as newsletter | **experimental**: sort/prioritise only, never auto-reply, archive or delete on its label |
| risk gate (does a prompt touch auth/payments/migration/deploy/secrets) | Laya 27/30 vs your keyword rule 30/30 | **do not wire**: keywords win |

## Where it plugs in

`outreach` Phase 8 and `origami` (origami-webhooks mode) (`sequence.reply.received`): classify each reply with `reply_triage` before alerting Slack. Candidate next: inbound Gmail triage, lead/ICP yes-no gate.

## Environment notes (Windows ARM64)

- venv: `C:/Users/JobSearch/.laya-venv`. torch has no ARM64 wheel on PyPI; install from `https://download.pytorch.org/whl/cpu` first, then `pip install -e ".[serve,mcp,structured,onnx,langchain]"` from the repo.
- `llamaindex` and `crewai` extras fail (tiktoken needs a Rust build); their tests skip.
- HF download needs the Windows cert store: `truststore` is installed and injected via `Lib/site-packages/zz_truststore.pth`. Never disable verification.
- Tests: `python scripts/test_suites.py` (set `PYTHONUTF8=1`). 72/73 suites pass; `test_tokenizer_cache.py` fails on `os.symlink` (needs a symlink privilege Windows lacks without Developer Mode), not a code fault.
- Checkpoints download once to the HF cache (~1 GB, free).

## Related skills

**Iyara work?** Load `iyara-labs` for context; the reply labels above are Iyara cold-outreach labels. Client work: ignore them and pass your own `questions`.

- `outreach`, `origami` (origami-webhooks mode), `linkedin`: call Laya to label replies. WHEN: a `sequence.reply.received` event or a batch of replies needs sorting.
- `measure-harness`: WHEN: validating a new preset or widening scope; compare Laya vs Claude on a frozen labeled set before trusting it.
- `route`: Laya is NOT a skill router (see Limits); keep routing on the digest.
