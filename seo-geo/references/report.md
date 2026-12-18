# Report mode: two-PDF SEO audit package

Produces a professional two-PDF audit for any website: (1) an audit report scoring 6 dimensions with findings and evidence, (2) an improvement projection with Iyara Labs service breakdown, roadmap and score timeline. Invoke when the user pastes a URL and asks for an SEO report, audit or analysis for a prospect.

**Client work: uses Iyara Labs BRANDING only, zero Iyara content, verticals or copy context.** The P0 Iyara-vs-client gate in SKILL.md still applies; report mode is for Iyara-branded deliverables only.

Outputs go to `$env:SEO_GEO_OUT_DIR` if set, otherwise `~/Downloads`:

- `<slug>_SEO_Audit_IyaraLabs.pdf`: current-state audit
- `<slug>_SEO_Projection_IyaraLabs.pdf`: Iyara Labs improvement plan

Each PDF must be larger than 30,000 bytes.

## Steps

### Step 0: Pre-flight

Run selfcheck before every report build:

```powershell
python "$env:USERPROFILE\.claude\skills\seo-geo\scripts\report\selfcheck.py"
```

All checks must PASS before proceeding. If any FAIL, fix before continuing.

### Step 1: Intake

Collect from the user (ask if not provided):

| Field | Default |
|---|---|
| Website URL | required |
| Recipient name / company | optional (personalises the cover) |
| Market / location focus | infer from domain if UAE or obvious |
| Which PDFs to generate | both (audit + projection) |
| Is local SEO relevant? | yes (unless clearly online-only) |

### Step 2: Identify site slug

Derive a clean slug from the domain for filenames: TitleCase, no spaces, no dots.

- `postmygift.com` becomes `PostMyGift`
- `acmecorp.ae` becomes `AcmeCorp`

### Step 3: Research

**Run the deterministic crawler first.** It produces the technical and on-page evidence far more reliably than browsing, and its output is the audit trail behind every score:

```powershell
python "$env:USERPROFILE\.claude\skills\seo-geo\scripts\seo_audit.py" https://<domain> --max-pages 150 --out "$env:TEMP\claude\audit-<slug>"
```

Read `summary.md`, then score from `findings.json` (see "findings.json and the rubric" below).

Then follow every step in `references/report/research-checklist.md`.

Use Playwright MCP (`mcp__playwright__*`) only for what the crawler cannot do:

- PageSpeed Insights: **read the field-data (CrUX) section**, not the lab score
- AI citation prompt tests, **at least 5 runs per prompt per engine, reported as "N of 5" with ranges** (single-run decoding noise is about 45% of variance and 15% of binary cite/no-cite decisions flip, arXiv:2609.15164; see R6 in the checklist)
- Fetching the site under each AI crawler's user-agent to check for WAF blocks

After research, score every dimension using `references/report/rubric.md`.

**Do not guess scores.** Every score must trace to a named finding. Anything you could not check is recorded as "not assessable" in the report, never as a zero and never as a guess.

Every SEO claim that reaches a PDF is checked against `references/evidence.md`. Where that file and this reference disagree, it wins.

### Step 4: Fill config

Copy `config_template.py` to the scratchpad directory:

```powershell
$cfg = "$env:TEMP\claude\config_<slug>.py"
Copy-Item "$env:USERPROFILE\.claude\skills\seo-geo\scripts\report\config_template.py" $cfg
```

Fill every field. Rules:

- `SITE["slug"]` = TitleCase slug from Step 2
- `DIMENSIONS`: every `narrative` must be grounded text (no invented statistics)
- `findings`: every tuple must reflect something checked in Step 3
- `callout`: use to explain a technical concept the recipient might not know
- `COMPETITORS`: from R7 research; minimum 3 rows
- `PROJECTED_SCORES`: no dimension above 90; use R11 guidance
- Projection `SERVICES`: describe only services Iyara Labs actually offers

**Fabrication gate:** never invent specific metrics (traffic numbers, DA scores, backlink counts) without a cited source. Use qualifiers ("approximately", "estimated") if the source is indirect.

### Step 5: Build PDFs

```powershell
$cfg = "$env:TEMP\claude\config_<slug>.py"
python "$env:USERPROFILE\.claude\skills\seo-geo\scripts\report\build_audit.py" $cfg
python "$env:USERPROFILE\.claude\skills\seo-geo\scripts\report\build_projection.py" $cfg
```

The cover and footer credit line is omitted unless you pass `--prepared-by "<name>"` (the operator's agency name; for Iyara work that is `Iyara Labs`) to both scripts.

Expected output lines:

```
Audit PDF -> <out dir>\<slug>_SEO_Audit_IyaraLabs.pdf  (XX,XXX bytes)
Projection PDF -> <out dir>\<slug>_SEO_Projection_IyaraLabs.pdf  (XX,XXX bytes)
```

If a file is under 30,000 bytes, something is wrong. Check for Python exceptions.

### Step 6: Visual QA (mandatory)

Open both PDFs and verify:

- [ ] Cover: Iyara Labs honeycomb logo visible (NOT a ring/circle symbol)
- [ ] Cover: domain name, overall score and date correct
- [ ] Inner pages: logo visible in top-right header (small, ink version)
- [ ] Score bars: no text overlapping the gain badge
- [ ] All table cells: text wraps within column boundaries (no overflow)
- [ ] Footer shows page numbers

**If any check fails**: fix the config or builder before delivering. Do NOT send a PDF with rendering errors.

### Step 7: Deliver

Report back to Adarsh with:

1. File paths of both PDFs
2. Overall score and a one-sentence headline finding
3. Top 3 priority actions
4. Any data gaps encountered during research (flagged honestly)

Do NOT send the PDFs yourself. Adarsh sends them.

## Never in a client PDF

Each of these is retired, folklore, or a vendor metric dressed as a Google signal:

| Do not write | Why |
|---|---|
| FID as a Core Web Vital | Replaced by INP 2024-03-12, retired entirely 2024-09-09 |
| "Add FAQ / HowTo schema for AI visibility" | Both rich results retired; Google states **no special schema.org structured data** is needed for AI features |
| "Your Domain Authority is X" as a finding | Moz/Ahrefs/Semrush estimates. Google has no domain authority metric |
| A word-count target | Google states no word count affects ranking |
| "You have N toxic backlinks, we'll disavow them" | Vendor invention; Google nullifies spam links. Disavow only with manipulative links the client built **and** a manual action |
| "Blocking Google-Extended is hurting your AI visibility" | It governs training and grounding of commercial gen-AI products. It does **not** gate AI Overviews or AI Mode |
| "You are not cited by ChatGPT" | Single-run tests are not evidence of absence. Report run counts ("N of 5") and dates |
| Any "AI visibility score" you did not measure | If it was not measured, it does not exist |
| A traffic or ranking guarantee in the projection | Project the work delivered, not the results |

## Hard rules B1-B7

Technical constraints for the PDF builders. Never regress.

| # | Rule |
|---|---|
| B1 | Logo drawn in the `cover_audit`/`cover_projection` canvas callback, NEVER as a story `Image()` flowable |
| B2 | PIL `.size` verified via `assert_logos()` before every build |
| B3 | Always use `*_1920px.png` logo files; 960px = old ring artwork |
| B4 | ALL Table cells are `Paragraph()` objects; plain strings skip word-wrap |
| B5 | ScoreBar uses explicit `label_w / bar_w / badge_w` zone constants, no spatial guessing |
| B6 | Cover logo: w=240 h=47; header logo: w=80 h=16 (1920x380 is a 5.05:1 ratio) |
| B7 | Fix every `Table(...)` call in a file in one pass; grep for `Table(` before submitting |

## findings.json and the rubric

`seo_audit.py` writes `findings.json` with stable finding IDs (for example `TECH.HTTPS.CERT`, `TECH.HTML.OVER_FETCH_LIMIT`), each with a severity. The rubric in `references/report/rubric.md` scores 6 dimensions by named checks.

There is **no 1:1 map from finding ID to rubric check** (resolved 2026-10-16). Severity informs scoring: read the findings under each dimension, judge which rubric check each one evidences, and cite the finding in the config `findings` tuple. A finding with no rubric home still goes in the narrative if it matters; a rubric check with no finding is "not assessable" or checked by hand.

Unknown or newly added finding IDs are safe: `build_audit.py` and `build_projection.py` never read `findings.json` or any ID. They render only the `findings` tuples you write into the config (`status, label, description, *extras`), so a new ID cannot break a build. The builders need only the six exact dimension keys.

## Known risk: GEO label

The PDF headings render the fixed dimension key `GEO — AI Visibility` (config key and `DIMENSION_ORDER` in the scripts). That key is **never renamed**: `config_template.py` and the builders key on the exact string, and renaming it breaks every saved config. The four display literals in the builders read "SEO & AI Visibility". Keep "GEO" out of all prose to prospects (emails, covering notes, narrative text you write); use "AI visibility" or "AI search" instead. The key still renders in the heading, so check it with the recipient in mind before sending.

## File map

```
seo-geo/
├── SKILL.md                              <- modes, routing, P0-P12
├── assets/                               <- Iyara Labs logos (*_1920px.png, gold + ink)
├── references/
│   ├── evidence.md                       <- evidence register (wins on any conflict)
│   ├── report.md                         <- this file
│   └── report/
│       ├── rubric.md                     <- scoring rubric for 6 dimensions
│       └── research-checklist.md         <- R1-R11 research steps
└── scripts/
    ├── seo_audit.py                      <- deterministic crawler (Step 3)
    └── report/
        ├── report_common.py              <- brand constants + all Flowables + page templates
        ├── build_audit.py                <- generates the audit PDF
        ├── build_projection.py           <- generates the projection PDF
        ├── config_template.py            <- blank config to copy per run
        └── selfcheck.py                  <- pre-flight logo + import check
```

## Handoff

- `/outreach`: cold email chain; completed audit PDFs feed outreach as attachments.
- `/deck`: slide deck chain, if the client needs a presentation version instead of PDF.
- `iyara-voice` for covering-email wording, `iyara-labs` for service facts; neither in the report content itself.
- `human-writing`: for any prose in the report or the covering note.
