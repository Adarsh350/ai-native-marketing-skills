# Copy-edit sweeps and docs checks

Use when the text is human-sounding enough but still weak copy, or when auditing technical docs. Run after the tell scan, never instead of it.

## Pick the edit before you start
- **Point edit** (one line, word or section asked about): change only that, return the changed lines with a one-line reason. Skip the sweeps.
- **Real voice present:** keep their argument and their words; fix only what the sweeps flag.
- **Slop or blank:** rebuild from the facts, then sweep.

## Seven sweeps (one dimension per pass; after each, recheck the earlier ones)
1. **Clarity.** Unclear pronoun references, jargon, sentences carrying two ideas, the point buried under qualifications. One main idea per section.
2. **Voice.** Casual-to-corporate drift, "we" vs "the company," tone shifts. Read aloud and mark where the register changes.
3. **So what.** Ask "so what?" of every claim. Feature without outcome gets a "which means..." bridge.
4. **Prove it.** "Trusted by thousands," "industry-leading," "customers love us": add the named quote, then the source, then the number, or soften the claim. Never invent the proof; ask for it.
5. **Specificity.** "Save time" becomes "save 4 hours a week," "many customers" becomes the real count. If a sentence can't be made specific, it is probably filler: cut it.
6. **Emotion.** Flat sections that should land: name the before-state, use one micro-story or sensory detail. It must serve the message and stay true to the author.
7. **Zero risk.** Near each CTA: unanswered objections, vague "Contact us," hidden costs, missing trust signals or next-step clarity (plain terms line only, TF §6).

(adapted from coreyhaines31/marketingskills/skills/copy-editing and alirezarezvani/claude-skills/marketing-skill/skills/copy-editing)

## Expert panel (high-stakes copy only: launch pages, pricing, sales pages)
Pick 3-5 personas for the copy type (e.g. conversion copywriter, UX writer, skeptical buyer, brand strategist; for email add a deliverability analyst). Each scores 1-10 with a specific critique. Fix the lowest score first, rescore, stop at 7+ each and 8+ average. Skip for social posts and minor edits.

## Technical docs checks
Fold these into the pass when the text is documentation (adapted from vercel-labs/agent-skills/skills/writing-guidelines):
- Active voice; address the reader as "you"; imperative for steps; present tense; sentences near 20 words; contractions fine.
- Cut "easy," "simple," "quick" (pressure on the reader) and "very," "just," "really" (filler).
- Replace weasel quantifiers ("significantly," "typically," "most requests") with a figure, or cut.
- AI-flavored docs tells: a paragraph that opens by recapping the last one ("With this setup complete..."); choppy stop-start fragments that should be one sentence; spec-sheet voice ("is configurable," "provides"); metaphor verbs ("lands," "carries," "hits") instead of the literal action; machines doing human-physical actions ("hand the browser a URL").
- Sentence-case page headings; a one-paragraph summary at the top; define terms on first use.
- Report findings as terse `file:line: issue -> fix` when auditing files.
