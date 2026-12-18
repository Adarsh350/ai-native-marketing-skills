# Structure-Level Humanity, Voice Calibration & the Human-Judge Rubric

Word swaps don't fool anyone anymore — detectors and expert readers now key on **how ideas are sequenced**, which survives every vocabulary fix. This file covers the three things the sentence-level engine can't: document structure, matching a specific voice from samples, and grading a finished draft the way an expert human reader would.

---

## PART 1 — Discourse-level structure (what LLMs get wrong above the sentence)

**The research in three lines.** Herbold et al. found *every* ChatGPT essay's conclusion began "In conclusion," and openings restated the prompt as a generalized thesis. QUDsim analysis shows LLM topic progression follows stereotyped trajectories — different LLMs are structurally more similar to *each other* than to any human. LLMs open thesis → support → proposal and treat everything as argumentation; humans mix exposition, narration, and argument throughout, and don't need a compact thesis up front.

### The six structural moves human writers make (and LLMs don't)

1. **Start mid-scene or with a specific incident**, not a framing generality. The reader can be dropped into a Tuesday afternoon; they cannot be dropped into "the evolving landscape of."
2. **Delay the thesis — or let the piece discover it.** The ending states something the opening couldn't have. If the reader could derive your conclusion from your first paragraph, the middle was decoration.
3. **Spend wildly unequal space on points.** By interest, not by symmetry. A human gives the fascinating point 400 words and dismisses the obvious one in a clause. Equal coverage of three points is template behavior.
4. **Digress once** — and either weave it back or leave it dangling. A controlled digression is one of the strongest human signals because models are trained not to wander.
5. **Repeat a phrase on purpose.** LLM repetition penalties make true repetition rare; models do "elegant variation" (synonym-rotating the same noun) instead. Purposeful repetition is human; elegant variation is machine.
6. **End on an implication, an image, or an unresolved question** — not a summary that mirrors the intro. One intentional loose end is allowed and often the best ending.

### The surprise principle (idea-level burstiness)

Karlsson: if the next sentence is predictable from the last, the reader's brain registers dullness. Burstiness applies to **ideas**, not just sentence length. A structurally human piece takes at least one turn the reader didn't see coming — a comparison from the wrong domain, a concession that arrives early, a question the piece refuses to answer. Provost's rhythm rule, promoted one level up.

### The five structural tests (run on every draft over ~150 words)

1. **Conclusion-mirror test** — could the last paragraph swap with the first without anyone noticing? Fail → restructure; end somewhere the opening couldn't reach.
2. **Coverage-symmetry test** — does every point get roughly equal wordage? Fail → redistribute by interest; let one point dominate and one die in a sentence.
3. **Thesis-position test** — is the full thesis stated flatly in paragraph one? Consider moving it later, sharpening it into a narrower claim, or letting the ending say it first.
4. **Exposition-mix test** — is every paragraph arguing? Insert at least one passage that narrates, describes, or just shows the thing instead of making a case about it.
5. **Loose-end allowance** — is everything resolved and every question answered? Too tidy. One open question or admitted unknown is texture, not weakness.

Run these **before** word-level swaps in HUMANIZE mode. Structure is the layer that survives vocabulary fixes; fixing words on a template skeleton produces well-dressed AI.

---

## PART 2 — Voice calibration (matching a specific person or brand from samples)

**The ceiling, stated honestly:** prompting alone cannot reliably clone an individual's voice. EMNLP 2025 findings: LLMs fail to imitate the *implicit* style of everyday writers even with samples in hand. The only approach that reliably passes attribution is **generate → targeted human edit pass**. So the skill's job is not one-shot cloning; it is producing a draft close enough that the owner's edit pass is short. Deliver drafts as drafts.

### What actually moves the needle (in order)

1. **High-signal samples: 3–10, chosen well.** Selection criteria:
   - **Register-pure** — don't mix a wedding toast with cold emails in one calibration set. One set per register (this is why voice profiles carry a register map).
   - **Topic-diverse within the register** — style must be isolated from subject matter. If all samples are about one topic, the model learns the topic, not the voice.
   - **Unedited by others** — the person's own words, not copy that passed through an editor.
   - Long-form and unpolished beats short and polished; flagship essays beat marketing copy.
2. **Extract a structured voice-feature sheet** from the samples — descriptions plus examples together beat either alone. Features to extract:
   - Sentence-length distribution (typical, shortest, longest; where the punches land)
   - Punctuation habits (dashes? parentheses? ellipses? exclamation rate?)
   - Transition repertoire (which connectors they actually use)
   - Characteristic openers and closers
   - Contraction rate; formality range
   - Signature moves (self-deprecation? callbacks? numbers? rhetorical questions?)
   - **Banned moves** — things this person/brand would never write
3. **A per-channel register map** — same voice, dial per channel (the adarsh-voice / iyara-voice pattern).
4. **Iterate:** 3–5 rounds of draft → owner feedback → recalibrate beats any first attempt.

### The voice-profile contract (how a voice skill plugs into this engine)

A voice profile (adarsh-voice, iyara-voice, any future one) supplies exactly four things; the engine supplies everything else:

| Voice profile supplies | Engine supplies |
|---|---|
| The voice-feature sheet + calibration samples | The laws, the tell scans (all catalogs), the structural tests |
| The register map (channel → dial) | Platform format guides |
| Overrides (e.g., em-dash allowed; extra banned words) | The rewrite process and the rubric below |
| Its own intake/fabrication gates and pre-ship checklist | The read-aloud test and anti-gimmick rules |

Overrides are legitimate and expected — a profile knows its owner better than the default does. An override must be explicit in the profile; the engine's defaults hold otherwise.

---

## PART 3 — The human-judge rubric (grade the draft like an expert reader)

Basis: in the 2025 expert-detection study, a majority vote of five experienced LLM users scored **299/300** telling AI from human — beating every commercial detector. Their cue hierarchy, converted into a pass/fail rubric. Run it on every finished draft; any failed check goes back for one targeted fix pass.

1. **Surprise test.** Name one sentence a competent generic writer would not have produced. Can't find one → FAIL. ("Safe, no surprises, no humor" was a top expert cue for AI.)
2. **Skin-in-the-game test.** Can the reader tell what the author risked, believes, or saw firsthand? Distance is the tell that survives every phrase fix.
3. **Prediction test.** Cover the second half of three sentences mid-draft. If a reader could finish them, rewrite them.
4. **Conclusion-mirror + symmetry** (from Part 1) — structure checks pass?
5. **Register-movement check.** Does the emotional temperature move between the first and last paragraph (good), or is it identical (template)?
6. **Hedge audit.** More than 2 distinct hedge phrases in one paragraph = FAIL that paragraph. Count hedges woven into sentence frames, not just trailing ones (the Claude pattern).
7. **Cluster rule.** No single tell convicts; 3+ tells from different categories (lexical + structural + tonal) in one passage does. See `second-order-tells.md` Part 3.
8. **Read-aloud.** Still the closer — rhythm cues were the experts' #2 signal. Every sentence you'd never say to a real person gets rewritten as you'd say it.

**Cap: one fix pass per failed check, then ship with an inline `[NEED: …]` note if something can't pass without input (usually a missing real specific). Never loop silently.**

---

## Sources

- Herbold et al. — ChatGPT essay structure (arXiv 2304.14276): https://arxiv.org/pdf/2304.14276
- QUDsim — discourse-trajectory similarity (arXiv 2504.09373): https://arxiv.org/pdf/2504.09373
- Argument Collapse — LLMs flatten argument diversity (arXiv 2606.01736): https://arxiv.org/pdf/2606.01736
- Kassorla — Recognizing AI structures in writing: https://michellekassorla.substack.com/p/recognizing-ai-structures-in-writing
- Karlsson — the writing process / surprise principle: https://howiwrite.substack.com/p/henrik-karlsson-the-writing-process
- Hoel — My guide to writing an essay: https://www.theintrinsicperspective.com/p/my-guide-to-writing-an-essay-that
- Expert-detection study (arXiv 2501.15654): https://arxiv.org/html/2501.15654v2
- Catch Me If You Can? Not Yet (EMNLP 2025, arXiv 2509.14543): https://arxiv.org/html/2509.14543v1
- Post-Editing for Personal Style (arXiv 2604.24444): https://arxiv.org/pdf/2604.24444
- StyleDistance — content-independent style embeddings: https://arxiv.org/html/2410.12757v2
- Cornell — AI can write your college essay, it won't sound like you: https://news.cornell.edu/stories/2025/09/ai-can-write-your-college-essay-it-wont-sound-you
- Built&Written — voice matching: https://www.builtwritten.com/blog/voice-matching-ai-writing-that-sounds-like-you
- Pangram — evasion / what survives humanization: https://www.pangram.com/blog/how-students-try-to-avoid-ai-detection
