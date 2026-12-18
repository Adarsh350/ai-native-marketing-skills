---
name: resume-tweaking
description: Rewrites, tightens, and ATS-checks resume bullets, sections, and full resumes. Use this whenever the user is working on their resume or CV in any way — rewriting a bullet, tailoring to a job description, checking ATS-friendliness, deciding what to cut, formatting for a specific market, or asking "does this sound too AI-generated." Trigger even without the word "resume": phrases like "make this bullet stronger," "tailor this for [company]," "will this pass the ATS," "does this read as AI-written," "what should I cut from my CV," or pasting a job description alongside work history all mean resume work. Covers both US (especially NYC) and UAE (especially Dubai) market conventions specifically. Also use for LinkedIn "About"/experience sections when the user is reusing resume bullets there.
---

# Resume tweaking

Resume bullets get judged in about 6-10 seconds by a human and parsed by an ATS before that. The job here is to make every bullet survive both passes without inventing anything. Two failure modes dominate in 2026: bullets with no proof (vague, unquantified — the old failure mode) and bullets that read as AI-written (the new one, now an instant-reject signal at many firms). Aim between them: concrete, specific, provably true, and in the candidate's own voice.

## 1. Get the inputs before rewriting

Don't rewrite blind. Ask (briefly, batched) for whatever's missing:
- **The raw material**: current bullet(s) or resume, and the real facts behind them — what actually happened, roughly what changed, who was affected, what tools were used. If the user doesn't have a number, do not invent one — see `references/quantification.md` for how to quantify honestly without fabricating.
- **Target market**: NY/US, Dubai/UAE, or both. This changes header fields, formatting conservatism, and how hard to push quantification. See `references/ny-us-market.md` and `references/dubai-uae-market.md`.
- **Target role/JD**: if there's a specific job posting, use it to pick which keywords to mirror — see `references/ats-formatting.md` for how much to match (70-80%, not 100%).

Adarsh-specific defaults (don't re-ask): UAE Golden Visa holder based in Abu Dhabi, Purdue MS Marketing Analytics (STEM), applying to both NY and Dubai markets. Reflect the Golden Visa status plainly on UAE-targeted resumes ("UAE Golden Visa holder" — not "sponsorship required" or "visa needed").

## 2. Rewrite bullets with XYZ

Default formula: **Accomplished [X], measured by [Y], by doing [Z].**
- **X** (start of the bullet): the outcome, led with a strong past-tense verb. Not "Responsible for managing a team" — start with what changed.
- **Y** (middle): the proof — a %, $, time, volume, or scope figure. This is the single highest-leverage thing to add: most resumes still skip it entirely, so a real number here is an immediate differentiator.
- **Z** (end): the specific method/tool/decision that caused it. This is what makes the bullet sound like a person who knows how to produce outcomes, not just someone who had good luck.

Target 18-25 words, one line if possible, two max. Full detail and examples in `references/bullet-formulas.md`, including when to fall back to CAR (Challenge-Action-Result) instead — highly qualitative roles, or early-career bullets with no measurable outcome yet. Don't force XYZ where it produces a fabricated metric; an honest CAR bullet beats a fake XYZ one every time.

## 3. Strip AI tells

Before handing anything back, scan for the patterns that get resumes auto-rejected in 2026 regardless of content quality:
- Banned words/phrases and why, plus the buzzword list (leverage, synergize, results-driven, etc.) — full list in `references/bullet-formulas.md`.
- Uniform tone/rhythm across every bullet — vary sentence structure and verb choice the way a real person naturally would across different jobs.
- Bullets that don't back up the skills section. If the resume lists "SQL" or "GA4" in skills, at least one bullet should show it being used — some ATS (Workday's AI layer specifically) cross-references the two and flags the mismatch.
- Content that would read identically for any employer. Each bullet should carry something specific to that company, team, or product — genericness is itself a tell.

## 4. Check ATS formatting

If the user is asking about (or you're touching) the full document, not just bullet text, walk through `references/ats-formatting.md`: single-column layout, standard section headings, no tables/icons/text boxes, PDF export, and section order — updated for 2026: **Summary → Skills → Experience → Additional Experience → Education** (Skills now goes before Experience by default, not after; see the reference for the exception and for whether a Summary is worth including at all).

## 5. Apply market-specific rules

- **Dubai/UAE-targeted**: pull in `references/dubai-uae-market.md` — header block (nationality, visa status, location, notice period, +971-format phone if applicable), conservative visual style, 1-2 page length.
- **NY/US-targeted**: pull in `references/ny-us-market.md` — tighter tailoring per JD, harder enforcement of quantification (especially finance/tech/consulting), skills-first only when it fits the role.
- If both: keep one master set of XYZ bullets (the content standard is now converged across both markets) and vary only the header metadata and formatting conservatism between versions.

## 6. Marketing/analytics keyword bank

Adarsh's background is Marketing Analytics — when tailoring for marketing, growth, or analytics roles, check `references/marketing-analytics-keywords.md` for current tool/metric terminology (e.g., "Google Analytics 4 (GA4)" not "Google Analytics" — Universal Analytics was sunset in 2023 and the old term now reads as outdated).

## Don't

- Don't invent a metric because the bullet "needs" one. A scope-based bullet ("owned onboarding for a 40-person team") beats a fabricated percentage every time, and fabrication is exactly what 2026 hiring managers are now screening for.
- Don't apply UAE header fields (nationality, visa) to a US-targeted version, or vice versa — these read as out of place in the other market.
- Don't over-stuff keywords to hit 100% JD match — it reads as keyword-stuffed to both ATS and human reviewers; 70-80% is the target.
