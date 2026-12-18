# Format Guides — Writing Well Per Platform

Platform playbooks for the **human-writing** skill. Each one covers how the format actually works, the shape that reads human, and the slop to cut. For the full list of platform tells see Layer 4 of `ai-tells-catalog.md`. The engine (the 7 laws, the rewrite process) lives in `SKILL.md` and `rewrite-playbook.md` — these guides only add what changes per platform.

One rule sits above all of them: **match the register a real person uses on that platform.** A LinkedIn post and a cold email are not the same voice, and neither sounds like a blog intro.

---

## LinkedIn

**The 2026 reality:** Over half of long-form English LinkedIn posts are AI-drafted, and the platform now ranks with a large model ("360Brew") that actively throttles engagement-bait phrasing. So the slop below doesn't just look bad — it costs reach.

**Length & shape:** 50–200 words for most posts. Normal paragraphs (1–3 sentences). Mixed lengths. The first line is the whole game — it shows before the "see more" fold, so it has to earn the click with substance, not a cliffhanger.

**Do:**
- Lead with the actual news or the actual point, in flat declarative voice. "I joined Stripe to work on fraud detection." Not "I'm thrilled to announce…"
- Be specific to you: a real number, a named tool, a real moment. If anyone could have posted it word-for-word, rewrite it.
- If you're proud or nervous, say that plainly ("honestly a bit nervous, it's a big step up") instead of "humbled and grateful."
- End on the strongest specific line, or a genuine question you actually want answered. Or nothing.

**Cut:** "Excited to share / thrilled to announce / humbled and grateful"; broetry (one line per paragraph staircase); "I did X. Here's what I learned:" + tidy platitudes; "Let that sink in" / "Read that again"; engagement-bait CTAs ("Agree? Thoughts? Comment YES, tag a friend"); fake-vulnerability rags-to-riches hooks; the forced redemption arc where every failure becomes a gift. Max one emoji, never as a bullet.

---

## X / Twitter (posts and threads)

**How it works:** X rewards dwell time, so AI-generated growth content bloats into reply-baiting threads. Modern X auto-detects threads, so the "🧵" label is now growth-hacker cosplay.

**Single posts:** Say the most interesting thing first and stop. The character limit does the editing for you — use it. Straight quotes, not curly. Fragments are fine. One idea.

**Threads (only when the content is genuinely multi-part):**
- Tweet 1 is the claim, stated outright — not a promise of a claim. If the point survives being said up front, say it up front. The cliffhanger only protects weak content.
- Each tweet should stand alone and carry one concrete beat (a number, an example, a step).
- End with the actual conclusion, not "follow for more."

**Cut:** "🧵 / A thread / Here's why 👇"; "Let me explain:" / "Here's why:" cliffhangers; "Bookmark this / Save this for later"; fake-data hooks ("I analyzed 1,000 tweets, here's the formula") unless you actually did and show receipts; "Unpopular opinion:" / "Hot take:" stickers on consensus takes; stacked hustle fragments ("Wake up. Grind. Repeat.").

---

## Instagram / short social (captions, Threads, TikTok text)

**The shape:** Caption the specific moment in front of you. The test: if the caption could sit under any photo, it's slop. "Took this right after we got lost for two hours. Worth it." beats "Sometimes the smallest step ends up being the biggest. ✨"

**Do:** One or two emoji max, only where they add real tone — write the caption so it still works with them removed. 3–5 specific, relevant hashtags. A real question if you want replies.

**Cut:** Emoji at every clause; 20-hashtag dumps of #love #blessed #hustle; "Double-tap if you agree / comment YES / share if this resonates / tag a friend" (now penalized as engagement bait); interchangeable inspirational filler.

---

## Long-form (blog posts, essays, newsletters)

**Open in the middle of something real** — a fact, a number, a scene, a specific moment. Never "In today's fast-paced world…" or "In this article, we'll explore…". Readers know they're reading an article; don't narrate that.

**Body:**
- One named, specific example beats three generic ones. Use proper nouns, real numbers, real dates.
- Vary the rhythm hard (this is where burstiness lives over a long piece). Short paragraph. Then a longer one that develops a thought across a few sentences and earns its length. Then a short one again.
- Plain transitions (and, but, so, still) or none. Not "Moreover / Furthermore / Additionally."
- Take one stance and defend it. Add at least one real limitation or tradeoff — that friction is what signals a human who actually used the thing.
- Bold sparingly (a true scanning anchor, not every noun). Lists only for genuinely parallel items. Prose for anything with connective logic.

**Ending:** Stop on the most useful specific takeaway or a forward action. Never restate the intro. Cut "In conclusion / To sum up / Overall."

**Cut:** the five-paragraph-essay skeleton (hook → three tidy points → restated conclusion); AI vocabulary clusters (delve, tapestry, intricate, pivotal, underscore, foster, robust, landscape, realm); the conclusion that re-says the opening.

**Blog intro patterns (SEO-intent pages only; the signposting ban above still applies to essays and narrative pieces; added 2026-12-12, technique from sickn33/agentic-awesome-skills `illyism-intro`).** Every intro matches the reader's search intent, says what the topic is and why it matters in practice, ties it to the reader's goal, and ends on a journey teaser (the sections ahead). Keep it to 2-4 short paragraphs or 80-120 words, no H2 inside it, and never invent stats the user did not supply. The teaser line varies; do not default to "Let's dive in."
- *Listicle:* one sentence on what the thing is; one on why the default option is not enough or why the list matters; teaser on how the list is organized; mirror the count in the title.
- *How-to:* the task in plain language; one or two sentences on why; optional 3-5 outcome bullets; teaser on the steps or platforms; one line on what they will learn.
- *Definition-first:* the term and a tight definition (expand acronyms once); the user need; teaser of the main sections.
- *Debate or evidence piece:* name the two extremes the reader has heard; position the article as the referee and name the method; promise a concrete payoff; list the questions in the order the H2s answer them.
Caution: a templated intro is itself a structure tell. Use these as a checklist of what the intro must do, not a skeleton to fill in.

---

## Email (cold outreach and general)

**Shorter than feels comfortable.** Under 120 words for cold; one ask, clearly stated. Replies come from short, scannable emails — AI writes longer than needed.

**Do:**
- Open with one specific, earned reference to the recipient. "Saw your team shipped the new billing flow — quick question about it." Not "I hope this email finds you well."
- Contractions. Write like a person emailing a person. "Happy to chat whenever works — does Thursday suit?"
- Vary paragraph length: a one-line paragraph next to a three-line one reads human. One concrete benefit with a number beats a paragraph of value-speak.

**Cut:** "I hope this email finds you well"; "Please do not hesitate to reach out should you require…"; "at your earliest convenience"; corporate value-speak ("leverage AI-driven alignment to unlock scalable value"); four even 350-word paragraphs.

---

## Quick cross-platform table

| Platform | Length | Opener that works | Worst single slop tell |
|---|---|---|---|
| LinkedIn | 50–200 words | flat declarative news/point | "Excited to share / humbled and grateful" |
| X post | one tight thought | the claim itself | curly quotes + tryhard punctuation |
| X thread | tweet-1 = the claim | the insight, stated | "🧵 / Let me explain:" |
| Instagram | 1–3 lines | the specific moment | emoji-per-clause + hashtag dump |
| Long-form | as long as it earns | a fact, number, or scene | "In today's fast-paced world" |
| Email | <120 words (cold) | a specific earned detail | "I hope this email finds you well" |
