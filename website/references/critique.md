# Critique briefs

Two briefs for one kind of judge: a **fresh-context Opus `high`** call that is read-only, reports every finding (no severity filter, no "be conservative"), and never sees earlier rounds' scores. Tells are cited by id from `slop-tells.md`. Floors: TF `taste-floor.md`, MN `mobile-native.md`, MD `media.md`.

| Where | Brief | Writes | Decides |
|---|---|---|---|
| P7 plan critique | §Plan | `PLAN-CRITIQUE.md` | P7 exit: zero open `generic`/`unsourced` |
| P10 signature still | §Render, still mode | `.website/critic-still.json` | signature ≥4 before the user's visual confirm |
| P12 gate | §Render, gate mode | `.website/critic-<N>.json` (N = gate run) | `gate.mjs`, never the session (§Gate contract) |
| Bench (calibration, skill A/B) | §Bench | `<run>/<id>.critic.json`, `calib/<name>/<pair>-<AB|BA>.json` | `bench/bench.mjs` only; never a gate |

Light tier: the session runs the §Plan checklist itself; §Render is unchanged at every tier. The P12 ladder escalates the fixer (`phases/gate.md` §5), never the critic: every run's critic is a fresh Opus `high` with this brief.

## §Plan (P7)

**Inputs** (paths only; the judge reads them): the chosen concept and its tokens, which is DESIGN.md `## Concept`, `## Signature`, `## Media brief`, `## Motion`, `## Mobile`, `## Tokens` and `tokens.css`/`tokens.ts`. Read-only context so J02, J06 and J10-J16 can be judged: BRIEF.md, PRODUCT.md, RESEARCH.md `## Visitor questions`, IA.md (routes, section order, the planned form of each section), COPY.md in full, the row ids and confirmers in PROOF.md. No screenshots exist yet; no code is read.

**Brief** (paste with the paths):
> You are judging a website plan before any code exists. Your job is to find where it will come out generic. Read the inputs. Then:
> 1. **Name the template this resembles.** Name a real one (a builder starter, a UI-kit landing block, a category leader's homepage, an award-site trope). "Nothing" is not an answer. Say how close it is and what makes it so. If it matches the template the concept itself said to avoid, that is a `generic` finding.
> 2. **Judge J01-J16** from `slop-tells.md` against the plan: J01 on the token palette; J02 on IA section order versus the ranked visitor questions; J03 on the spacing scale and the density plan; J04 on whether every token has one role; J05 on the planned hero; J06 by putting a competitor's name on the concept, signature and h1; J07 on the content forms in IA; J08 on `## Motion`; J09 on `## Mobile` and the mobile signature; J10 on PROOF rows; J11 on label lines above, below or beside COPY.md headings; J12 on numbers with captions and the order of quote and numbers in COPY.md, and the content forms in IA; J13 on the content forms in IA; J14 on how COPY.md places offers and callouts; J15 on how IA and COPY.md mark the recommended pricing tier; J16 on section headings in COPY.md. Use `n/a` only when the plan has no such element (for example no proof at all).
> 3. **Check the signature brief** against TF §9 items 1-5 and MD §2: is the subject noun quoted from client material, and does the builder-template line actually name something a template cannot do?
> 4. Every finding is `generic` (would ship as a template look), `unsourced` (a claim, number, asset or palette choice with no source in the docs), `risk` (will likely break a floor at build) or `note`. Quote the evidence: doc, heading and the words. Give a fix that names what to put in its place, not only what to remove.
> Return only the JSON below.

**Output** (fenced block at the top of `PLAN-CRITIQUE.md`):
```json
{
  "resembles": { "template": "string", "closeness": 1, "why": "string" },
  "judged": [ { "id": "J01", "verdict": "pass|fail|n/a", "evidence": "string" } ],
  "findings": [ { "doc": "DESIGN.md", "section": "## Tokens", "tell": "J01", "kind": "generic|unsourced|risk|note", "fix": "string" } ]
}
```
`closeness` is 1 (unrelated) to 5 (a reskin). `judged` holds exactly J01-J16 in order. A failed J verdict also appears as a finding. **Exit:** zero `generic` or `unsourced` findings left open. The session fixes the docs (copy changes go through `human-writing`, as P5 amendments) and re-runs §Plan in a fresh context; at most 3 runs, the third at Opus `xhigh`; findings still open after that go to the user. `closeness` ≥4 is always `generic`.

## §Render (P10 still, P12 gate)

**Inputs, never code:** the capture manifest from `motion-qa --capture` (full-page PNGs per route at 390 on the mobile tree and 1440 on the desktop tree, plus the 6-frame signature strip); BRIEF.md; COPY.md; DESIGN.md; PROOF.md (so proof integrity is checked against confirmed rows, not guessed from looks); GATE.json `findings` from motion-qa/a11y (id, route, tree) and `metrics`; `templates/visuals/LEDGER.md` (input for TF §9 item 4). If BRIEF names a reference site, also its captures (see Reference benchmark). The judge gets no source, diff, component names or previous critic files.

**Render items.**
- (a) Use `shotMeta` in the capture manifest.json (route, ctx, tree, kind, signature). A strip is signature evidence only when `signature: true`.
- (b) Each tree scores at its weakest locale, RTL included.
- (c) `templates/visuals/LEDGER.md` is the input for TF §9 item 4.
- (d) Finding evidence is GATE.json `findings` from motion-qa/a11y (id, route, tree) and `metrics`; there is no `summary`.
- (e) chromium-390 and chromium-1440 are the scored views. webkit-*, landscape, reduced and nojs contexts can only lower `mobile_native`.
- (f) A stand-in BRIEF noun alone is not a reason for `brief_ok: false`.

**Legacy fallback (edit mode on a site built without this skill).** When IA.md, COPY.md or PROOF.md are missing, the critic judges each changed section against the visitor question its current copy answers (stated in the brief by the session, read off the section's own heading and first sentence), and scores `proof_integrity` against the PROOF.md that edit mode builds from the claims already on the site, each row marked confirmed or unverified (`phases/edit.md` step 1). A missing document never scores a category as 10 or as n/a.

**Brief** (paste with the paths):
> You are the final design critic for a site that is about to ship. You see renders and the documents that specified them, not code. Score each category below from 1 to 10 against its anchors, taking the weaker tree. Score the signature against TF §9 items 1-5. Apply the tell caps. A tell waived by a DESIGN.md Ban override is reported as a finding whose fix reads "waived: DESIGN.md <rule>", with no cap, only if the override has the TF intro format (`<operator name>, YYYY-MM-DD: "…"` plus the operator's why quoted); you cannot verify who typed it, so report its provenance as unverifiable, and never accept an override without that format. Every score below 8 needs at least one finding. Every finding names a route, a tree, a page section, a tell id and a concrete fix. Report everything you see, small or large; the gate does the filtering. Do not reward effort, volume or polish that hides a generic structure. Return only the JSON in §Gate contract.

### Categories (`scores` keys)

| Key | Judges | 4 | 6 | 8 | 10 |
|---|---|---|---|---|---|
| `hierarchy` | What the eye lands on, and in what order | Elements compete; the first thing seen is not the point | h1 clear, lower levels blur; the primary action has to be looked for | One entry point per screen; reading order follows IA; primary action obvious at 390 and 1440 | Reading only the largest elements answers the visitor's top question |
| `typography` | Faces, scale, measure, detail | Banned or default face (S04); no scale; cramped caps | Decent pair, timid steps, measure too wide, widows | Face chosen for a reason; clear steps; 65-75ch; balanced headings; tabular figures where numbers align | Type carries the brand idea; caps tracking, figures and line breaks consistent across both trees |
| `colour_roles` | Palette and whether tokens keep their roles | Default palette or a J01 cluster | Own palette, but roles drift (J04), glow (S26, S28) or the accent is everywhere | Every colour maps to one token role; one accent used sparingly; contrast holds; browser surfaces themed | Palette comes from the subject and is recognisable with the logo covered |
| `layout_rhythm` | Section order, density, pacing | Template order (J02), uniform spacing (J03), cards everywhere (J07) | Varied, but the variation is arbitrary | Order from visitor questions; dense against airy; one full-bleed moment; edges align | Paced like an edit: every change of density or scale lands where the argument turns |
| `copy_specificity` | Whether the words could belong to anyone else | Fits any competitor; C-tells visible | Specific in places; hero and CTAs generic | Each heading answers a visitor question in the client's words; CTAs name the action; matches COPY.md | A reader learns facts only this client could state, in a voice the client would recognise |
| `proof_integrity` | Numbers, quotes, logos, ratings | Unsourced or invented-looking (J10) | Sourced but vague: anonymous quotes, numbers with no source or context | Every proof element is a confirmed PROOF row, attributed, next to the claim it backs; the named quote leads where PROOF.md has one; numbers follow inside sentences | Proof is specific and checkable (named people, dated results) and sits where doubt arises |
| `motion_restraint` | Whether motion means something | Reveals on everything (J08); R06/R07 in GATE.json findings | Mostly restrained; a second moment competes or the reduced-motion state is lossy | One authored moment per page; UI motion per TF §5; reduced-motion still reads complete; motion-qa clean | Motion explains the product or subject; removing it would lose information |
| `mobile_native` | Whether the phone was designed | Shrunk desktop (J09); hover-only content; overflow | Own layout, but desktop patterns: centred modals, tiny nav | Own comp per MN §3-4; thumb-zone primary action; native patterns where they belong; mobile crops | Feels built for the phone; first screen clear in 3s at 390×664 |

`mobile_native` also carries MN §10: judge the six visual rows and record each in `mn10` as `pass` (it would score 4 or 5) or `fail`. The ids, in MN §10 order: `first_screen`, `reach_flow`, `native_patterns`, `type_composition`, `motion_gesture`, `signature_moment`. Any `fail` row caps `mobile_native` at 6. The runtime rows (Response, Performance, Parity and SEO, Accessibility) are scored by `gate.mjs` from script findings, not by you.

### Tell caps

A confirmed judged tell, or an S-pattern visible on the render, caps its category, whatever else is good:

| Tell | Cap |
|---|---|
| J01, J04 | `colour_roles` ≤6 (J01 ≤5) |
| S26, S28 (glow on render, except the §9 signature's light, image scrims, mask fades, and glass on a fixed or overlay element that has a reason, TF §3, §9.6; glass as decoration is not excepted) | `colour_roles` ≤6 |
| S05, S30 (gradient on render, except the §9 signature's light, image scrims and mask fades, TF §3) | `colour_roles` ≤6 |
| S25 (gradient text, `background-clip: text`; no exception) | `colour_roles` ≤6 |
| J02, J03, J07 | `layout_rhythm` ≤6 |
| J12 | `proof_integrity` ≤6 |
| J11, J13, J14, J15 | `hierarchy` ≤7 |
| J05 | `signature.score` ≤3 when the hero carries the signature, else `hierarchy` ≤7 |
| J06 | `signature.score` ≤2 and `copy_specificity` ≤6 |
| J16 | `copy_specificity` ≤6 |
| J08 | `motion_restraint` ≤5 |
| J09 | `mobile_native` ≤4 |
| J10 | `proof_integrity` ≤3 |

### Signature (TF §9)

Judge the brief first (TF §9.8): is the subject noun in MD §2 quoted from client material, and does the logo-swap answer hold? If not, `brief_ok` is false and `score` is 1. Otherwise score 1-5 on TF §9 items 1-5 for the weaker tree: 1 banned or generic, 3 on-brief but templatable, 4 passes items 2-5 with evidence, 5 a competitor could not reproduce it without the client's assets or code. `evidence` holds five strings, one per item, quoting what you saw in the strip or stills.

### Reference benchmark

When BRIEF names a reference site (`reference: <path or url>`, for `tier: award`; its homepage is captured with the same script), compare **craft, not content**: precision of type, light and surface, how motion is staged and paced, mobile treatment, finish of states. Do not penalise a different subject, palette or layout. For each category, decide below / level / above the reference. At `tier: award`, a category clearly below the reference is capped at 7 and gets a `REF` finding naming what the reference does that this build does not. At other tiers `REF` findings are advisory and cap nothing.

### Still mode (P10)

Inputs: the signature still at 390 and 1440, BRIEF, DESIGN.md `## Concept`, `## Signature`, `## Media brief`, `## Tokens`. Score only the signature, with the same rules. One run: §Variance applies to P12 critics only, because the operator confirms the still anyway. Output `{ "round": 0, "signature": {...}, "findings": [...] }` to `.website/critic-still.json`. Below 4, rework the still before the user sees it; at 4 or above, the user confirms the still and hero comp per tree, then it is animated (`phases/build.md` P10). `gate.mjs` fails `P10-still` while this file is missing or below 4 (or `brief_ok` false), and `MD2-noun` while `## Media brief` lacks the quoted `Real subject noun` line, whenever DESIGN.md has a `## Signature`.

## §Variance

One critic run per gate run is the default. A **second independent run** (fresh context, same inputs) is **mandatory** when any score is exactly 8 or the signature exactly 4 (the signature trigger is skipped under `trees: single`); `gate.mjs` exits 1 ("threshold score: second critic run required") until `.website/critic-<N>-b.json` exists. It is optional otherwise. `gate.mjs` merges the two runs:
- **Category:** if the runs differ by more than 2, or either run is below 8, take the lower; otherwise take the floor of the mean. A run below the bar is never averaged past it.
- **Signature:** always the lower score (a 5-point scale is too coarse to average); `brief_ok` is false if either run says false.
- **Findings:** the union, with exact-duplicate objects removed.
Each pair that differs by more than 2 is recorded in `GATE.json.critic.variance`, because it usually means the anchors were read differently; the next brief is unchanged, so the judge stays blind to it.

## §Bench

Used by `bench/bench.mjs` (protocol in `bench/README.md`). Same judge as §Render: fresh Opus `high`, read-only, reports everything. The bench critic sees exactly what the owner saw: 1-4 full-screen tiles per view (4 when the page is 4 or more screens tall; desktop 1440x900, mobile 390x844 at DPR 2), spread evenly down the page (top, ..., bottom) and not necessarily contiguous, plus one context line, plus the bench brief for bench pages only. No source, no DESIGN.md, no earlier scores.

- **Judged keys.** `hierarchy`, `typography`, `colour_roles`, `copy_specificity`, `mobile_native`. Score the other keys (`layout_rhythm`, `proof_integrity`, `motion_restraint`) as usual but the bench ignores them: stills cannot show them. `signature` is recorded, never judged.
- **Verdict.** Derived by `bench.mjs`, never by the critic: the minimum judged key; 8 or more is excellent, 5 or less is weak, otherwise acceptable.
- **Absolute brief.** Inputs: the tiles listed in `jobs.json` for the page, the context line, the bench brief when present. Output the standard critic JSON (§Gate contract, `loadCritic(f, 1)`) to `<run>/<id>.critic.json`: `"round": 1`, `"contract": 2`, all eight `scores` keys (masked keys are still scored), a finding for every key below 8 (with that `category`), and `signature` with `score`, `brief_ok` and exactly 5 evidence strings. Do not mention which skill version produced the page. Rules for stills:
  - **Rows stills cannot show.** `reach_flow` and `motion_gesture` are always filled `pass`. The "any `fail` row caps `mobile_native` at 6" cap applies only to rows judgeable in stills (`first_screen`, `native_patterns`, `type_composition`, `signature_moment`); the other tell caps apply as usual.
  - **No brief.** Corpus pages have no brief: set `brief_ok` true and score `signature` only as "one authored, non-template idea" (TF §9 items 1-5 as far as stills show).
- **Pairwise brief.** Inputs: the job's `first` and `second` tile lists in `jobs.json` (`inputs` is the same tiles, first then second) with their context lines `firstWhat` and `secondWhat`, labelled First and Second. Question: "Which is the better-made website?" Output (`pair` and `order` must equal the jobs.json `pair` and `order`, or `calib-score` rejects the file) `{ "pair": "<pair id>", "order": "AB" | "BA", "winner": "first" | "second" | "tie", "why": "<one sentence>" }` (`first` = the page shown first) to `calib/<name>/<pair>-AB.json`; run again with the order swapped to `calib/<name>/<pair>-BA.json`. `calib-score` reads `winner`. A tie in one order only, or opposite picks across orders, is a flip and is excluded from agreement; a tie in both orders is a tie.
- **Blindness.** Same critic model, effort and brief text for every run in a comparison; `compare` refuses on any mismatch. Never pass owner labels or earlier results.

## §Gate contract

Contract version: 2. A critic file may carry `"contract": 2`; the gate then also warns on score/finding coverage (below).

The session saves the critic's JSON as `.website/critic-<N>.json`, where N is `GATE.json.run` (the run just made, not a fresh count; `phases/gate.md` §1), and runs `gate.mjs --record-critic .website/critic-<N>.json`. The second variance run is `critic-<N>-b.json` and is never the argument. The critic never decides pass; the gate computes it.

```json
{
  "round": 1,
  "scores": {
    "hierarchy": 8, "typography": 9, "colour_roles": 8, "layout_rhythm": 8,
    "copy_specificity": 9, "proof_integrity": 10, "motion_restraint": 8, "mobile_native": 8
  },
  "signature": { "score": 4, "brief_ok": true, "evidence": ["item 1", "item 2", "item 3", "item 4", "item 5"] },
  "mn10": { "first_screen": "pass", "reach_flow": "pass", "native_patterns": "pass", "type_composition": "pass", "motion_gesture": "pass", "signature_moment": "pass" },
  "findings": [
    { "route": "/", "tree": "mobile", "section": "hero", "tell": "J05", "fix": "string" }
  ]
}
```

Field rules. Structural errors (missing keys, a `pass` key, a non-object) exit 2; range and enum errors exit 1:
- `round`: integer equal to N in the file name.
- `scores`: exactly the eight keys above, each an integer 1-10.
- `signature.score`: integer 1-5; `signature.brief_ok`: boolean; `signature.evidence`: array of exactly 5 strings.
- `mn10`: exactly the six judged MN §10 row ids above, each `"pass"` or `"fail"`. A missing id or any `"fail"` means the run does not pass.
- `contract`: optional integer 1-99.
- `findings`: array (may be empty only if every score is 10 and signature 5); each item has the five string fields; `tree` is `mobile`, `desktop` or `both`; `tell` is a rule id that exists in `scripts/slop-rules.json`, a `Jnn` or `Rnn` id, `MNn` (n = section number in `references/mobile-native.md`), `TF9.n` (TF §9 item n, 1-9), `REF` (benchmark gap), or a string starting `NEW:` (harvest candidate for P14).
- `findings[].category`: optional, a `scores` key or `signature`. Every score <8 needs a finding with that category; with `"contract": 2` the gate prints `gate: warning: <key> <score> has no finding with category <key>` (warn only, exit code unchanged).
- A `pass` key anywhere in the file is rejected: the critic does not decide.

**Pass** (computed by `gate.mjs` after the §Variance merge, written to GATE.json as `critic: {round, scores, signature, mn10, findings, variance, pass}`):
- `GATE.json.deterministic` is `pass`, and
- every `scores` value ≥8, and
- `signature.score` ≥4 with `signature.brief_ok` true (skipped under `trees: single`, which also drops the `signature_moment` row and the `critic-still.json` requirement; the critic still fills `signature` and `mn10.signature_moment` because the schema requires them, and the pass computation ignores both), and
- MN runtime ok (R03, R04, R05, R08, R10 clean, where under `timing: emulated` R05 and the R10 LCP and INP rows are warnings; motion-qa output missing or an `ENV` finding exits 2), and
- every `mn10` row `pass`. The runtime rows of MN §10 are scored by scripts: Response and Performance by R05, R08, R10; Parity and SEO by `check-indexability`; Accessibility by `a11y.mjs`, with `manual` keys blocking prod only.

A failed run goes to the fix ladder in `phases/gate.md` §5 (the P11 applier, then fresh Opus `xhigh`, then `advisor`, then stop), and the full P12 runs again with a fresh critic.
