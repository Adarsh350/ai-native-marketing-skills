# Content patterns for answer engines

Reusable block patterns that make content extractable. The structures are sound; the numbers
attached to them mostly were not.

> **Rewritten in v2.0.0.** The previous version's worked examples contained **fabricated
> statistics inside templates that teach people to cite statistics**, including an invented
> "Google 2024 Core Web Vitals report" figure and **a quotation attributed to a named real
> person that they never said.** Those are gone. Examples are now visibly synthetic, and every
> lift figure has been corrected against `references/evidence.md` §4.

---

## The fabrication gate — read before using any template here

The highest-measured GEO lever is **quotations and cited statistics.** That makes this file
the single most dangerous place in the entire skill set, because the fastest way to "apply the
lever" is to invent a plausible number and a plausible source.

Rules, no exceptions:

1. **Never write a statistic you have not verified at its primary source.** Not from a blog
   citing a blog. The original.
2. **Never attribute a quotation to a named person unless you have the exact quote and where
   they said it.** Putting words in a real person's mouth is the worst failure available here,
   and it is trivially discoverable.
3. **Every statistic carries its source and its date** in the copy itself.
4. If you cannot source it, **write the sentence without the number.** A claim with no figure
   beats a figure with no source.

The examples below use obvious placeholders precisely so nobody copies a fake fact out of a
template.

---

## Answer Engine patterns

For featured snippets, AI Overviews, and passage retrieval generally.

### Definition block
For "What is X?" (Know Simple intent).

```markdown
## What is [Term]?

[Term] is [one-sentence definition, complete on its own]. [One or two sentences of
key characteristics]. [One sentence on why it matters or where it is used].
```

The first sentence must stand alone. If lifted with no surrounding context, it should still be
correct and complete. That is the entire design constraint.

### Step-by-step block
For "How to X" (Do intent).

```markdown
## How to [Action]

[One-sentence overview of the process and its outcome.]

1. **[Step name]**: [Action, 1-2 sentences.]
2. **[Step name]**: [Action, 1-2 sentences.]
3. **[Step name]**: [Action, 1-2 sentences.]

[Expected outcome, or a time estimate you can actually stand behind.]
```

Do not invent a timeline ("most snippets appear within 2-4 weeks" was in the previous version
and has no source). If you do not know how long it takes, do not say.

### Comparison table block
For "X vs Y". Explicit values beat prose, and this is one of the better-supported structural
patterns — comparison content is directly extractable and the survey rates
"extractable evidence: figures, definitions, comparisons" as moderate-strong.

```markdown
## [Option A] vs [Option B]

| Criterion | [Option A] | [Option B] |
|---|---|---|
| [Criterion 1] | [Explicit value] | [Explicit value] |
| [Criterion 2] | [Explicit value] | [Explicit value] |
| Price | [Actual price] | [Actual price] |
| Best for | [Use case] | [Use case] |

**Bottom line:** [1-2 sentences, honest about which wins for which reader.]
```

Explicit prices and dates have a **measurable** effect on citation (Vishwakarma et al. 2026,
252,000 trials). Vague ranges do not. Put the real number in the cell.

Balanced comparisons work better than obviously self-serving ones — that is an inference from
how retrieval and quality evaluation work, not a documented rule, so present it as judgement.

### Pros and cons block
For "Is X worth it?" / "Should I X?"

```markdown
## [Topic]: advantages and drawbacks

[One sentence framing who this decision is for.]

**Pros**
- **[Category]**: [Specific, concrete.]

**Cons**
- **[Category]**: [Specific, concrete. Real drawbacks, not humblebrags.]

**Verdict:** [Balanced conclusion naming who should and should not.]
```

### FAQ block
Useful as content structure. **Note that Google's FAQPage rich result was deprecated (notice 2026-05-08) and its docs removed 2026-06-15**
and Google states no special schema is needed for AI features — so build the Q&A because it
answers real questions, not for a rich result or an AI lift.

```markdown
## Common questions

### [The buyer's question, as they ask it]

[Direct answer in the first sentence.] [2-3 sentences of context.]
```

Source the questions from GSC queries and People Also Ask, not from imagination.
Answers 50-100 words. Natural phrasing ("How do I…", not "How does one…").

### Listicle block
For "Best X" / "Top N".

```markdown
## [N] best [items] for [specific purpose]

[Intro: the selection criteria, stated explicitly. This is what makes it credible.]

### 1. [Item]
[Why it is here, with specifics. What it is not good at.]
```

State the criteria. A list with no stated methodology is the format most likely to read as
scaled content with no added value.

---

## Generative-engine patterns

For citation by ChatGPT, Perplexity, Claude, and Gemini.

### The core unit — a self-contained answer under its heading

On marketing pages, section headings state the claim and the first sentence answers the question (website `references/taste-floor.md` §1); question-shaped headings are for FAQ entries only. Articles and docs (utility surfaces) keep topic or question headings.

This is the highest-value pattern in the entire skill:

```markdown
### [Claim heading; FAQ entries: the buyer's question]

[A direct answer, complete on its own, before any context or caveats. Drafting convention of 40-60 words, INFERRED, not a measured optimum.]

[Then the context, the caveats, the detail.]
```

Answer engines retrieve **passages, not pages.** If the passage needs the paragraph above it to
make sense, it will not be lifted. Test each one by reading it in isolation.

### Statistic block
**Statistics Addition measured +30.6% PAWC / +22.8% SI** over a 19.3 baseline in the Princeton
GEO paper. (The previous version of this file said "15-30%," which matched nothing.)

```markdown
[Claim]. According to [named source, with the year], [the specific figure, with its unit and
timeframe]. [Why it matters here.]
```

Read the caveats in `evidence.md` §4 before quoting that lift to anyone: the Princeton engine
was GPT-3.5 over the top-5 Google results, one of five sources was rewritten, and visibility is
normalised to sum to 1 — every gain is share redistribution in a fixed context.

### Quotation block
**Quotation Addition is the top-measured method: +41.0% PAWC / +28.0% SI.** This is the one
people misattribute to "cite sources" (which is +27.5% PAWC).

```markdown
"[Exact words, verbatim, from a real source you have read]," said [Name], [Title] at
[Organization], [where and when they said it]. [One sentence of interpretation.]
```

**No example is provided here on purpose.** Every plausible-looking example quote is a
temptation to copy. Use a real one or use none.

### Claim-with-evidence block

```markdown
[Topic] [is / requires / involves] [specific claim]. [Named source] [found / reported /
documents] that [supporting evidence, with its date]. This means [implication the reader can
act on].
```

### Evidence list

```markdown
[Opening claim.]

- [Data point 1 — source, date]
- [Data point 2 — source, date]
- [Data point 3 — source, date]

[What follows from it.]
```

### Recency
Real `datePublished` and `dateModified`, visible on the page and in markup, matching each
other. Recency is a **moderate** documented factor across engines.

**Never bump a date without changing the content.** It is a trust failure and it is trivially
detectable by anyone diffing the page.

---

## Domain-specific notes

### Technology
Version numbers and dates on every tool mentioned. Link the official documentation. Code
examples that run. Precision here is the credibility.

### Health and medical (YMYL)
Peer-reviewed citations with publication details. Author credentials (MD, RN, PhD) shown, plus
a named reviewer. Study limitations stated. "Last medically reviewed" date. No claim ships
without its citation — this is not a style preference, it is the YMYL standard.

### Financial (YMYL)
Regulatory bodies named. Figures with their timeframe and currency. An explicit
educational-not-advice line. Recognised institutions as sources.

### Legal (YMYL)
Specific statutes and regulations cited, **jurisdiction stated up front**. Professional
disclaimer. Say clearly when a lawyer is required.

### Business and marketing
Case studies with real, measurable results — your own data is the strongest asset you can
publish and the one nobody else has. Percentage changes always with their baseline and
timeframe (a "+40% increase" from what, over how long). No quoting "thought leaders" unless you
have the actual quote.

---

## A note on voice search

Voice queries are conversational and question-shaped, which is the same thing the direct-answer pattern already handles. There is no separate voice optimization
worth a workstream in 2026 — the assistants converged on the same passage retrieval as
everything else.

If it comes up: lead with a direct answer under about 30 words, natural phrasing, local context
where relevant. That is the whole of it, and it is a subset of what you were already doing.
