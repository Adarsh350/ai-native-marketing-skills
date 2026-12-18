# Proofread pass, readability score, two-layer explainer

Additions from the 2026-10-31 currency run. Techniques taken from community skills in sickn33/agentic-awesome-skills (professional-proofreader, tech-writing-proofread, email-issue-fixer, readability-score-calculator, bluebook-writing), checked 2026-10-31. Tell removal stays in `SKILL.md`; this file is the correctness pass and two structure aids.

## 1. Proofread pass (correctness only, voice untouched)

Run after the tell scan when the user asks to proofread, fix grammar or check before sending. One pass, no second polish round.

- Fix: typos and doubled words, subject-verb agreement, tense drift inside a procedure, missing or wrong articles (a/an by sound: "an hour", "a one-time offer"), your/you're, its/it's, affect/effect, capitalization, doubled spaces, missing or doubled punctuation, one serial-comma convention, hyphenated compound adjectives.
- Keep the author's spelling variant (US or UK). Do not formalize, expand or restructure.
- Leave alone, because they are voice: fragments, contractions, one-line paragraphs, lowercase greetings, slang, repetition used for emphasis. If unsure whether it is a mistake or a choice, leave it and mention it.
- Never change names, numbers, dates, quotes or anything the text promises. A suspected factual error is flagged `[verify]`, never silently fixed.
- Output: the corrected text in its original layout, then a change list as Original, Suggestion, Reason (short quote or line number). For a file, save as `UPDATED_<name>` and confirm the filename. End with counts by category (typos, grammar, terminology, style).
- Technical docs and READMEs add: read for document type first (tutorials tolerate conversational voice, API references must be precise); build a terminology list and standardize one name per concept ("sign in" vs "log in") on the most frequent form; code, commands, file names and paths in backticks; proper nouns in official casing; headings and list items parallel; procedure steps imperative and numbered; acronyms expanded on first use.
- Links, only when asked: strip only unambiguous tracking keys (`utm_*`, `mc_cid`, `mc_eid`, `fbclid`, `gclid`, `igshid`, `_hsenc`, `_hsmi`). Keep every other parameter; `ref`/`ref_src` are ambiguous, ask first. Never delete a link for appearing twice. Flag shortened links and anything token-like, and never echo a credential value (use `[REDACTED]`).

## 2. Readability score (English only)

- Flesch Reading Ease = 206.835 - 1.015 x (words / sentences) - 84.6 x (syllables / words)
- Flesch-Kincaid grade = 0.39 x (words / sentences) + 11.8 x (syllables / words) - 15.59
- Check counts are nonnegative and denominators nonzero before computing. Scores above 100 or a negative grade can be valid; do not clamp them silently.
- Say how you tokenized and that syllables are estimated. Do not apply the formulas to non-English text.
- Treat the number as a sanity check on sentence and word length, not a goal. Existing targets (for example Flesch above 55, grade 6-8) live in the platform checklists.

## 3. Two-layer explainer skeleton (non-technical readers)

For "why is it built this way" pieces aimed at people who do not code:

1. Lock one everyday analogy and a term-to-analogy table first; never switch wording mid-piece.
2. Layer one: the design point as a scene from that analogy, zero technical terms. If a term slips in, rewrite the sentence rather than adding a glossary line.
3. Layer two: the same point with the formal name, the mechanism as short bullets, the boundaries and the costs. It must add what the story cannot carry, not re-tell it with labels. Official quotes belong here.

Sources: https://github.com/sickn33/agentic-awesome-skills (plugins/agentic-awesome-skills/skills), 2026-10-31.
