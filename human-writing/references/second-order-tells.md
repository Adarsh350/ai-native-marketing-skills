# Second-Order Tells & the 2025–26 Catalog Update

Two things the original catalog (`ai-tells-catalog.md`) doesn't cover: (1) the tells created *by humanization advice itself* — over-corrected text has its own fingerprint, and detectors now train on it; (2) the Claude-era and mid-2025+ tells the GPT-skewed catalog misses. Read this file whenever you run HUMANIZE mode, and any time a draft "follows all the rules" but still feels off.

---

## PART 1 — The overcorrection problem

**The core finding (Pangram, 2026):** humanizer output is detectable *as humanizer output*. Pangram 3.2 catches >90% of text from all 19 major humanizer tools it audited — partly by the artifacts the humanizing left behind. Rule-stacked "sound casual" mega-prompts (one documented case had 47 rules) produce forced prose that reads worse than the AI draft did.

**The principle that replaces "sound casual":**

> What makes AI writing feel artificial is not the wording but the **distance** — the draft feels like nobody has skin in it. Fake casualness does not add skin. **Never add casualness; remove distance.** If the draft has no stake, no stance, and no firsthand detail, no phrase-level fix will save it. (Sweenor, "The Humanizer Trap.")

A validated data point on why casualness is the wrong target: in the 2025 expert-detection study (arXiv 2501.15654), the one text that fooled an expert annotator was o1-Pro output *full of contractions and colloquialisms* — it fooled only the annotator who over-relied on formality as their tell. The cue that actually caught deliberately-humanized text: it was "straightforward, 'safe,' lacking in surprises or humor." Casualness is neither evidence of humanity nor a goal. **Originality and earned specificity are.**

### The overcorrection catalog (flag these like any other tell)

| Second-order tell | What it looks like | Fix |
|---|---|---|
| **Performative candor openers** | "Honestly?" / "Here's the thing." / "Let me be real for a second." / "Real talk:" — used as furniture, followed by something unremarkable | Cut the opener. If the content isn't candid, no label makes it so |
| **Forced fragment cadence** | A punchy fragment every third sentence, like clockwork. For effect. Again. | Uniform roughness is as periodic as uniform smoothness. Fragments only where the point is genuinely short |
| **Contraction stuffing** | Every single auxiliary contracted, including where a human would stress the full form ("I would not do that") | Contract by default, but let emphasis and formality keep some full forms |
| **Fake friction** | A "hot take" headline with a fully hedged body; a manufactured downside inserted to tick the "add a tradeoff" box | The friction must be a real belief or observed limitation. One honest caveat; never a decorative one |
| **Strategic self-deprecation templates** | "I failed 7 times before…" / "My mentor told me something that changed my life" — recognized performative-humility formats | Tell the actual specific failure or cut the frame entirely |
| **Artificial imperfection** | Deliberate typos, all-lowercase affectation, random mid-sentence "lol" | Banned outright (also in the anti-gimmicks list). Reads as costume |
| **Broken idioms from synonym-cycling** | "snipping edges" for "cutting corners," "at the end of the sunset" — humanizer tools rotating synonyms through fixed expressions | Idioms are fixed. Use them exactly or not at all |
| **Register whiplash** | Formal analytical paragraph → sudden "and yeah, that's wild" → back to formal | Pick the register for the piece and channel; vary rhythm, not persona |
| **Casual-marker carpet-bombing** | "basically… kinda… I mean… you know…" several per paragraph | Target density from `human-toolkit.md` §2: a handful per few hundred words, placed where a person would actually pause |

### LinkedIn template data (2026 — reach penalties are measured)

LinkedIn's ranking model now penalizes recognizable AI-era templates. Measured reach effects:
- "Stop X, start Y / the key is" — **−6.7%**
- "It's not X, it's Y" contrast formula — **−4.9%**
- "The result? / Plot twist:" reveal bridge — **−4.8%**
- "Here's what nobody tells you" opener — **−4.3%**
- Genuine specificity / real vulnerability — **+7–10%**

Two findings that **soften blanket rules in the original catalog**:
- A **closing question performs +3%** — a genuine question you want answered is not engagement bait. The banned thing is the reflexive "Agree? Thoughts?" tag.
- A **solo em dash carries no reach penalty** — the tell is density and clustering, not presence. (The engine's default remains no-em-dash because the association still reads as AI to many human readers and several house styles ban it; voice profiles may override — see SKILL.md.)

---

## PART 2 — Claude-era and mid-2025+ tells

The original catalog is GPT-shaped. Claude's fingerprint is different (detectors trained on GPT catch Claude only 57–70% of the time), and Wikipedia's *Signs of AI Writing* has moved on from the delve era.

### Claude-specific tells

| Tell | What it looks like | Fix |
|---|---|---|
| **Distributed epistemic hedging** | Qualification woven *into* the frame of the claim, not tacked on after: "While this is the general consensus, there are meaningful dissenting views on…" | Hunt hedges inside sentence frames, not just trailing caveats. Make the claim; put one honest caveat in its own short sentence if it's load-bearing |
| **Integrated-nuance construction** | "While X, it's worth noting Y" / "That said, it's also true that…" at density | One per piece is human. One per paragraph is Claude |
| **The steelman reflex** | Every counterargument presented generously and at length before the author's view | Pick the one counterargument that actually threatens your point; dismiss or ignore the rest like a person with a position would |
| **Calm-analytical drone** | Long, evenly-developed paragraphs, no corporate hype but also no temperature — measured, reasonable, endless | Vary paragraph length hard; let one point get heat or brevity |
| **Signature phrases** | "complex and multifaceted" (~700× human base rate), "intricate interplay" (~100×), "played a crucial role" (~70×) | Cut on sight |
| **Pre-emptive objection handling** | Answering objections nobody raised; "respectful dialogue" / collaboration framing | State the position. Let the reader object |

### Mid-2025+ additions (Wikipedia Signs of AI Writing, current era)

- **Copula avoidance** — "serves as," "marks," "features," "stands as," "represents" instead of plain **"is."** Documented >10% decline of is/are in post-2023 academic prose. Fix: use "is."
- **Notability/attribution canning** — "has received independent coverage," "has been profiled in media outlets," "featured in various publications." Bio/PR register.
- **The "Challenges" formula** — "Despite its success, X faces challenges… yet continues to thrive." A balanced-paragraph template.
- **Subtle promotional warmth** — newer models avoid "best/groundbreaking" but keep low-grade positive glow on everything. The fix is the same as ever: one real downside.
- **Typographic artifacts** — curly quotes in plain-text contexts, skipped heading levels, `utm_source=` fragments, citation-markup leaks (`oaicite`, `turn0search0`).

### Mid-2026 additions (Wikipedia Signs of AI Writing, read 2026-11-16)

Models now write plainer, so the tells are quieter. All of these enforce by density, never by single hit.

| Tell | What it looks like | Fix |
|---|---|---|
| **Quiet vocabulary** | challenge, clearer, dependable, echoed, foster, leverage, matters, multifaceted, practical, prioritize, quietly, steady, universally | Tier 3. Three in a short passage means rewrite the passage with the specific thing each word was standing in for |
| **The even sentence** | Every sentence 8 to 20 words, heavy full stops and commas | Count five in a row. Make one under six words and let one pass thirty |
| **Corrective frame** | "should be treated as X rather than Y", "does not by itself establish", "should not be confused with" | Tier 2. State what it is. Drop the Y nobody proposed |
| **Hedged sourcing** | "based on available information", "in connection with", "associated with", "is listed in" | Name the source, or own the claim |
| **Importance commentary** | "the distinction matters because", "has shaped conversations about" | Cut the comment, keep the fact |
| **Procedural summary** | A close that lists every step, or what was done "while preserving" something; "carefully reviewed", "adheres to" | End on the last real point |
| **Title as proper noun** | A lead that says the title "refers to" something | Start with the thing itself |
| **Grok set** | causal, empirical, correlate, underscore at density | Same density rule |

**Not tells (do not police):** correct grammar, formal or bland prose, mixed registers, one transition word, an unsourced claim. **Human markers worth keeping:** "there is", "it has", "wrote", "one of the best", "perhaps", "in order to".

**Em dashes** are filed on that page as a historical tell (2022 to September 2026). The engine's ban stays: readers still read them as AI, and both house profiles forbid them.

### Era demotions (stale tells — don't over-police)

- **"delve"** peaked in 2023–24 and dropped sharply through 2025. It's now unreliable as a solo signal and a known false-positive trap on genuinely erudite human writers. Keep it on the scan list but treat a single occurrence as weak evidence.
- Same demotion applies to the whole 2023-era flagship set (*tapestry, testament, garner*) — current models mostly avoid them. The durable survivors across all eras: **underscore, pivotal, crucial, vibrant, emphasize, enhance, highlight, showcase** — weight those.

---

## PART 3 — The density doctrine (how to enforce all of this without overcorrecting)

Blanket bans produce second-order tells. Enforce by **tier and density** instead:

- **Tier 1 — cut on sight:** the red-flag words/phrases ("It's important to note," "In conclusion," "complex and multifaceted," "stands as a testament"), citation artifacts, chatbot-register leaks.
- **Tier 2 — flag on clustering:** strong tells (leverage, robust, seamless, "While X, it's worth noting Y", copula avoidance). One instance can stand if the sentence is otherwise alive; two in a paragraph = rewrite.
- **Tier 3 — flag only at density:** mild/era-demoted tells (crucial, key, delve, however-initial, a closing question, a single em dash where the profile allows it). ≥3 in a short passage = rewrite the passage.

**The cluster rule (the one diagnostic that matters):** no single tell convicts. A good human writer uses any one of these sometimes. **Three or more tells from *different categories* (lexical + structural + tonal) in one short passage is the conviction.** Weight your scan by co-occurrence, and give every flag a legitimate-use out: bare-noun lists are correct in a changelog; an "X, not Y" contrast is fine when the contrast is real and earned — the tell is the contrast *implied but unearned*.

Also from the detector research, worth internalizing: what survives humanization and still gets text caught is **structure and idea-sequencing, not vocabulary**. Word swaps leave the skeleton intact. That's why the rewrite order in SKILL.md now puts structural work before word-level swaps — see `structure-and-rubric.md`.

---

## Sources

- Pangram — Claude writing styles: https://www.pangram.com/blog/claude-writing-styles
- Pangram — Pangram 3.2 (humanizer detection): https://www.pangram.com/blog/introducing-pangram-3-2
- Pangram — How students try to avoid AI detection: https://www.pangram.com/blog/how-students-try-to-avoid-ai-detection
- QuillBotAI Pro — How to detect Claude AI writing: https://www.quillbotai.pro/blog/how-to-detect-claude-ai-writing
- Expert-detection study (arXiv 2501.15654): https://arxiv.org/html/2501.15654v2
- Wikipedia — Signs of AI writing (era-versioned vocabulary): https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- Sweenor — The Humanizer Trap: https://medium.com/@davidsweenor/how-to-spot-ai-content-the-humanizer-trap-destroying-your-writing-f7944cb78e32
- Ryne — Why AI humanizers don't work (2026): https://ryne.ai/blog/why-ai-humanizers-dont-work-and-what-actually-works-in-2026
- MagicPost — AI writing on LinkedIn, state of play 2026: https://magicpost.in/blog/ai-writing-on-linkedin-state-of-play
- LexiConn — Motivational LinkedIn posts dying 2026: https://www.lexiconn.in/knowledge/blogs/motivational-linkedin-posts-dying-2026.html
- Base models look human to detectors (arXiv 2605.19516): https://arxiv.org/abs/2605.19516
- Bronsdon — avoid-ai-writing (tiered enforcement model): https://github.com/conorbronsdon/avoid-ai-writing
