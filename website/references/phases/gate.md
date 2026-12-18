# Gate (P12)

The gate decides whether the build passes. The session runs it and applies fixes; it never decides pass or fail itself. Floor sections: MN §9-§10, IX §8, TF §7, §9 and §10, MD §8.

## 1. Run counter and freeze

Each deterministic run (`gate.mjs` without `--record-critic`, `--url`, `--check-freeze`, `--sign-off` or `--tree-hash`) sets `GATE.json.run` to the previous file's `run` plus 1, or 1 with no previous file. The counter is the file-naming number and carries across jobs and re-entries (P13 exit 3, a prod diff sent back to P11, edit mode). The fix ladder (§5) counts differently. The run also hashes the tree into `GATE.json.treeHash`.

- **Hash scope:** `git ls-files -c` plus `git ls-files -o --exclude-standard`, sorted `path\0git-hash-object` pairs, sha256. Left out: `.website/` except `slop-allow.json`, `slop-baseline.json`, `indexability-exempt.json` and `critic-still.json`; `scripts/website/` except `slop-rules.json`; root-level `*.md` other than BRIEF.md, DESIGN.md, COPY.md and PROOF.md; `public/pagefind/`, `public/sitemap*.xml`, `next-env.d.ts`. Markdown in subdirectories (content posts) is hashed.
- **FREEZE.json** is written only by a passing `--record-critic`, from that hash. `--record-critic` recomputes it; if it differs from `treeHash` it exits 3 ("tree changed since gate run N; re-run the gate"). Untracked files inside the scope at freeze time exit 1 and are listed: commit or gitignore them first.
- FREEZE.json certifies the build that was handed off; it is committed with the release. It is not a production lock; later CMS edits and dependency bumps follow the mutation ledger in SKILL.md.

## 2. Deterministic run

`node scripts/website/gate.mjs [--changed a,b] [--gpu]` runs, in order. Unknown arguments exit 2. `scripts/website/gate.mjs` is for sites with the scripts installed; where the client declined that, run the temp copy, `node "$env:TEMP\website-tools\gate.mjs" --root <site> ...` (`edit.md`).
1. **Preflight:** Node 22.6 or newer, browsers present (else `setup.mjs`), and a warning when `HEYGEN_API_KEY` is set and BRIEF has no `spend: yes`.
2. **Build, types, lint, test:** `next build`, then `tsc --noEmit` (only when tsconfig.json exists) and ESLint with `--max-warnings 0` (warnings fail; only when an `eslint.config.*` or `.eslintrc*` exists) in parallel, and `npm test` with `CI=1` when package.json has a `test` script. A non-zero exit is a deterministic error.
3. **slop-scan** (`scripts/slop-scan.mjs`, rules in `scripts/slop-rules.json`), which loads `.website/slop-baseline.json` itself when it exists.
4. **Server:** `next start -p <free port>`; the process tree is killed afterwards and on SIGINT/SIGTERM.
5. **check-indexability** (`scripts/check-indexability.ts`) against IX §8, honouring `.website/indexability-exempt.json`.
6. **a11y** (`scripts/a11y.mjs`), in parallel with step 5. motion-qa runs alone after both, so its timings are not shared with another browser.
7. **motion-qa** (`scripts/motion-qa.mjs`) with `--capture`: screenshots, the reduced-motion and JS-off contexts, the overflow sweep (R02), the R08 script budget (first load by load + 500ms: 170KB mobile / 230KB desktop gz; lazy chunks after that warn past 40KB on mobile (MN §7) and 180KB on desktop (TF §9.7)), long animation frames during the signature (R05), and R10 web vitals on Fast 4G with 4x CPU (mobile LCP at most 2.0s, LCP element is the poster).
8. **Media check:** ffprobe on every video against MD §8.

It writes `.website/GATE.json` with `run`, `treeHash`, `deterministic`, `findings`, `capturedAt`, `timing`, `manual` and `metrics` (motion-qa's `lcp`, `cls`, `inp`, `loafMax` and `scriptGzKB` per route, tagged `engine` and `throttled`, for the throttled `chromium-390` and `chromium-1440` contexts and, when WebKit launches, the unthrottled `webkit-*` contexts; a value is null when no entry was recorded or the engine lacks that entry type, so WebKit's `cls` and `loafMax` are null, never 0; each run overwrites it, so copy GATE.json first to compare runs). The `METRIC mobile` and `METRIC desktop` lines take the worst over throttled rows only; WebKit rows print on their own `METRIC webkit` line and feed no rule or threshold. A pass requires `deterministic: pass`; this is enforced. Progress lines (`gate [12s] next-build ok`) go to stderr, so `--json` stdout stays clean; run the gate in the background and read them to see where it is.

**`--gpu`:** pass it on a native GPU machine; GATE.json records `timing: gpu` and R05/R10 hard-fail. Otherwise only the R05 long-animation-frame and R10 LCP/INP timing checks warn, and GATE.json records `timing: emulated`; R10 CLS and the poster-LCP check stay errors.

**WebKit:** `webkit-360`, `webkit-390` and `webkit-430` run R01-R04 and R06 like any context (errors fail the gate), plus a mouse click for the INP proxy (WebKit 27.2 records no event timing for a synthetic tap; `inp` is null unless a `first-input` entry shows the click registered). WebKit has no CDP, so its contexts are unthrottled and R05, R08 and R10 never run there; WebKit 27.2 also reports no `layout-shift` or `long-animation-frame` entries, so its `cls` and `loafMax` are null. If WebKit does not launch (a missing or unsupported build on that machine), its contexts are skipped, the gate warns instead of failing, and the skipped contexts are written into the `webkit-contexts` manual row's `msg` so they get checked by hand. Either way the row stays pending until signed (§6). `GATE.json.browserArch.webkit` is the WebKit version, or null when it did not launch.

**`--changed a,b`** (comma form; may repeat) narrows only slop-scan. **`--url <url> [--preview]`** runs the deterministic layer against a live URL and writes `.website/GATE-url.json`; it never touches GATE.json.

**URL mode and non-Next sites.** Without `--url`, `gate.mjs` needs `next` in the site's `node_modules` (it runs `next build` and `next start`) and exits 2 as ENV otherwise; a static export or `trees: css-switch` site is told to gate with `--url` too. For any other stack, run `gate.mjs --root <site> --url <local-or-preview-url> [--changed a,b]`. URL mode runs slop-scan on the local source (`--root`, optionally `--changed`), check-indexability, a11y, motion-qa and the media check, and records which local commit slop-scan and media judged. It skips the build, tsc, ESLint and `npm test` steps (run the site's own and compare them with `.website/baseline-checks.md` by hand), the tree hash, the run counter and the signature preconditions. `--record-critic`, `--sign-off` and `--check-freeze` read GATE.json and FREEZE.json, so they cannot use GATE-url.json: on such a site the critic still scores the render (§3) but its result goes in the handoff, manual keys that apply are reported rather than signed, and no FREEZE is written. Pre-existing failures live in `.website/baseline-checks.md` (edit.md); gate only on findings that are new against it.

## 3. Critic

One fresh Opus subagent at `high` reads the screenshots, GATE.json findings from motion-qa/a11y (id, route, tree) and metrics, and the `references/critique.md` §Render. Save its JSON as `.website/critic-<N>.json`, where N is `GATE.json.run`, and record it with `gate.mjs --record-critic <file>`. It exits 1 if N is not the current run, if the argument is a `-b` file, or if GATE.json is missing; a structurally invalid critic file exits 2. Schema and validation: critique.md §Gate contract.

Bench runs reuse this critic through `critique.md` §Bench and never feed the gate (`bench/README.md`).

**Award tier.** Also capture both homepages of the site named in BRIEF's `reference: <path or url>` (a local path is run locally) at 390 and 1440 as the craft benchmark; with no `reference:`, skip it and say so (§Render "Reference benchmark"). The critic compares craft, not content.

**Variance.** If any score is exactly 8 or the signature exactly 4 (the signature trigger is skipped under `trees: single`), the result is exit 1 ("threshold score: second critic run required") until `critic-<N>-b.json` exists; the gate merges both (§Variance).

## 4. Pass rule (computed by `gate.mjs`)

Pass needs all of:
- `GATE.json.deterministic` is `pass`;
- every category score 8 or more;
- the signature 4 or more with `brief_ok` true;
- MN runtime ok: R03, R04, R05, R08 and R10 clean (under `timing: emulated`, R05 and the R10 LCP and INP rows are warnings and do not block; §2);
- every `mn10` row `pass`.

Exit codes by precedence 2 > 3 > 1 > 0: 2 tooling broke (including motion-qa output missing or an `ENV` finding), 3 freeze or tree mismatch, 1 findings, 0 pass.

## 5. Fix ladder

Fixes happen between runs; any text a fixer changes goes through `human-writing` and COPY.md first. The ladder counts **failed critic attempts within the current job** (one build, or one edit job), not the absolute run N; N only names files. The P11 step-0 `--no-critic` run is not an attempt.
- Attempts 1-2 fail: the P11 applier fixes (security > a11y > indexability > signature > copy > break-ui > polish).
- Attempt 3 fails: a fresh Opus 5.5 subagent at `xhigh`, handed the raw GATE.json and critic files, not a summary.
- Attempt 4 fails: the `advisor` skill at `xhigh`.
- Attempt 5 fails: stop and report what blocks. Do not ship. `gate.mjs` does not cap N.

## 6. Manual keys and sign-off

The full key list lives in `scripts/manual-keys.json` (VoiceOver, TalkBack, real phone, keyboard-open forms, WebKit contexts, `signature-prod-diff` and more). Under `trees: single`, close the tree and signature keys that no longer apply (`tree-override`, `signature-js`) with `--na`; on a non-Next site `next-analyze` does not apply either, and without a GATE.json they are reported as not applicable instead (§2, URL mode). Each stays `pending` until `gate.mjs --sign-off <key> --by <name>` signs it; a key that does not apply (no RTL, no WebGL) is closed with `--sign-off <key> --na "<reason>"`. An unknown key exits 2. A deterministic run keeps `signed` entries only when the new `treeHash` equals the old one, otherwise they reset to pending; `n/a` entries survive tree changes. `--check-freeze` exits 1 while any key except `signature-prod-diff` is pending. Pending keys block production, not preview.

## 7. Light tier

Same gate, same critic, same thresholds. The light tier only shortens planning; it never weakens the gate.

Then P13 (`ship.md`).
