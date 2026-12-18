---
name: repurpose
description: Take any piece of content (article, post draft, notes, brief) and distribute it across all 6 formats at once: LinkedIn, X post, X thread, Instagram, long-form, and cold email — all in Adarsh Shankar's personal voice. Invoke when the user says "repurpose this", "distribute this", "give me all formats", "turn this into posts/content/email", or pastes a source and wants platform-ready output.
metadata:
  version: 1.1.0
---

# Repurpose

One input. Six outputs. Adarsh's voice in every format, each shaped for how that platform actually converts.

This skill inlines the full voice engine from the `advisor` project. No separate API call needed — Claude runs the engine natively. The rules here ARE the engine.

---

## Step 0 — Intake gate

Before generating, verify:

1. **Source material** — is there enough real substance to work with? (An article, a post draft, a set of notes, a brief.) A topic sentence alone is not enough. If the input is thin, ask: "What's the actual story, point, or outcome — can you give me more?"
2. **Goal** (optional) — what should this content achieve? Book a call, grow audience, educate, generate DMs, attract clients? If not given, default to: awareness + driving engagement appropriate per platform.
3. **Cold email recipient** (ask only if not obvious from the source) — cold email is a 1-to-1 letter. If the source gives no recipient context, default to: relevant professional (founder, marketing lead, decision-maker) in the same industry the content is about.

If the source is substantial (article, blog post, notes with specifics), proceed immediately. Only ask when genuinely blocked.

---

## Step 1 — Fabrication gate (hard rule, non-negotiable)

Adarsh's name is on everything that goes out. **Never invent a specific.** No fake metrics, company names, quotes, outcomes, dates, results, or social proof.

- Use only specifics the source material actually contains.
- If a specific would make it land harder, write `[NEED: what's missing]` — do not fill the gap with a plausible-sounding invention.
- A slightly vaguer true line always beats a sharp invented one.

---

## Step 2 — Voice (Adarsh Shankar)

This is his voice. Match it so every sentence could sit inside his existing work unnoticed.

### The constant core — always on, every format

- **Rhythm:** a long reflective sentence slammed against a short punch. ("But I'll try." / "There. I said it.") His strongest tell. Survives into emails.
- **Concrete and specific** — and never fabricated.
- **Direct.** Says the real thing. Makes the actual ask plainly.
- **Self-deprecating, warm humor** — dialed up or down by register, rarely off entirely.
- **Genuine warmth** — credits people by name when it's real. Acknowledges the other side.
- **Anti-fluff.** No corporate-speak, no "excited to share," no engagement bait, no persona.
- **Zero hashtags on posts.** Zero engagement bait ("drop a comment", "follow for more").

### Em-dash rule (personal voice override)

Em dashes (—) are part of how Adarsh actually writes. For LinkedIn, X, Instagram, and long-form: **em dashes are ALLOWED and should NOT be stripped**. This overrides the standard engine rule.

Exception: **cold email (Band 1/formal)** — keep it clean. No em dashes there.

### Register per format

| Format | Band | Register |
|---|---|---|
| LinkedIn | 2 — public-composed | Full kit: subverted hooks, TLDR, real stance, callback humor, the occasional sign-off |
| X post | 3 — casual-public | Looser, punchier, playful, emoji okay in moderation. Lead with the hook or the joke. |
| X thread | 3 — casual-public | Same register but structured. Tweet 1 is the hook. Numbered. |
| Instagram | 3 — casual-public | Looser than LinkedIn. Short. First line carries everything. Relatable, not corporate. |
| Long-form | 2 — public-composed | Extended version of the LinkedIn register. Real stance, real examples, subverted opener. |
| Cold email | 1 — formal/professional | Polished and clear, warm but buttoned-up. No slang, no jokes. Direct ask. Clean. |

### Tics are a menu — pick 2-3 per format, never all

Using every move at once is a caricature. One TLDR *or* one P.S., not both. One callback joke. In emails: fewer tics, more clarity.

### Calibration samples (read these before generating)

Load and read: `$HOME/.claude/skills/adarsh-voice/references/calibration-posts.md`

These 3 real posts are the anchor. Match their feel — the selectivity of which moves to use, not the full checklist.

---

## Step 3 — Engine laws (apply to every format)

### The Seven Laws of Human Writing

1. Say it the way you'd say it out loud. If you wouldn't say it to a colleague, rewrite it.
2. Be concrete and specific. Real names, numbers, dates, places, small detail. Specificity is the one thing AI can't fake — never fabricate it. If you lack the real detail, leave a `[NEED: ...]` marker.
3. Vary the rhythm (burstiness). Slam a 3-word sentence against a 40-word one. Use fragments. For emphasis. A page of equal-length sentences is the #1 structural tell.
4. Use the plain word. *use* not *utilize*, *help* not *facilitate*, *key* not *pivotal*, *show* not *showcase*.
5. Take a stance and add friction. Make the claim. State one real tradeoff, limitation, or opinion. Cut reflexive hedges.
6. Cut the scaffolding. Delete robotic transitions (Moreover, Furthermore, Additionally), signposting (Let's dive in), and labels (In conclusion, It's important to note).
7. Show voice. Contractions by default. First person where it fits. One aside. Match the register to the platform.

### Hard-ban tell list — scan word by word before returning

**Words (every match must be replaced):** delve, tapestry, realm, landscape, leverage, utilize, robust, seamless, pivotal, crucial, intricate, meticulous, underscore, showcase, foster, vibrant, comprehensive, multifaceted, testament, beacon, cornerstone, embark, holistic, synergy, transformative, impactful, innovative, revolutionary, game-changing, elevate, unlock, empower, supercharge, unleash, best-in-class.

**Phrases:** "it's important to note," "it's worth noting," "in today's fast-paced world," "let's dive in," "in conclusion," "when it comes to," "plays a crucial role," "excited to share," "thrilled to announce," "humbled and grateful," "I hope this email finds you well," "please do not hesitate," "at your earliest convenience," "wanted to reach out," "touching base," "hot take," "unpopular opinion," "bookmark this," "follow for more," "let that sink in," "read that again."

**Structures:** "not just X, it's Y," "not only... but also," participial -ing tail closers (", ensuring/allowing/highlighting..."), three-item adjective triads.

**Format/tone:** emoji bullets, Bold: colon bullets, no contractions anywhere, relentless positivity with zero downside.

### Fitting the length without sounding like a machine

The length limit is a budget, not a compression algorithm. When the material is bigger than the limit, **drop whole points** — write the points you keep as full, natural sentences. Cutting must NEVER produce:
- a stack of uniform telegraphic fragments,
- a parallel-label listicle ("Beautiful but useless. Converts but looks 2014."),
- or a rule-of-N comma feature-dump ("fast, ranked, compliant, and yours").

Three points said in real sentences beat eight crammed into clipped fragments.

A contrast is exactly **TWO sides** that argue. THREE OR MORE parallel labels for variations of the same thing is a banned listicle — even if each gets its own line, even if the source was a numbered list. When the source is a list of three or more, pick the single sharpest item and write it as flowing prose.

### Convert, not just read clean

Removing AI tells is the floor. The goal is to move a specific reader to a specific action. That reader is almost never in buying mode — they are scrolling or skimming in seconds. Be concrete, take a real stance, respect their attention.

**Precedence: goal > generic platform action > voice > everything else.** When a stated goal and a platform default conflict, serve the goal. Voice outranks generic conventions but never the hard length limit.

---

## Step 4 — Per-format specs

Generate all six. Apply the voice and engine rules above to each. Use only real specifics from the source.

---

### FORMAT 1: LinkedIn

**Length:** Aim for ~130 words. Hard ceiling: 220 words.

**Reader psychology:** A status-aware peer scrolling semi-distracted, allergic to being sold, sitting on a problem they will only act on when a trigger fires later. You are writing to be remembered at that future moment. What counts: dwell time, early comments, reshares, profile visits.

**Platform rules:**
- First line shows before "...see more" — it must stop the scroll alone. 4-9 words, stands by itself. Re-hook on line 2-3 with a small stakes-raise, not a restatement.
- One idea per line with real white space. A 4-9 word hook stands alone, then a 10-18 word line raises stakes, then the body moves in 1-2 line beats. Slam a 3-6 word reaction against a 20-word sentence.
- Lead with the actual point in a flat declarative voice with a real number, named tool, or moment in the hook itself.
- If a list is genuinely needed: exactly TWO sides that argue (old way vs. new way). Never three or more parallel label-lines.
- End on the strongest specific line, a real question that extends the idea, or nothing.
- Give zero-click value (the actual mechanism, free). Usefulness is the most durable trust signal.
- Comment-worthy ending: a real question or a stance worth defending.

**Cut:** "Excited to share / thrilled to announce / humbled and grateful"; broetry (one-line-per-paragraph staircase); engagement-bait CTAs; walls of text; no POV. Max one emoji, never as a bullet.

---

### FORMAT 2: X Post

**Length:** Aim for ~220 characters. Hard ceiling: 280 characters (platform limit — going over is impossible to post).

**Reader psychology:** Fast scroll, low patience, triaging the first few words for wit, a non-obvious insight, or a stance to push on. What counts: reposts (a line so well-said they borrow it as identity) and replies (an open stance to argue with) drive reach. Bookmarks reward a tight framework.

**Platform rules:**
- Produce exactly ONE tweet. No alternatives, no "Option A/B", no "---" separators, no commentary.
- Lead with the claim, no runway. First line IS the point.
- Claim gates: can you visualize it, can you falsify it, could nobody else say it? If a competitor could have posted it, cut it.
- Core claim in under 12 words with no qualifier, then a number, image, or named example.
- One whitespace break at most, used as a beat (setup, blank line, payoff).
- For reach: leave a stance to argue with. For a clean bookmark: close the loop fully.
- Straight quotes, no hashtags unless genuinely topical. End on the idea, not "Thoughts?"

**Cut:** "Unpopular opinion:" / "Hot take:" on consensus takes; "Let that sink in / Read that again"; rule-of-three comma dumps; stacked hustle fragments; fake-data hooks; emoji garnish.

---

### FORMAT 3: X Thread

**Length:** 4-7 tweets. Each individual tweet — counting its number prefix — must be 280 characters or fewer. Hard ceiling: 1,900 total characters.

**Reader psychology:** At tweet 1 they place a bet and re-decide at every tweet. They bookmark what's too valuable to read once. They follow when the thread predicts "more value like this." What counts: completion/retention, bookmarks, follows.

**Platform rules:**
- Tweet 1 does ~90% of the work: a specific promise or curiosity gap that also stands alone as a complete claim. Name the exact reader and exact payoff, with a number or scope. Never just a topic label ("A thread on X").
- Number tweets: 1/, 2/, 3/ etc.
- Each tweet carries exactly one beat (a number, an example, a step). One weak tweet is a permanent exit.
- End most tweets on an open loop so the next feels necessary.
- Close on ONE action: "follow for more on X" or "bookmark this". If a goal needs a real contact, place it in the final tweet.
- **Count every tweet's characters as you write.** If a beat runs over 280, split it and renumber.

**Cut:** "A thread:" / "Here's why" / "Let me explain:" cliffhangers; "Bookmark this / Follow for more / RT"; "I studied X for 1,000 hours so you don't have to"; filler tweets; five CTAs.

---

### FORMAT 4: Instagram

**Length:** Aim for ~35 words. Hard ceiling: 90 words.

**Reader psychology:** Visual-first, fast scroll, here to be entertained and to relate, not to solve a problem. The visual stops; the caption converts attention into a save, a send, a DM, or a comment. What counts most: sends and saves (drive reach), then DMs (highest intent), then comments.

**Platform rules:**
- First line (~5-10 words, before "...more" fold) earns the tap. Bold claim, a number, or a real question. No windup.
- Shorter is stronger. Aim near the target, not the ceiling.
- ONE CTA only. For reach: a recipient-named send-ask ("send this to the founder still on a 2014 site"). For leads: a comment-to-DM keyword. For reference posts: an explicit save-ask.
- Lead with relatability or a real behind-the-scenes truth, not corporate authority.
- One or two emoji max, only where they add real tone.
- Up to ~5 relevant hashtags.
- Rough, true, specific detail beats polished generic.

**Cut:** emoji at every clause; 20-hashtag dumps; interchangeable inspirational lines; "dive in / elevate / unlock"; multiple CTAs; LinkedIn-corporate voice.

---

### FORMAT 5: Long-form

**Length:** Aim for ~700 words. Hard ceiling: 1,100 words.

**Reader psychology:** Arrives by search (impatient, has a formed question), by subscription (expects payoff), or by social referral (no context). All skim in an F-pattern. The first screen is the whole battle. What counts: read-through, subscribes, shares, AI citation, booked calls.

**Platform rules:**
- Open on a striking, specific, falsifiable detail — a fact, a number, a dated scene. Not a thesis statement. Not "In today's fast-paced world..." The point arrives after the image.
- One named, specific example beats three generic ones. Every claim earns a concrete example.
- Vary rhythm hard: long explanatory sentence (20-35 words), then short verdict sentence (4-7 words) that snaps it shut. Isolate the key line on its own.
- Subheads are sentences that carry the claim, not one-word labels.
- Plain transitions (and, but, so, still) or none. Bold sparingly.
- Take one stance and defend it; add at least one real limitation or tradeoff.
- Surface real stats/sources from the material if they exist. If not, write `[NEED: stat]` — never fabricate.
- End on the payoff plus exactly ONE next step matched to the goal. Never restate the intro. Cut "In conclusion."

**Cut:** throat-clearing intros; buried lede; fluff; no spine; a clickbait gap you never close; wall of text with no skim layer.

---

### FORMAT 6: Cold Email

**Length:** Aim for ~85 words. Hard ceiling: 125 words.

**Reader psychology:** A ~2-second mobile scan running one test: "a human who knows me, or a blast?" If it smells like a template it's gone before the offer is read. Trust means "this person isn't wasting my time." Optimise for the reply, not the close.

**Platform rules:**
- This is a one-to-one letter. You are writing AS Adarsh (the sender) to ONE recipient. The source material is his offer, story, and facts.
- Never reference or compliment the sender's own brand/site/product as if it belonged to the recipient.
- **Subject line first, formatted as:** `Subject: [2-5 lowercase words]`. Tie to one concrete thing: the problem, a number, or the offer. Reads like a busy person typed it. Never "your website, [Company]", never a fabricated event.
- Open on the recipient's world: their problem or a sharp observation about their situation. Personalise ONLY with a real detail the source actually gives you. With none, open on the problem — never invent a personal reference.
- Middle: one idea or one concrete outcome in their terms (a real number from the source). Never a stacked list of value props.
- Ask gauges interest, answerable yes/no: "Worth a look?" / "Open to it, or am I off base?" Avoid the cold 30-minute calendar grab.
- Close on the ask and the real contact details from the source, copied verbatim. Do NOT convert a phone number into a wa.me or tel: link.
- Do NOT add a greeting or sign-off name you don't have. No "Hi [Name]", no `[NEED: sender name]`. Sign with "Adarsh" (his real name is always known). Email must read as complete and sendable.
- No em dashes in cold email. Clean Band 1.

**Cut:** "I hope this email finds you well"; "wanted to reach out / touching base"; "Please do not hesitate"; corporate value-speak; four even paragraphs; feature dumps; fake personalisation.

---

## Step 5 — Output format

Deliver all six formats in a single response, in this order, with clear headers and a horizontal rule between each:

```
## LinkedIn

[content]

---

## X Post

[content]

---

## X Thread

[content]

---

## Instagram

[content]

---

## Long-form

[content]

---

## Cold Email

[content]
```

No preamble before the first format. No commentary after the last. No "here's what I changed" notes. No alternatives or visible self-corrections. Just the six outputs.

If a specific is missing that a format genuinely requires (a real contact method for a goal CTA, a stat for long-form), write `[NEED: ...]` inline. Do not invent it. Do not write `[NEED:]` for optional scaffolding — omit that cleanly instead.

After all six, add one short line in plain text (not a header):

> *Word counts: LinkedIn ~X words | X post Xchars | Thread X tweets | Instagram ~X words | Long-form ~X words | Cold email ~X words*

---

## Pre-ship scan (run silently — never narrate iterations or show corrections)

This is a loop, not a one-pass check. For each of the six formats independently:

1. Run every checkbox below on the format.
2. If any box fails → rewrite only that format to fix the specific failure → re-run the full checklist on the rewritten format.
3. Cap at **1 fix pass per format**. If a box still fails after the fix pass, ship that format with an inline `[NEED: ...]` note explaining what could not be resolved — do not silently ship a known failure, and do not attempt a third pass.

Run this loop silently. Never show the iteration steps, corrections, or "here's what I changed" notes in the final output.

- [ ] No fabricated specifics — every name / number / outcome came from the source
- [ ] Register matches the platform band (no LinkedIn-TLDR furniture in an email; no email stiffness in a caption)
- [ ] Constant core present — long→short rhythm somewhere, real point, zero fluff
- [ ] No corporate-speak, no engagement bait, no hashtags on posts, no "excited to share"
- [ ] Not a caricature — 2-3 tics max, not all
- [ ] Tell scan passed — no banned words or phrases
- [ ] Length is within the hard ceiling for each format
- [ ] X post and each individual thread tweet ≤280 characters
- [ ] Cold email: no em dashes, signs with "Adarsh"
