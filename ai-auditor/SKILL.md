---
name: ai-auditor
description: "Produce Iyara's client-ready AI Visibility Audit PDF for a website, locally, from the ai-visibility-auditor engine. Use when Adarsh gives a client URL and wants the audit PDF (\"audit <url>\", \"run the AI auditor on\", \"AI visibility audit for\"). Crawls, scores, enriches the prose on the Pro quota via local `claude -p` (never a paid API), renders the reference-matched PDF, then reviews and delivers it to Downloads. Not for general SEO work or the seo-geo two-PDF report."
argument-hint: "<client url>"
metadata:
  version: 1.0.0
  author: adarsh
  category: iyara
  updated: 2026-10-22
---

# AI Auditor

**Engine:** `C:\Users\JobSearch\ai-visibility-auditor`, branch `main`.
**Reference look:** `C:\Users\JobSearch\Downloads\Wingspan-Labs-AI-Visibility-Audit-Oct-2026.pdf`.

The engine enforces layout and content in code:
- no overflow, and no page under 20% full;
- no em or en dashes;
- no page speed or Core Web Vitals;
- no placeholder text.

So you never need the old manual cleanup prompt. Your job is the human-judgement pass the engine can't do.

**Iyara context:** the report's copy rules live in the engine, so don't load `iyara-labs` or `iyara-voice` for the PDF. Load them only if Adarsh also wants an outreach email to go with it.

**Shell:** PowerShell resets cwd, so prefix every command with `cd C:\Users\JobSearch\ai-visibility-auditor;` (Bash: `cd /c/Users/JobSearch/ai-visibility-auditor && ...`).

## 1. Run

```powershell
cd C:\Users\JobSearch\ai-visibility-auditor; npm run audit -- <url> --output .audits/<slug> --enrich
```

- Run it in the background. It takes 5-15 minutes: crawl up to 60 pages, render 30, then enrich.
- **Website vs PDF:** both use the same scoring model, but they are not guaranteed identical. The site is a quick check that renders 6 pages (`BRIEF_RENDER_PAGES`); the PDF renders and scores 30 (keep the default `--render-pages 30`). The site's four numbers are the overall score plus three fixed dimensions (Discovery and crawler access, Answer and citation readiness, Evidence, authority and trust), the same on every run. Render-based checks can differ slightly when issues sit beyond the first 6 rendered pages, and the PDF's "Declared limitations" says so. Don't tell a client the two are identical. A larger gap than that means the engine commits differ: run the engine at the commit the audit endpoint deploys (`main`).
- `--enrich` spawns the local `claude -p` with `ANTHROPIC_API_KEY` stripped, so it bills the Pro quota and never the API. This is pre-approved, so don't ask again.
- **Outputs in `.audits/<slug>/`:**
  - `<slug>-ai-visibility-audit.pdf`
  - `-audit-evidence.json`
  - `-report-model.json`
  - `-enrichment.json`
  - `-audit-report.html`
- If the branch is not checked out or `npm run check` is red, stop and say so. Never deliver from a broken engine.
- If the content gate fails, the run throws before writing any file, so there is nothing to `--rerender`. Fix the engine and run again.

## 2. Check the enrichment

Read `<slug>-enrichment.json` and look at:
- **`applied`:** print each path's new text from the report model. The model can overstate. On Wingspan it wrote "Contact options are limited to a form" when the site also linked social profiles.
- **`flags`:** possible false positives the model noticed. Verify each one on the live site.
- **`rejected`:** the content gate blocked these edits. If `path` is `""`, enrichment failed twice and the deterministic copy shipped. That is fine, but mention it.

## 3. Review every page

```powershell
cd C:\Users\JobSearch\ai-visibility-auditor; pdftoppm -r 60 -png .audits/<slug>/<slug>-ai-visibility-audit.pdf "<scratchpad>/<slug>/p"
```

1. Tile the pages 4 to a sheet with PIL and read each sheet.
2. Check:
   - every page is balanced (none nearly blank, none clipped);
   - the cover descriptor is a short, correct phrase;
   - headline counts agree with their "X of Y" line;
   - spelling is British;
   - nothing contradicts the site.
3. At 60 dpi, digits blur ("2026" can look like "2024"). Confirm any doubtful text with `pdftotext -f N -l N`.

## 4. Spot-check headline fails on the live site

Fetch the live pages for every FAIL on the executive summary page. Typical ones:
- no JSON-LD;
- no email, phone or address;
- no author or dates on editorial pages;
- no editorial policy.

A finding the site disproves is a false positive. Fix it in step 5, never ship it.

## 5. Fix copy without re-crawling

1. Edit the strings in `<slug>-report-model.json` (prose keys only, never scores or statuses).
2. Rebuild the PDF:
   ```powershell
   cd C:\Users\JobSearch\ai-visibility-auditor; npm run audit -- --rerender .audits/<slug>/<slug>-audit-evidence.json
   ```
3. Re-rasterise the pages you changed.

`--rerender` only changes prose. A wrong status, score or page kind (for example a service page counted as editorial) needs an engine fix and a full re-run of step 1.

Decide whether the fix belongs in the engine:
- **Wrong for any client** (wording, spelling, a check's logic): fix the engine in `src/report/model.ts` or `src/analyze/findings.ts`, add a test, and run `npm run check`. Make an atomic commit on a feature branch off `main`: imperative subject, a body that explains why, no AI attribution. Then re-run step 1.
- **Wrong only for this site:** the model edit alone is enough.
- **Any engine fix:** also log it in `agent_docs/mistakes.md`.

## 6. Deliver

- Copy the PDF to `C:\Users\JobSearch\Downloads\<Client-Name>-AI-Visibility-Audit-<DD-Mon-YYYY>.pdf`.
- Never reuse the reference's filename.
- Reply with:
  - the path and the score;
  - what you changed by hand and why;
  - the flags Adarsh must confirm, each as a yes/no question;
  - what wasn't verified.

## Related skills

- `seo-geo` — WHEN: the client wants SEO or GEO work done, or the separate two-PDF SEO report (its report mode). This skill produces only the AI Visibility Audit.
- `seo-geo` audit-fix mode — WHEN: Adarsh explicitly asks to use this audit's results to fix the site and push the score to 100. Hand it the `-audit-evidence.json`. Never chain into it unasked.
- `iyara-voice` — WHEN: writing the email that goes out with the PDF.

## Hard rules

- **Never a paid API.** Enrichment runs only through the local CLI. Never put the Claude OAuth token on Vercel or any server.
- **Never claim live AI visibility.** The engine measures readiness from the site. Observed visibility needs live answer captures, and the report says so.
- **No page speed or Core Web Vitals, no em or en dashes, no invented clients or metrics.** Use British English.
- **Git:** never commit to main and never use `--no-verify`. Adarsh is the sole author.
