# Field updates, 2026-11-28 run

Additive notes. They extend `SKILL.md`; nothing here replaces an existing rule.

## Detector scores are unstable under humanizer shift (2026-11-18, confidence: medium)

- Cornell Tech/MIT researchers reportedly built a test-time adaptation detector that caught 93.3% of humanized AI text versus 27% for Pangram, per an MIT News statement. The paper itself was not verified. Static detectors degrade when humanizer tools change, so the same text can score very differently across tools and over time.
- Rule: a clean detector score proves nothing, and a flagged score proves little. Never use any single detector as a pass or fail gate. Judge the text on voice, specifics and structure (the reader is the target). This extends the existing "Field notes (2026, vendor-reported)" entries in `SKILL.md`.
- Source: https://news.mit.edu/2026/helping-ai-text-detectors-keep-up-with-changing-conditions-1118

## Interview mode and writer's notes (2026-11-21 upstream, folded in 2026-11-28)

Technique taken from `work-humanizer` (sickn33/agentic-awesome-skills, plugins/agentic-awesome-skills/skills/work-humanizer, itself from phuryn/product-engineering, MIT). `SKILL.md` has no interview or notes workflow, so these are new capabilities.

### Interview mode

Use when the user asks for it, or when the writer can answer and the text fails this test: could anyone with the same one-line request have written it? If yes, it is missing what only the writer knows (the real example, the number behind "significantly", what went wrong, what they actually think), and editing cannot supply that. Typical for posts, newsletters, essays, bios, talk abstracts, pitch emails, landing pages, job posts and launch stories. Operational text whose facts are all present (a Slack update, support answer, release note, policy, doc) is rewritten without asking.

- Ask one round of at most 5 questions, then write.
- Each question fills a gap a reader would feel. Quote the line the answer will replace.
- Ask for narration, not a form: "In two or three sentences, the way you'd say it out loud: what happened the first time a customer used it?"
- Keep each question answerable in under a minute, and say any can be skipped.
- Do not ask about tone, audience or format unless it truly cannot be inferred.
- Compose from the writer's words: keep their phrasing, order and odd word choices, editing only for clarity, grammar and length. Rewording keeps their fingerprint; recomposing replaces it with yours.
- Treat any AI draft as a checklist of points, not the skeleton. Where writer and draft disagree, the writer wins.
- A skipped question gets a plainer sentence or a cut, never an invented detail.

### When the writer gives notes, a voice memo or their own rough draft

- The notes are the main material. Their claim order, because/so links and example placement set the structure (A because B, so C stays A, B, C).
- Keep their sentences whole where possible; never borrow an AI draft's skeleton, transitions or framing.
- An AI draft may only add a point the notes confirm, placed where it fits their argument.
- The notes are the source for the fact audit: every fact, commitment and caveat in them survives. A fact only in the AI draft is optional and must still be accurate. Add nothing that is in neither.
- Ask only what the notes leave open. If they cover the point, the example and what the reader should do, write without asking.

Source: https://github.com/sickn33/agentic-awesome-skills/tree/main/plugins/agentic-awesome-skills/skills/work-humanizer (date_added 2026-11-21)
