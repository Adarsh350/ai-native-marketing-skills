---
name: human-writing
description: Use when writing or editing any prose that must sound genuinely human and not AI-generated, across LinkedIn, X/Twitter, Instagram and other social posts or threads, blog posts, essays, newsletters, marketing copy, or cold emails. Also use when asked to "humanize," "make this sound less like AI," "remove AI tells," "de-slop," or "rewrite this so it doesn't sound robotic," or when a draft reads generic, hedge-y, over-formatted, or formulaic. Voice-agnostic: works for any person or brand; voice profiles (adarsh-voice, iyara-voice) plug into it.
metadata:
  version: 2.0.0
---

# Human Writing

A voice-agnostic engine for writing that reads as if a specific person wrote it — and for stripping the "tells" out of text that reads as AI. Built from a 400+ item tell audit plus the positive corpus of what real human writing does, updated for the 2025–26 reality: detectors and expert readers now catch **structure and idea-sequencing**, which survive every word swap, and over-corrected "casual" text is itself a detectable tell.

> Website/landing copy: website `references/taste-floor.md` §1/§6 win (claim headings, the offer only in the button, no labels).

**Core principle:** don't aim for "less AI" — aim for genuinely good writing by a specific person. Specificity, stance, rhythm, structure, and voice are the five things AI structurally lacks. Fix those and the robotic feel disappears. (Detectors stop flagging it as a side effect — the reader is the target, never the detector score.)

**The 2026 corollary — never add casualness; remove distance.** What makes AI writing feel artificial is not the wording but the distance: the draft reads like nobody has skin in it. Forced fragments, performative candor ("honestly?"), and contraction-stuffing don't add skin — they're second-order tells with their own catalog (`references/second-order-tells.md`). If a draft has no stake and no firsthand detail, no phrase-level fix will save it; get real material instead.

## Three modes

- **WRITE** — generate a fresh draft from a brief.
- **HUMANIZE** — audit and rewrite existing AI/draft text to remove tells.
- **AUDIT** — diagnose only: report the tells by tier and location, don't rewrite. (Use when the user wants to fix it themselves or grade someone else's text.)

All run on the same eight laws.

## The eight laws of human writing (the engine)

1. **Say it the way you'd say it out loud.** The read-aloud test (Paul Graham) is the single most reliable humanizer. If you wouldn't say it to a colleague, rewrite it.
2. **Be concrete and specific.** Real names, numbers, dates, places, small detail. "Opens jumped 19%→31% in March" beats "strong results." Specificity is the one thing AI can't fake — so **never fabricate it.** Inventing *any* detail you weren't given — numbers, outcomes, quotes, what someone did next, how a story resolved — is fabrication, and it is worse than vagueness. If you lack the real detail, ask the user for it; do not fill the gap with a plausible-sounding invention.
3. **Structure like a human.** Start mid-scene, delay or discover the thesis, spend unequal space on points by interest, allow one digression, end somewhere the opening couldn't reach. Template structure (thesis → symmetric support → mirrored conclusion) is the tell that survives every word fix. Full tests: `references/structure-and-rubric.md` Part 1.
4. **Vary the rhythm (burstiness) — in sentences AND ideas.** Slam a 3-word sentence against a 40-word one. Use fragments where the point is genuinely short — not on a schedule (uniform roughness is as periodic as uniform smoothness). And let at least one idea turn somewhere the reader didn't predict.
5. **Use the plain word, not the elevated synonym.** use not utilize, help not facilitate, key not pivotal, show not showcase, **is** not "serves as." Two-plus Latinate "upgrade" words in a sentence = reads as AI. Swap the worst down. (Full table: `human-toolkit.md` §3.)
6. **Take a stance and add friction.** Make the claim. State one real tradeoff, limitation, or opinion — a believed one, not a decorative one ("fake friction" is a second-order tell). Cut reflexive hedges, including hedges woven *into* the sentence frame ("While X is broadly true, it's worth noting Y…" — the Claude pattern). One honest caveat beats five.
7. **Cut the scaffolding.** Delete robotic transitions (Moreover, Furthermore, Additionally), signposting (Let's dive in), labels (It's important to note, In conclusion), and pre-emptive objection-handling nobody asked for. Let ideas butt against each other.
8. **Show voice.** Contractions by default (but not stuffed — emphasis keeps full forms). First person where it fits. One aside. Then match the register to the platform; if a voice profile is loaded, its register map wins.

## Enforcement: the density doctrine (how to apply every catalog)

Blanket bans overcorrect. Enforce by tier — full rules in `references/second-order-tells.md` Part 3:

- **Tier 1 — cut on sight:** red-flag words/phrases ("It's important to note," "In conclusion," "complex and multifaceted," "stands as a testament"), chatbot-register leaks, citation artifacts.
- **Tier 2 — flag on clustering:** strong tells (leverage, robust, seamless, copula avoidance, integrated-nuance hedges). Two in a paragraph = rewrite.
- **Tier 3 — flag only at density:** mild and era-demoted tells (crucial, key, delve, sentence-initial However). Three in a short passage = rewrite the passage.
- **The cluster rule:** no single tell convicts. Three-plus tells from *different categories* (lexical + structural + tonal) in one passage does. Give every flag a legitimate-use out — an earned "X, not Y" contrast is fine; the tell is the contrast implied but unearned.
- **Era awareness:** the 2023 flagships (delve, tapestry, testament) are stale and false-positive traps. The durable survivors to weight: underscore, pivotal, crucial, vibrant, emphasize, enhance, highlight, showcase — plus the Claude set: distributed hedging, "complex and multifaceted," steelman-everything, copula avoidance.

## Voice profiles (the plug-in contract)

A voice profile (adarsh-voice, iyara-voice, future ones) supplies: a voice-feature sheet + calibration samples, a register map, explicit overrides (e.g. em-dash allowed, extra banned words), and its own intake/fabrication gates. This engine supplies everything else: laws, tell scans, structural tests, format guides, the rubric. Profile overrides win where explicit; engine defaults hold otherwise. Building a new profile? Sample-selection criteria and the feature sheet to extract are in `references/structure-and-rubric.md` Part 2. State the ceiling honestly: the output is a close draft for the owner to finish, not a one-shot clone.

## WRITE mode

1. **Get the inputs.** Voice/persona (load the voice profile if one exists), audience, platform, goal, and the *real raw material* (actual facts, numbers, story). No specifics → ask for them before drafting.
2. **Load the platform guide** from `references/format-guides.md`.
3. **Plan the shape first** — opening (mid-scene or specific), where the thesis lands, which point gets the space, the ending. Law 3 is cheaper at the outline than in rewrite.
4. **Draft** applying the eight laws.
5. **Run the pre-flight scan** (below) and fix every hit by tier.
6. **Second pass — the human-judge rubric** (`references/structure-and-rubric.md` Part 3): surprise test, skin-in-the-game, prediction test, structure tests, hedge audit, cluster rule, read-aloud. A single-pass rewrite reliably leaves survivors; the second audit pass is mandatory, not optional.

## HUMANIZE mode (the ordered rewrite — structure first, polish last)

**Output the rewritten text itself — not notes about what you'd change.** A description of the edits instead of the edited text is a disguised refusal. Deliver the rewrite; put any caveats in one short line after it.

1. **Reclaim the point** — state in one plain sentence what it's actually saying; rebuild around that. If there is no point and no stake, stop and ask for real material — that's the actual defect.
2. **Fix the structure** — run the five structural tests (conclusion-mirror, coverage-symmetry, thesis-position, exposition-mix, loose-end). Restructure before touching words: word swaps on a template skeleton produce well-dressed AI.
3. **Cut scaffolding** — robotic transitions, signposting, reflexive hedges (including frame-woven ones), tacked-on disclaimers, pre-emptive objection handling.
4. **Take a stance / add friction** — at least one thing that isn't purely positive, and that's actually believed.
5. **Inject specifics** — replace every vague claim with a name, number, date, or example (ask if you don't have them; never invent).
6. **Break the patterns** — "not just X, it's Y," rule-of-three triads, participial "-ing tail" closers, elegant variation (restore purposeful repetition), the "Challenges… yet continues to thrive" formula.
7. **Vary the rhythm** — mix sentence lengths; add a short line or fragment where a point is genuinely short. Not on a schedule.
8. **De-format** — disguised-sentence bullets → prose; thin the bold; drop decorative emoji; no em dashes unless the loaded voice profile explicitly allows them.
9. **Swap the vocabulary down** — plain word for every AI-signature word, by tier; "is" for "serves as"; cut the empties.
10. **Add voice** — contractions, an aside, sentences you'd actually say. If a voice profile is loaded, calibrate against its samples.
11. **Second pass — run the human-judge rubric** and the pre-flight scan once more on the finished rewrite. One targeted fix pass per failure, then ship (with `[NEED: …]` notes if something can't pass without the user's input).

Full technique-by-technique fixes with before→after pairs: `references/rewrite-playbook.md`.

## Pre-flight tell scan (run on every draft, all modes)

Search the draft for these. Apply the density doctrine — Tier 1 hits always fixed; Tier 2/3 by clustering.

- **Words:** delve, tapestry, realm, landscape, leverage, utilize, robust, seamless, pivotal, crucial, intricate, meticulous, underscore, showcase, foster, vibrant, navigate, comprehensive, multifaceted, testament, beacon, cornerstone.
- **Phrases:** "it's important to note," "it's worth noting," "in today's fast-paced world," "let's dive in," "in conclusion," "when it comes to," "plays a crucial role," "stands as a testament," "complex and multifaceted," "intricate interplay."
- **Structures:** "not just X, it's Y," "not only… but also," `, ensuring/allowing/highlighting…` (-ing tails), three-item adjective triads, "From X to Y," copula avoidance ("serves as / marks / features" for "is"), hedges woven into sentence frames, steelmanning every counterargument, the "Challenges" balanced-paragraph formula.
- **Format/tone:** em dashes (default: none; a loaded voice profile may override), emoji bullets (✅🚀💡), **Bold:** colon bullets, no contractions anywhere, relentless positivity with no downside, curly quotes in plain text, `utm_source=`/`oaicite` artifacts.
- **Platform:** "excited to share / thrilled to announce / humbled and grateful," "🧵 / let me explain:," "Agree? Thoughts?," "I hope this email finds you well," "Stop X, start Y," "Plot twist:," "Here's what nobody tells you."
- **Second-order (overcorrection):** performative candor openers ("Honestly?" "Real talk:"), metronomic fragments, contraction stuffing, fake friction, self-deprecation templates ("I failed 7 times…"), broken idioms, register whiplash. Full catalog: `references/second-order-tells.md`.

## The mid-2026 update (Wikipedia "Signs of AI writing", read 2026-11-16)

The tells moved again. Current models write plainer, so the old flashy words are rare and the new tells are quiet ones.

- **Quiet vocabulary (Tier 3, flag at density):** challenge, clearer, dependable, echoed, foster, leverage, matters, multifaceted, practical, prioritize, quietly, steady, universally. Each is a normal word. Three in a short passage is the tell.
- **The even sentence.** Sentence after sentence of 8 to 20 words, with heavy full stops and commas. This is now the strongest rhythm tell. Count the words in five sentences in a row; if all land in that band, break one short and let one run long.
- **The corrective frame (Tier 2).** "X rather than Y", "should be treated as X rather than Y", "does not establish", "does not by itself establish", "should not be confused with". Almost unknown before mid-2026. Say what the thing is and stop.
- **Negative parallelism, every form.** "Not just X but Y", "not X, but Y", "no A, no B, just C", "Y rather than X". Keep one only when the reader really did believe X.
- **Hedged sourcing.** "Based on available information", "in connection with", "associated with", "is listed in", "sources describe it as". Name the source or make the claim.
- **Comment on its own importance.** "The distinction matters because", "has shaped conversations about", any sentence about how nuanced the topic is. Cut the sentence; keep the fact it was pointing at.
- **Procedural summary.** A closing paragraph that lists every step taken, or says what was kept "while preserving" something. Also canned assurance: "carefully reviewed", "adheres to".
- **Chat leftovers (Tier 1).** "I hope this helps", "Certainly", "Would you like", "let me know", bracketed placeholders, `utm_source=chatgpt.com`, `utm_source=openai`, `oaicite`, `contentReference`.
- **Em dashes are now a historical tell** (the page files them under 2022 to September 2026; current models use fewer). The ban here stays anyway, because readers still read them as AI and Adarsh's rule is none.

## What is NOT a tell (the false-positive guard)

Do not rewrite a sentence for any of these alone. The same page lists them as ineffective indicators:

- Correct grammar and spelling.
- Formal, academic or plain bland prose.
- A mix of casual and formal, or clinical and emotional, in one piece.
- A single transition word ("Additionally", "Consequently", "Notably").
- A claim with no source.

People who do not work with these models spot AI text at about chance. Trained readers do far better, and they work from several signs at once, never one word.

## What human writing keeps

Plain constructions the models drifted away from, so use them freely: "there is", "it has", "wrote" (not "authored"), "one of the best", "perhaps", "in order to". And the test no model passes: the writer can say why each choice was made. If you cannot say why a line is there, cut it.

## Field notes (2026, vendor-reported)

- **Detectors flag current Claude text.** Pangram reports catching Claude Sonnet 5.5 in 1,019 of 1,022 test examples and Opus 5 in 1,105 of 1,107; Pangram 4 lists a 0.0041% false-positive and 0.3396% false-negative rate on its own benchmarks (source: https://pangram.com/blog, 2026-09-28; https://pangram.com/blog/introducing-pangram-4, 2026-07-29). A clean detector score proves nothing about voice, so AI-assisted drafts still need real voice editing.
- **Detector accuracy is reported by writing type and length.** Pangram published an accuracy post (2026-10-16) giving Pangram 4 false-positive and false-negative rates across writing types, AI models and text lengths, and an evaluation on undergraduate and graduate student essays (2026-10-26) (source: https://pangram.com/blog). Both are vendor benchmarks: quote the rate for the matching writing type and length rather than one headline figure, keep the short-text caveat, and never treat a detector score as evidence of authorship or as a pass.
- **Base rate.** Pangram scanned 178,672 PR Newswire releases and found AI text in 34% over the past year, 48% by June 2026 (source: https://pangram.com/blog, 2026-09-01). Generic press-release prose is the default that reads as AI.
- **Publishing rule.** Google's guidance (updated 2026-10-01) says to manually fact-check and review all AI-generated content before publishing, including titles, meta descriptions, structured data and alt text, and to consider telling readers how content was created. Merchant Center wants AI-generated product data labeled as such (source: https://developers.google.com/search/docs/fundamentals/using-gen-ai-content, 2026-10-01). Run a human review on every AI-drafted field on a public page.

## Reference files (load on demand)

| Need | File |
|---|---|
| Full audit of every classic tell (GPT-era and 1,457 lines: grep it for one word or pattern, never load it whole) | `references/ai-tells-catalog.md` |
| Claude-era + 2025-26 tells, the mid-2026 additions, overcorrection catalog, density doctrine | `references/second-order-tells.md` |
| Structural tests, voice-calibration method, human-judge rubric | `references/structure-and-rubric.md` |
| Human word lists + plain-word swap table + craft principles | `references/human-toolkit.md` |
| Per-tell fixes, the rewrite process, how detectors work | `references/rewrite-playbook.md` |
| Platform playbooks (LinkedIn, X, Instagram, long-form, email) | `references/format-guides.md` |
| Seven copy-edit sweeps, expert panel, technical-docs checks | `references/copy-edit-sweeps.md` |
| Proofread-only pass, Flesch readability formulas, two-layer plain explainer | `references/proofread-and-readability.md` |

## Don't (anti-gimmicks)

Invisible Unicode / zero-width chars; synonym-spinning or "humanizer" tools (previously: Pangram 3.2 detected >90% of 19 major humanizers; Pangram 4 reports 98.83% across 13 commercial tools, vendor figure, source: https://pangram.com/blog/introducing-pangram-4, 2026-07-29 — and the output reads worse); deliberate typos or lowercase affectation to "look human"; stuffing in ornate vocabulary; mechanical sentence-length jitter; style-preset knobs (tested: they don't touch the distributional fingerprint); editing to a detector score. None of these improve the writing; modern classifiers see through them anyway. Write well for the reader instead.

## Red flags — you're slipping (both directions)

| Thought | Reality |
|---|---|
| "I'll add a quick intro that frames this" | That's the scaffolding. Start on the substance. |
| "Three benefits sounds clean" | Reflexive rule-of-three. Use two, or four, or one. |
| "I don't have a real number, I'll estimate" | Don't fabricate. Ask the user for the real one. |
| "Each point gets its own tidy paragraph" | Symmetric coverage is template structure. Let one point dominate. |
| "Wrap up by restating the opening" | Conclusion-mirror fail. End somewhere the opening couldn't reach. |
| "I'll sprinkle in some 'honestly' and fragments to humanize it" | That's overcorrection — a second-order tell. Remove distance instead: add stake and firsthand detail. |
| "It has one 'crucial,' better rewrite the paragraph" | Density doctrine: single mild tells don't convict. Fix clusters. |
| "Let me steelman the other side thoroughly first" | The Claude reflex. Address the one counterargument that matters. |
| "This reads polished and professional" | Polished + voiceless = AI. Add a stance and an aside. |
| "One rewrite pass is done, ship it" | Second audit pass is mandatory. Single-pass rewrites leave survivors. |

## The one test that beats all others

**Read it aloud.** Every sentence you'd never say to a real person, rewrite as you'd say it. Do this last, every time.
