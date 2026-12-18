# Website bench

Measures whether the Opus critic's verdicts agree with the owner's taste, and whether a skill change moves
generated-site quality beyond noise. Images and run output live outside the repo; labels, records and the
calibration result are small text files inside it (see Privacy).

## Where things live

- `BENCH_DIR` = env `WEBSITE_BENCH_DIR`, else `%LOCALAPPDATA%\website-bench`. Exit 2 if it resolves inside
  `~/.claude` or inside the repo checkout that holds this script.
- In `BENCH_DIR` (never committed): `runs/<run>/<id>/{desktop.html,mobile.html,DESIGN.md}` generated pages with
  their tiles `{desktop,mobile}-<n>.png`; `runs/<run>/{skill.json,jobs.json,<id>.critic.json,...}`;
  `corpus/<id>/{desktop,mobile}-<n>.png` corpus tiles; `calib/<name>/` calibration jobs and critic output.
- In this folder (text, committed): `briefs.json` (12 stand-in briefs, b10-b12 hold-out), `corpus.json`
  (schema only until the corpus step; tile shas per page), `label.html`, and, created later, `records.jsonl`,
  `labels.json`, `CALIBRATION.json`. `--records` and `--labels` override the last two paths.

## CLI

`node bench.mjs <cmd> [flags]`. Exit 0 ok; 1 a data or verdict problem found while running (a failed capture page, invalid or missing critic output, a key mismatch, a duplicate run name, an existing split); 2 usage, environment or a precondition that must be fixed first (bad flag, bare `--out`, a `--corpus` that is not a file, missing inputs, bad labels, images that do not match the corpus, a pair across splits, hold-out rounds exhausted, `label` on stale tiles). Per command:

| cmd | exit 1 | exit 2 |
|---|---|---|
| `capture` | a page failed to capture | bad or missing flags, missing `--corpus` file, locked (labelled) page, `--url` misuse |
| `split` | no pages, split already exists, pair-linked pages cannot reach exactly round(n/3) | no `--seed`, missing `--corpus` file |
| `label` | none | no pages, tiles missing or changed, missing `--corpus` file |
| `jobs` | none | bad flags, missing `--corpus` file, a pair across splits, an unknown brief id or a `--briefs` selecting no brief |
| `score` | invalid or missing critic file, run name already recorded | missing flag, no `skill.json`, `--briefs` matching no brief |
| `compare` | key mismatch | fewer than two records |
| `calib-score` | missing or invalid critic or pair output | bad flags, bare `--out`, `--corpus` without `--out`, partial pair coverage on a hold-out run, no or invalid labels, unlabelled pages, repeats or pairs, images changed, no pages, no pages in the split, no split, a pair across splits, hold-out already used 2 rounds |

| cmd | flags | purpose |
|---|---|---|
| `capture` | `--run R [--briefs b01-b06]` or `--corpus [F] [--only ID [--url U]] [--labels F]` | 1-4 full-screen tiles per view (4 when the page is 4 or more screens tall): desktop 1440x900 at DPR 1, mobile 390x844 at DPR 2. Every tile is a full-size clip, spread evenly down the page (top, ..., bottom), so tiles may overlap or leave gaps; a page shorter than one screen gets one viewport shot. `--url` needs `--only` and a page without a local source (else exit 2). A labelled page, repeat or pair member is never re-captured. Arguments are validated before the browser starts. `--corpus F` names a corpus file (default `corpus.json`; exit 2 if it is not a file). `corpus.json` is rewritten after each page that succeeds, so an interrupted capture loses nothing. A page that fails keeps its old sha and capture exits 1 |
| `split` | `--seed N [--corpus F]` | seeded split of corpus pages, stratified by source, exactly round(n/3) hold-out; the two pages of a pair always share a split; refuses to redraw. Add every pair to `corpus.json` before `split`; the split is never redrawn, so a pair added later whose pages landed in different splits is refused. |
| `label` | `[--corpus F] [--labels F] [--port N] [--no-open]` | local labelling UI on 127.0.0.1 (Host and Origin checked, atomic writes). Refuses to start (exit 2, lists page ids) when a page's tiles are missing or no longer match the sha in `corpus.json` |
| `jobs` | `--run R [--briefs b01-b06]` or `--calib C [--split dev\|holdout\|all] [--corpus F]` | writes `jobs.json` (exit 2 if a pair's two pages are in different splits; a page with a missing tile is skipped with a warning; pair jobs carry `first`, `second`, `firstWhat`, `secondWhat`) and, for a run, `skill.json` (skill hash, claude sha, dirty) |
| `score` | `--run R --critic M --effort E --generator G [--briefs ...] [--records F]` | validates critic JSON, appends one record; refuses a run name already recorded |
| `compare` | `[--prev R] [--cur R] [--records F]` | refuses on key mismatch; reports each delta against the noise floor; when the current record is not calibrated only the slop-free rate gets a better/worse call, other metrics are marked "uncalibrated, not evidence" |
| `calib-score` | `--calib C --critic M --effort E [--split dev\|holdout\|all] [--labels F] [--corpus F] [--out DIR]` | critic vs owner labels. The status gates on hold-out pages and hold-out pairs, whatever `--split` scores (the flip rate alone uses every scored pair, dev included); owner self-consistency uses all repeats. A hold-out run is refused (exit 2) once two hold-out rounds are recorded; the count lives in `BENCH_DIR/holdout-touches.json` (keyed by a hash of the hold-out page ids and tile shas: the budget is per hold-out content, not per corpus version, so a version bump with identical hold-out pages keeps the count and a changed hold-out tile is a new hold-out; an unreadable ledger, one with a non-integer or negative value, or one with a key that is not a 64-hex content hash (an older version-keyed ledger), is an error that also blocks `--split dev` runs; so is an output file that is not a JSON object, or that has `holdoutTouches` without it being a non-negative integer next to a 64-hex `holdoutKey`. When an older file holds a round count, the error names the ledger entry to set (`"<holdoutKey>": N`, keeping other 64-hex entries); N never drops below a count already recorded, including a legacy output file's (older version keys are summed; capped at 2, the refusal point), and a legacy output file whose count the ledger already covers is just moved aside. If the hold-out changed since those rounds, drop only the non-64-hex ledger entries and move a legacy output file aside. Deleting either file resets the budget, which is right only if the hold-out changed) as well as in the output file as `holdoutKey` + `holdoutTouches`; an output file counts only when its `holdoutKey` matches, so a changed `--out` does not reset it. `--corpus F` requires `--out DIR` (exit 2) so fixtures never overwrite `bench/CALIBRATION.json`. Output names `holdoutPairwise` (hold-out pairs only) and `flipRateAll` (`{n, nDev, nHoldout, rate}`, all pairs). Pair files outside `--split` count only when valid; if fewer pairs are counted than the corpus has, a hold-out run exits 2 before writing anything and spends no round (score all pairs into the same `--calib` dir first); a `--split dev` run only prints a `WARNING` (also in `warnings`). `--split dev` does not touch the hold-out: it writes `BENCH_DIR/calibration-dev.json`, leaves `CALIBRATION.json` alone and costs no round. Otherwise writes `CALIBRATION.json` (or `--out DIR`) |

`--briefs` takes `b01-b06` or a comma list (a subset has less power).

## Generate protocol

One fresh Sonnet 5.5 at `medium` subagent per brief. Each runs the website skill at light tier, P0-P6, hero plus
the named section, with every confirmation auto-confirmed using the brief text as the answer. No Next scaffold.
Bench mode skips the P10 still critic, so a run stays at about 24 calls (12 generators, 12 critics) and never
adds a critic to the generation. Output to `BENCH_DIR/runs/<run>/<id>/`. Then:

1. `capture --run R`
2. `jobs --run R` and spawn one critic per job (brief: `references/critique.md` section Bench)
3. critics write `<run>/<id>.critic.json`
4. `score --run R ...`
5. `compare`

The noise floor needs two scored runs of the same skill under different run names. With no such pair, or a
floor of 0, `compare` reports "floor unmeasured" and every delta is "no call": neither better nor worse.
When the current record is uncalibrated, only slop-free gets a call; other rows print as "uncalibrated, not evidence".

## Threshold and below-threshold action

Calibrated only if, on hold-out: exact agreement beats the majority-class rate, is >= 0.5, and is >=
min(0.70, owner self-consistency) (self-consistency counts only with >= 6 repeats); zero excellent<->weak inversions; at least 5 consistent hold-out pairs (`minHoldoutPairs`, counting pairs whose two orders did not flip; fewer is "uncalibrated: only N consistent hold-out pairs (of M); need >=5"); hold-out pairwise agreement >= 0.80; flip rate over all pairs (dev + hold-out, `flipRateAll`) <= 0.25.
"Calibrated" means not shown bad. Below threshold: do not use bench deltas as evidence. Revise using dev
disagreements only, in this order: tune the `verdict()` cutoffs (min vs mean) first, then the section Bench anchors
in `references/critique.md`. A change to section Render (the production P12 critic) needs the operator's explicit OK.
Max 2 rounds, then hold-out once per round (`calib-score` refuses a third hold-out run); if still below, report the bench as advisory only.

## Revised cost

| run | calls |
|---|---|
| one bench run | 24 (12 with `--briefs b01-b06`); only the 12 critics are Opus |
| baseline x2 | 48 |
| calibration | 60 |
| revision round | <= 50, max 2 rounds |

## Owner labelling hand-off

Run `node bench.mjs label` and label in the browser: 1 weak, 2 acceptable, 3 excellent, Enter to confirm; pairs
use left/right arrows, down for tie. Progress autosaves and resumes. Then `calib-score`.

## Known disagreement sources

- Desktop-first real craft vs `mobile_native`: real sites that are strong on desktop but not phone-native score low
  on `mobile_native`, so the critic may call them weak while the owner calls them good. Expect this on real-craft pages.
- Stills cannot show `reach_flow` and `motion_gesture`; the critic fills them `pass`.

## Privacy

Screenshots, generated pages and critic output stay in `BENCH_DIR`, which the script refuses to place inside the
repo; `.gitignore` also covers `bench/**/*.png|jpg|webp` and `bench/runs/` as a backstop. Labels (including your
reasons), `records.jsonl` and `CALIBRATION.json` are text inside the repo and are mirrored to Codex by the Stop
hook; the repo is private, so URLs and reasons in git are fine.
