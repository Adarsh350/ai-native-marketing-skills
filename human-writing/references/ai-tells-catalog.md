# The Comprehensive AI Writing Tells Catalog

The most detailed audit of AI writing "tells" and "slop" reported across the internet, assembled from peer-reviewed corpus studies (Kobak et al., *Science Advances* 2025; Liang et al. / Stanford), Wikipedia's *Signs of AI Writing* project, AI-detector vendors (GPTZero, Originality.ai, Pangram, Copyleaks, Turnitin), and the wider practitioner discourse (Reddit, Hacker News, r/LinkedInLunatics, writing and SEO blogs). Full source URLs are listed at the end of each layer.

This is the reference half of the **human-writing** skill. For the positive corpus (what humans do, the word lists, the plain-word swaps) see `human-toolkit.md`. For how to fix each tell see `rewrite-playbook.md`. For platform playbooks see `format-guides.md`.

## How to read this catalog

A single tell is weak evidence. Good human writers use any one of these now and then. **AI betrays itself by clustering** — five or six of these stacked in one short passage. Weight the diagnosis by how many co-occur. And remember: the inventory **drifts by model generation** (see Temporal Drift in Layer 1), so treat the word lists as living, not fixed.

## The four layers

1. **Lexical layer** — single words AI overuses (~195 words, tiered and quantified by frequency studies).
2. **Phrase layer** — multi-word expressions: transitions, hedges, openers, closers, signposting, filler (150+ phrases).
3. **Structural layer** — sentence constructions, paragraph shapes, rhythm/burstiness, document structure (24 tells).
4. **Tone, format & platform-slop layer** — tone/rhetoric, punctuation/typography, formatting, and platform-specific slop for LinkedIn, X/Twitter, Instagram, email, and blogs (55 tells).

Total: **400+ distinct tells** across the four layers.


---

# LAYER 1 — LEXICAL (single words AI overuses)

# AI Writing Tells — Lexical Layer: Single Words AI/LLMs Overuse

**Scope:** individual vocabulary words (verbs, adjectives, nouns, adverbs) that signal machine-generated text. Multi-word phrases are out of scope (covered in another layer).

**Compiled:** June 2026. Sources span peer-reviewed corpus studies (Kobak et al. / Science Advances; Liang et al. / Stanford), Wikipedia's *Signs of AI Writing* project, AI-detector vendors (GPTZero, Originality.ai, Pangram), and writing/SEO catalogs. Full URL list at the bottom.

---

## How to read this document

**Signal-strength tiers** (the column "Tier"):

- **RED-FLAG** — a documented huge frequency spike or an iconic, near-unmistakable tell. If it appears in flat business/web prose, assume AI until proven otherwise. (e.g. *delve, tapestry, underscore, showcase, realm, beacon*.)
- **STRONG** — listed consistently across multiple independent sources, but still plausible in genuine expert prose. Overuse, clustering, or formulaic placement is the giveaway. (e.g. *leverage, robust, seamless, pivotal, intricate, foster*.)
- **MILD** — genuinely common English words that LLMs merely over-represent. One instance is harmless; three per paragraph is a tell. (e.g. *crucial, key, significant, important, enhance*.)

**Counting note:** the catalogue is deduped **by lemma**. *delve / delves / delving* is one entry; common inflections are noted in-line. Total unique lemmas catalogued: **~195** (verbs ~60 + adjectives ~55 + nouns ~50 + adverbs ~30; see per-section subtotals).

**Critical caveat — the inventory drifts over time.** The signature words are not stable. *Delve* was the 2023–early-2024 flagship tell and then **dropped off sharply through 2025**. Current (GPT-4o / GPT-5 era) tells skew toward *showcasing, highlighting, enhance, emphasizing*. A static 2023 word list is itself a blind spot. See the **Temporal Drift** section.

---

## 1. VERBS (the single largest category)

In the Kobak et al. PubMed study, **66% of the excess "style" words were verbs** — by far the dominant part of speech. This is the highest-value category to police.

### 1a. Red-flag verbs

| Word | Why it signals AI | Human alternative / note |
|---|---|---|
| **delve** (delves, delving) | The single most famous tell. Kobak: frequency ratio **r ≈ 28** in 2024 PubMed abstracts vs. pre-LLM baseline — i.e. ~28× more common. | dig into, look at, examine, study |
| **underscore** (underscores) | Kobak **r ≈ 13.8**. Near-zero in casual human prose; LLMs use it to mean "emphasize." | show, stress, point to, highlight (sparingly) |
| **showcase** (showcasing) | Kobak **r ≈ 10.7**; GPTZero ~20× more frequent in AI text. The signature GPT-4o-era verb. | show, present, display, feature |
| **leverage** | Corporate-speak LLMs default to for "use." Flagged by virtually every list. | use, apply, draw on |
| **harness** | Grandiose stand-in for "use/control." | use, tap, channel |
| **utilize** | Inflated form of plain "use"; classic AI puffery. | use |
| **foster** (fostering) | Wikipedia's mid-2024→2025 list flags it; vague "encourage/cause." | encourage, help, build, support |
| **embark** | "Embark on a journey" framing; almost never spontaneous human word choice. | start, begin |
| **unleash** | Marketing hyperbole LLMs love. | release, let loose, enable |
| **unlock** | "Unlock the potential/power of…" — formulaic. | open up, enable, reveal |

### 1b. Strong verbs

| Word | Why it signals AI | Human alternative / note |
|---|---|---|
| **navigate** | Used metaphorically for any difficulty ("navigate challenges"). | handle, deal with, work through |
| **garner** | Kobak/Wikipedia 2023–24 list; fancy "get/attract." | get, gather, earn, attract |
| **streamline** | Business filler for "simplify." | simplify, speed up |
| **facilitate** | Bureaucratic "help/enable." | help, ease, run |
| **elevate** | "Elevate your brand/experience." | raise, improve, lift |
| **empower** | Motivational filler. | enable, let, equip |
| **cultivate** | Ornate "grow/build." | build, grow, develop |
| **spearhead** | Inflated "lead." | lead, head |
| **boast** (boasts) | LLMs write "the city boasts…"; odd for inanimate subjects. | has, features, offers |
| **highlight** (highlighting) | GPT-5-era favorite; overused for "point out." | point out, note, show |
| **emphasize** (emphasizing) | Persistent across all GPT eras (current-era tell). | stress, focus on |
| **underpin** (underpins) | Academic-flavored "support." | support, back |
| **align** (aligns, align with) | GPTZero ~16× more frequent; "aligns with our values." | match, fit, agree with |
| **enhance** (enhancing) | One of Kobak's 10 hand-picked markers; current-era tell. | improve, boost, add to |
| **illuminate** | Ornate "explain/show." | explain, clarify, show |
| **resonate** | "This resonates with audiences." | connect, ring true, land |
| **transform** | "Transform the way you…" | change, reshape |
| **unveil** | Launch-speak for "reveal/show." | reveal, show, launch |
| **bolster** (bolstered) | Kobak/Wikipedia both eras; "strengthen." | strengthen, back up, boost |
| **exhibit** (exhibited) | One of Kobak's 10 markers. | show, display |

### 1c. Mild / supporting verbs (over-represented, individually harmless)

| Word | Note |
|---|---|
| optimize | "optimize workflows" — fine in tech, overused everywhere else |
| maximize | inflated "increase" |
| explore | "let's explore" openers |
| foster | (see strong) |
| thrive | "help businesses thrive" |
| strive | "we strive to…" |
| tailor | "tailored to your needs" |
| glean | fancy "get/extract" |
| grasp | "grasp the concept" |
| hinder | "hinder progress" |
| promote | over-used filler |
| recognize | hedging filler |
| shed (light) | "shed light on" |
| serve | "serves as a testament" |
| stand (as) | "stands as a beacon" |
| represent | "represents a shift" |
| reflect | "reflects the importance of" |
| symbolize (symbolizing) | metaphor inflation |
| contribute (contributing) | vague causal filler |
| shape (shaping) | "shaping the future" |
| maintain | "maintains a commitment" |
| offer (offers) | "offers a glimpse" |
| feature (features) | inanimate-subject filler |
| remark (remarked) | GPTZero ~18× (attribution verb in bios) |
| surpass (surpassing) | GPTZero ~12× |
| impact (impacting) | GPTZero ~11×; verbing "impact" |

**Verb subtotal:** ~60 lemmas.

---

## 2. ADJECTIVES

Kobak et al.: **18% of excess style words were adjectives** — the second-largest POS. Liang et al. (Stanford, *peer-reviews* study, arXiv 2403.07183) quantified per-word fold-increases in AI-modified text: **meticulous 34.7×, intricate 11.2×, commendable 9.8×**. The "Mapping" study (2404.01268 / Nature Human Behaviour) names *pivotal, intricate, realm, showcasing* among the top LLM-preferred words.

### 2a. Red-flag adjectives

| Word | Why it signals AI | Human alternative / note |
|---|---|---|
| **intricate** (intricacies) | Liang peer-reviews study: **11.2× more frequent** in AI-modified text; "intricate interplay/details." | complex, detailed, fine |
| **pivotal** | A top LLM-preferred adjective (Liang); "pivotal role/moment." | key, central, major |
| **multifaceted** | Almost exclusively AI; "multifaceted nature/challenge." | many-sided, complex, varied |
| **robust** | The flagship AI adjective for "strong/solid." | strong, solid, reliable |
| **seamless** | "Seamless integration/experience." | smooth, easy, clean |
| **vibrant** | Wikipedia flags across all eras; "vibrant community." | lively, bright, busy |
| **cutting-edge** | Marketing cliché. | new, advanced, modern |
| **transformative** | "Transformative impact/journey." | major, big, game-changing (sparingly) |
| **unparalleled** | Hyperbolic "best/unmatched." | unmatched, top, leading |

### 2b. Strong adjectives

| Word | Why it signals AI | Human alternative / note |
|---|---|---|
| **comprehensive** | One of Kobak's 10 markers; "comprehensive overview." | full, complete, thorough, broad |
| **nuanced** | "A nuanced understanding." | subtle, careful, detailed |
| **holistic** | "Holistic approach." | whole, complete, all-round |
| **meticulous** (meticulously) | Liang peer-reviews study: **34.7× more frequent** in AI-modified text — the single largest documented adjective jump; "meticulously crafted." | careful, thorough, precise |
| **profound** | "Profound impact/implications." | deep, big, major |
| **paramount** | "Of paramount importance." | most important, top, critical |
| **dynamic** | "Dynamic landscape/environment." | changing, active, fast-moving |
| **innovative** | Buzzword for "new." | new, fresh, original |
| **groundbreaking** | Hyperbole for "new/important." | new, major, first |
| **invaluable** | "Invaluable insights." | useful, valuable, key |
| **commendable** | Liang peer-reviews study: **9.8× more frequent** in AI-modified text; "a commendable effort." | good, solid, praiseworthy |
| **noteworthy** | "It is noteworthy that…" | notable, worth noting |
| **notable** | One of Kobak's 10 markers. | well-known, important |
| **versatile** | Liang top-100 AI adjective; "versatile tool." | flexible, adaptable |
| **rich** | "A rich tapestry/history." | full, deep, detailed |
| **enduring** | Wikipedia both eras; "enduring legacy." | lasting, long-term |
| **renowned** | Bio/tourism filler; "renowned for." | well-known, famous |
| **bustling** | "Bustling metropolis/market." | busy, lively, crowded |

### 2c. Mild adjectives (over-represented)

| Word | Note |
|---|---|
| crucial | Kobak frequency gap **δ ≈ 0.037** — high; "a crucial role." |
| vital | "vital importance" |
| key | "key takeaways" — heavily over-used |
| significant | one of the most over-represented; "a significant impact" |
| essential | filler emphasis |
| critical | "critical to success" |
| fundamental | "fundamental shift" |
| valuable | Wikipedia 2023–24; "valuable insights" |
| substantial | inflated "big" |
| considerable | inflated "a lot" |
| remarkable | "a remarkable feat" |
| impactful | corporate filler |
| scalable | tech buzzword |
| sustainable | buzzword |
| strategic | "strategic approach" |
| seamless | (see red-flag) |
| adept | "adept at" |
| agile | buzzword |
| deep | "deep dive" adjacent |
| core | "core competencies" |
| captivating | "a captivating story" |
| esteemed | bio filler |
| exemplary | "exemplary service" |
| potent | Liang top-100 AI adjective |
| fresh / ingenious | Liang top-100 AI adjectives |
| relentless | "relentless pursuit" |
| state-of-the-art | hyphenate buzzword |
| ever-evolving / ever-changing | "ever-evolving landscape" |

**Adjective subtotal:** ~55 lemmas.

---

## 3. NOUNS

The "borrowed grandeur" category — ornate metaphors LLMs reach for to dress up flat subjects. Forbes/editors: *"if the word 'tapestry' appears, it was generated by ChatGPT."*

### 3a. Red-flag nouns

| Word | Why it signals AI | Human alternative / note |
|---|---|---|
| **tapestry** | The most iconic AI noun. "A rich tapestry of…" — near-zero legitimate use in flat prose. | mix, blend, range, web |
| **realm** | "In the realm of…" instead of "in the field of." | field, area, world, space |
| **landscape** | Wikipedia all eras; "the evolving landscape of…" | field, market, scene |
| **beacon** | "A beacon of hope/innovation." | symbol, leader, model |
| **testament** | Kobak/Wikipedia; "a testament to…" | proof, sign, evidence |
| **cornerstone** | "The cornerstone of…" | basis, foundation, key part |
| **paradigm** | "Paradigm shift." | model, approach, framework |
| **synergy** (synergies) | Consultant-speak. | teamwork, fit, combined effect |

### 3b. Strong nouns

| Word | Why it signals AI | Human alternative / note |
|---|---|---|
| **plethora** | Fancy "a lot of." | lots of, many, plenty |
| **myriad** | "A myriad of options." | many, countless |
| **journey** | Originality.ai flags it; "your journey to…" | process, path, experience |
| **ecosystem** | Metaphor for any group/system. | network, system, community |
| **framework** | "A robust framework for…" | structure, plan, system, model |
| **interplay** | Kobak/Wikipedia; "the interplay between." | interaction, relationship |
| **insight** (insights) | One of Kobak's 10 markers; "actionable insights." | finding, point, lesson, takeaway |
| **nuance** | "The nuance here is…" | subtlety, detail, fine point |
| **landscape** | (see red-flag) |
| **array** | "A vast array of." | range, set, variety |
| **intersection** | "At the intersection of." | meeting point, overlap, mix |
| **odyssey / voyage / foray** | journey-metaphor cluster. | trip, attempt, venture |
| **labyrinth / mosaic / symphony / kaleidoscope / cacophony** | ornate metaphor cluster for "complex/varied/noisy." | maze, mix, blend, noise |
| **linchpin / bedrock** | "the bedrock of." | base, key part, foundation |
| **treasure / treasure trove** | "a treasure trove of." | rich source, store |

### 3c. Mild nouns (over-represented)

| Word | Note |
|---|---|
| potential | Kobak frequency gap **δ ≈ 0.052** — the single highest-gap word; "unlock the potential" |
| findings | Kobak **δ ≈ 0.041** (academic register) |
| legacy | "left a lasting legacy" |
| commitment | "unwavering commitment" |
| importance / significance | "the importance of" |
| heritage / identity | bio/tourism filler |
| role | "plays a crucial role" |
| moment | "a pivotal moment" |
| challenge (challenges) | "navigate challenges" |
| prospect (prospects) | "future prospects" |
| domain | "in this domain" |
| complexity (complexities) | "the complexities of" |
| expertise | "leverage our expertise" |
| optimization / integration / efficiency | tech filler nouns |
| stakeholder (stakeholders) | corporate filler |
| roadmap / milestone / touchpoint | business jargon |
| game-changer | (borderline phrase; included as compound) |

**Noun subtotal:** ~50 lemmas.

---

## 4. ADVERBS & INTENSIFIERS

LLMs lean on intensifiers to *sound* authoritative without adding substance. Detector data cited: *undoubtedly* appears in ~25% of AI texts vs. ~5% of human texts; a 2025 analysis of 500 LinkedIn posts found AI posts averaged ~3 intensifiers per paragraph.

### 4a. Strong adverbs/intensifiers

| Word | Why it signals AI | Human alternative / note |
|---|---|---|
| **meticulously** | "Meticulously crafted/designed." | carefully, by hand |
| **seamlessly** | "Integrates seamlessly." | smoothly, easily |
| **notably** | One of Kobak's 10 markers; flat emphasis. | (often: just delete) |
| **significantly** | Vague magnitude filler. | a lot, greatly, by X% |
| **undoubtedly** | False confidence; ~25% of AI texts. | (delete) |
| **arguably** | Hedge that adds nothing. | (delete or take a stance) |
| **importantly** / **notably** | "Importantly, …" sentence openers. | (delete) |
| **undeniably** | False-confidence twin of undoubtedly. | (delete) |

### 4b. Mild adverbs / transitions (over-represented)

| Word | Note |
|---|---|
| additionally | Kobak marker; over-used connective |
| moreover | stilted formal transition |
| furthermore | stilted formal transition |
| consequently | over-used connective |
| thus / therefore / hence | formal-register filler |
| accordingly | bureaucratic |
| ultimately | "ultimately, …" closer |
| essentially / fundamentally | hedging filler |
| particularly | one of Kobak's 10 markers |
| specifically / namely | filler |
| certainly / indeed | confidence filler |
| generally / typically | hedge |
| subsequently / initially | sequence filler |
| nonetheless / however | over-used contrast |
| holistically / synergistically | buzzword-adverbs |
| tragically | GPTZero ~11× (bio/obituary register) |
| deeply | "deeply rooted/committed" |

**Adverb subtotal:** ~30 lemmas.

---

## 5. TEMPORAL DRIFT (the era axis — critical context)

Per Wikipedia's *Signs of AI Writing* project, the signature words **change with model generations**. Policing the wrong era's list is itself a failure mode.

| Era / model | Signature single words |
|---|---|
| **2023 – mid-2024 (GPT-4)** | additionally, boasts, bolstered, crucial, **delve**, emphasizing, enduring, garner, intricate, interplay, key, landscape, meticulous, pivotal, underscore, tapestry, testament, valuable, vibrant |
| **mid-2024 – mid-2025 (GPT-4o)** | align with, bolstered, crucial, emphasizing, enhance, enduring, fostering, highlighting, pivotal, **showcasing**, underscore, vibrant |
| **mid-2025 onward (GPT-5)** | emphasizing, enhance, highlighting, showcasing |

**Takeaway:** *delve* peaked then collapsed; the durable survivors across all eras are **underscore, pivotal, crucial, vibrant, emphasize, enhance, highlight, showcase**. Weight those most heavily in any "write like a human" rule set.

---

## 6. KEY QUANTITATIVE FINDINGS (for citation)

- **delve / delves** — frequency ratio **r ≈ 28×** in 2024 PubMed abstracts vs. pre-LLM expectation (Kobak et al., *Science Advances* 2025; the v1 preprint reported r ≈ 25.2).
- **underscores r ≈ 13.8**, **showcasing r ≈ 10.7** (Kobak et al., published version).
- Highest frequency-**gap** words (δ = excess share of all abstracts): **potential δ ≈ 0.052**, **findings δ ≈ 0.041**, **crucial δ ≈ 0.037**.
- **66% of excess words were verbs; 18% were adjectives** (Kobak et al.).
- **≥10% of 2024 PubMed abstracts** were LLM-processed (lower bound), reaching **~30%** in some sub-corpora.
- Kobak: **~379 excess style words** identified in 2024 (v3); Liang et al. ("Mapping" study) independently flag **pivotal, intricate, showcasing, realm** as top markers.
- **Adjective fold-increases in AI-modified ICLR/conference peer reviews** (Liang et al., "Monitoring AI-Modified Content," arXiv 2403.07183): **meticulous 34.7×, intricate 11.2×, commendable 9.8×**. The paper's Supplementary Table 2 lists the top 100 disproportionately-used adjectives.
- **undoubtedly**: ~25% of AI texts vs. ~5% of human texts (detector data via SyncWin).
- GPTZero relative-frequency multipliers (single words): showcasing ~20×, remarked ~18×, aligns ~16×, surpassing ~12×, tragically ~11×, impacting ~11×.
- Originality.ai (10.7M-word analysis) caveat: the most *frequent* AI words (which, such, more, create, their, example) are generic and **not** reliable solo classifiers — over-representation matters more than raw frequency.

---

## 7. WHY THIS HAPPENS (1-paragraph mechanism)

LLMs are trained to produce statistically "safe," formally-registered words and reward signals (RLHF) push toward polished, hedged, emphatic prose. Two hypotheses for the specific vocabulary: (1) **register bias** — academic/marketing/Wikipedia-heavy training data over-represents formal style words; (2) the **RLHF-rater dialect** hypothesis (widely discussed, not proven) — human feedback raters drawn from regions where words like *delve* are more common in formal English may have amplified those preferences into the model's "voice."

---

## Sources

- Wikipedia — Signs of AI writing: https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- Kobak, González-Márquez, Horvát, Lause — "Delving into LLM-assisted writing in biomedical publications through excess vocabulary" (Science Advances, published version): https://pmc.ncbi.nlm.nih.gov/articles/PMC12219543/
- Kobak et al. — arXiv preprint v1 ("Delving into ChatGPT usage in academic writing through excess vocabulary"): https://arxiv.org/html/2406.07016v1
- Kobak et al. — arXiv abstract page: https://arxiv.org/abs/2406.07016
- Liang et al. (Stanford) — "Mapping the Increasing Use of LLMs in Scientific Papers": https://arxiv.org/abs/2404.01268
- Liang et al. (Stanford) — "Monitoring AI-Modified Content at Scale: ChatGPT on AI Conference Peer Reviews" (source of meticulous 34.7× / intricate 11.2× / commendable 9.8×): https://arxiv.org/html/2403.07183v1
- Liang et al. — Nature Human Behaviour version ("Quantifying large language model usage in scientific papers"): https://www.nature.com/articles/s41562-025-02273-8
- GPTZero — Top 10 Most Common Words Used by AI: https://gptzero.me/news/most-common-ai-vocabulary/
- GPTZero — AI vocabulary tool: https://gptzero.me/ai-vocabulary
- Originality.AI — Most Commonly Used ChatGPT Words & Phrases: https://originality.ai/blog/can-humans-detect-chatgpt
- Originality.AI — Most Obvious ChatGPT AI Sayings: https://originality.ai/blog/obvious-chatgpt-sayings
- Pangram Labs — Walking Through AI's Most Overused Phrases: https://www.pangram.com/blog/walking-through-ai-phrases
- Surfer SEO — How to Avoid AI Detection in Writing (2026): https://surferseo.com/blog/avoid-ai-detection/
- Embryo — A list of words that AI over-uses: https://embryo.com/blog/list-words-ai-overuses/
- Undetectable.ai — The Ultimate List of Common AI Words and Their Uses: https://undetectable.ai/blog/common-ai-words/
- Walter Writes AI — Most Common ChatGPT Words to Avoid in 2026: https://walterwrites.ai/most-common-chatgpt-words-to-avoid/
- Quotable Copy — 60 AI Buzzwords to Ditch: https://quotablecopy.com/ai-vocabulary/
- Beutler Ink — How to Spot AI Writing (Wikipedia summary): https://www.beutlerink.com/blog/how-to-spot-ai-writing
- SyncWin — Top Overused AI Vocabulary to Avoid: https://syncwin.com/overused-generative-ai-vocabulary/
- FlowingData — Signs of AI writing on Wikipedia: https://flowingdata.com/2025/10/20/signs-of-ai-writing-on-wikipedia/
- Matthew Vollmer (Substack) — A Field Guide to AI Tells: https://matthewvollmer.substack.com/p/i-asked-the-machine-to-tell-on-itself
- Ruben (Substack) — "Ban. (delve)": https://ruben.substack.com/p/delve


---

# LAYER 2 — PHRASES (multi-word expressions AI overuses)

# AI Writing Tells: Multi-Word Phrases & Expressions

**Scope:** Multi-word phrases and expressions that AI/LLMs overuse — filler phrases, transitions, openers, closers, hedges, and signposting. (Single-word tells are in Layer 1.)

**Method:** 13+ web searches and 11 primary-source fetches across Wikipedia's "Signs of AI writing", the Kobak et al. excess-vocabulary study, AI detectors (GPTZero, Originality.ai), writing/SEO blogs (Surfer, Content Beta, Hyacinth, The Writing King), and primary Reddit/Hacker News threads. Full URL list in **Sources** at the end.

**Severity rubric:**
- **RED-FLAG** = instant AI smell. Careful humans almost never write it cold. Cut on sight.
- **MILD** = humans do use it, but AI massively over-uses it. Keep sparingly; delete if it appears more than once or twice per piece.

**The single biggest meta-tell:** mechanical *frequency and density*. Many of these phrases are individually fine. What screams "machine" is one transition opening every paragraph, a hedge before every claim, and a wrap-up at the end of every section. The human fix is almost always **cut it and start with the actual content.**

---

## 1. TRANSITIONS

AI front-loads paragraphs with formal connective tissue. Humans more often let logic carry between sentences, or use shorter/looser connectors ("So," "But," "And," "Then"). The tell is using the *formal register* version, *sentence-initial*, *repeatedly*.

| Phrase | Why it signals AI | Human fix | Severity |
|---|---|---|---|
| Moreover, | Stacked formal additive; rare in natural speech, common in LLM paragraph-stacking | Cut, or use "Also" / "And" / just continue | MILD |
| Furthermore, | Same additive register; flagged by Wikipedia as "awkward overuse" | Cut, or "On top of that" | MILD |
| Additionally, | Sentence-initial "Additionally" is on Wikipedia's AI-vocabulary list | Cut, or "Also" | MILD |
| In addition, | Bureaucratic additive; AI leans on it to glue list items | Cut, or "Plus" | MILD |
| Consequently, | Formal causal connector overused vs. human "So" | "So" / "That's why" | MILD |
| As a result, | Overused causal; appears far more in LLM output than human prose | "So" / name the result | MILD |
| Notably, | Editorializing signpost that tells the reader something matters instead of showing it | Cut; let the fact stand | MILD |
| Importantly, | Same "I'll tell you what's important" tic | Cut | MILD |
| That said, | AI's favorite pivot; balanced-take reflex | "But" / "Still" | MILD |
| That being said, | Wordier variant of the same pivot | "But" / "Even so" | MILD |
| With that being said, | Even wordier; pure throat-clearing | Cut entirely | RED-FLAG |
| Having said that, | Same pivot, formal register | "But" | MILD |
| On the other hand, | Signals the obligatory both-sides paragraph | Name the actual counterpoint | MILD |
| On the contrary, | Stiff contrastive | "Actually" / "No —" | MILD |
| In contrast, | Formal contrastive overused for paragraph balance | "But" / "Unlike X" | MILD |
| However, | The single most over-deployed AI pivot when used sentence-initially every time | Use mid-sentence "but," or cut | MILD |
| Indeed, | Affirmation filler that adds nothing | Cut | MILD |
| In fact, | Often precedes a non-surprising "fact" | Cut unless genuinely correcting | MILD |
| To that end, | Corporate connective | "So" / "For that" | MILD |
| In light of this, | Formal causal throat-clear | "Given that" / "So" | MILD |
| In the same vein, | Stiff "similarly" | "Likewise" / "Similarly" | MILD |
| By the same token, | Archaic-formal additive | "Likewise" | MILD |
| All things considered, | Wrap-up flavored connective | Cut | MILD |
| With that in mind, | Sets up a directive; AI transition glue | Cut, or "So" | MILD |
| Moving on, / Moving on to, | Explicit verbal signposting of structure | Cut; just move on | MILD |
| As mentioned earlier, / As previously stated, / As noted earlier, | AI's self-referential callback; humans rarely flag their own repetition | Cut | MILD |
| It's not X — it's Y / It's not just X, it's Y | Negative parallelism; called the #1 AI tell; measured in ~6% of ChatGPT messages | Make one direct claim | RED-FLAG |
| Not only ... but also ... | Symmetric construction AI defaults to for "depth" | Split into two plain sentences | RED-FLAG |
| While X is true, Y is also important | Balanced clause that avoids commitment | Pick a side and say it | RED-FLAG |
| Whether you're a beginner or an expert, | Catch-all symmetrical opener that commits to nothing | Name your actual reader | RED-FLAG |

---

## 2. HEDGES — "NOTE / WORTH" FAMILY

These tell the reader something is important rather than just stating it. The hedge itself is filler; the content after it is the real sentence. Nearly all can be deleted with zero loss.

| Phrase | Why it signals AI | Human fix | Severity |
|---|---|---|---|
| It's important to note that | Canonical AI hedge; flagged by virtually every detector list | Delete; state the fact directly | RED-FLAG |
| It is important to note that | Formal variant, same tell | Delete | RED-FLAG |
| It's worth noting that | Twin of the above; pure preamble | Delete | RED-FLAG |
| It is worth mentioning that | Same throat-clearing | Delete | RED-FLAG |
| It's worth mentioning | Same | Delete | RED-FLAG |
| It's important to remember that | Hedge + mild condescension | Delete | RED-FLAG |
| It's important to consider | Sets up obligatory caveat | Delete; just say the consideration | MILD |
| Keep in mind that | Softened directive AI loves | Delete, or imperative ("Remember:") | MILD |
| It's crucial to understand that | "Crucial" + hedge double-tell | Delete | RED-FLAG |
| It is crucial to | Inflated stakes-setting | "You need to" / state it plainly | MILD |
| Needless to say, | Self-contradicting filler — if needless, don't say it | Delete | RED-FLAG |
| It goes without saying that | Same self-contradiction | Delete | RED-FLAG |
| It is no secret that | Faux-confiding preamble | Delete | RED-FLAG |
| Make no mistake, | Manufactured emphasis | Delete | MILD |
| Rest assured, | Customer-service reassurance tone | Delete | MILD |
| It's understandable that | RLHF "artificial friendliness" tell | Delete | MILD |
| It could be argued that | Non-committal academic hedge | Take the position, or cut | MILD |
| It is widely regarded as | Vague attribution hedge | Cite who, or cut | MILD |
| Generally speaking, | Blanket qualifier that dilutes claims | Cut or be specific | MILD |
| It is often said that | Vague-source hedge | Cite the source, or cut | MILD |
| Some would argue that | Phantom-opponent hedge | Name who argues it, or cut | MILD |

---

## 3. OPENERS / BOILERPLATE INTROS

Two flavors: (a) chatbot conversational openers (assistant register), and (b) grandiose essay openers ("In the [adjective] landscape of..."). Both are dead giveaways.

### 3a. Chatbot conversational openers

| Phrase | Why it signals AI | Human fix | Severity |
|---|---|---|---|
| Certainly! | Stock assistant acknowledgment before answering | Just answer | RED-FLAG |
| Of course! | Same eager-to-please opener | Just answer | RED-FLAG |
| Absolutely! | Same; flagged by Originality.ai as obvious | Just answer | RED-FLAG |
| Great question! | Flattery preamble; humans rarely praise the question first | Just answer | RED-FLAG |
| That's a great question! | Longer variant of the same tic | Just answer | RED-FLAG |
| I'd be happy to help | Service-desk register | Just help | RED-FLAG |
| I'd be happy to | Same | Just do it | RED-FLAG |
| Sure, here's | Filler acknowledgment | Cut "Sure, here's" | MILD |
| I understand where you're coming from | Therapist-mode validation opener | Cut | RED-FLAG |
| You're right to push back on that | Forced reassurance when challenged | Defend or concede on merits | RED-FLAG |
| You're not imagining it / You're not alone | "Therapist mode" validation | Cut | RED-FLAG |
| As a large language model, | Self-identification leak | Cut entirely | RED-FLAG |
| As an AI, / Based on my training data, | Same self-reference leak | Cut entirely | RED-FLAG |

### 3b. Grandiose essay openers

| Phrase | Why it signals AI | Human fix | Severity |
|---|---|---|---|
| In today's fast-paced world, | The archetypal AI blog opener; on every avoid-list | Cut; open with a specific fact | RED-FLAG |
| In today's digital age, | Same template, swapped adjective | Cut | RED-FLAG |
| In today's modern age, / In today's era, | Same | Cut | RED-FLAG |
| In the ever-evolving landscape of, | Empty grandeur; name the actual change instead | State the specific change | RED-FLAG |
| In the (rapidly) evolving world of, | Same template | Cut | RED-FLAG |
| In the realm of, | Pseudo-literary scene-setter | "In [topic]," or cut | RED-FLAG |
| In the world of, | Vague domain-setter | Name the domain plainly | RED-FLAG |
| In an era where, / In an era characterized by, | Grandiose time-setting | Cut | RED-FLAG |
| In a world where, | Movie-trailer opener | Cut | RED-FLAG |
| When it comes to, | AI's universal topic-introducer; massively overused | Delete; start with the subject | RED-FLAG |
| Welcome to our comprehensive guide, | Boilerplate guide intro | Cut | RED-FLAG |
| Picture this: / Imagine this: / Imagine a world | Forced engagement hook | Cut or make it concrete | MILD |
| Ever wondered, | Rhetorical-question hook | Ask a real, specific question | MILD |
| First and foremost, | Stiff list-opener | "First," or cut | MILD |
| Before we begin, / Before we dive in, | Throat-clearing preamble | Cut | MILD |
| Firstly, secondly, lastly | Over-formal enumeration | "First / Then / Finally" or just write it | MILD |

---

## 4. CLOSERS / WRAP-UPS

AI compulsively summarizes what it just said and signs off politely. Humans usually end on a point, an implication, or a call to action — not a recap.

| Phrase | Why it signals AI | Human fix | Severity |
|---|---|---|---|
| In conclusion, | The textbook AI closer; flagged everywhere | Cut; end on your last real point | RED-FLAG |
| In summary, | Recap reflex | Cut | RED-FLAG |
| To summarize, / To sum up, | Same | Cut | RED-FLAG |
| To wrap things up, / To wrap up, | Casual variant, same recap reflex | Cut | RED-FLAG |
| Overall, | Soft summary opener for the final paragraph | Cut | MILD |
| Ultimately, | AI's favorite "profound closer"; appears with unnatural regularity | Cut | MILD |
| In essence, / Essentially, | Pseudo-distillation that restates | Cut | MILD |
| At the end of the day, | Cliché wrap-up; tells nothing | Cut | RED-FLAG |
| The bottom line is, | Faux-decisive summary | State the bottom line without the label | MILD |
| The key takeaway is, | Explicit "here's what to remember" | Cut; the takeaway should be obvious | MILD |
| All in all, | Recap connective | Cut | MILD |
| In the grand scheme of things, | Inflated perspective-closer | Cut | RED-FLAG |
| As we have explored, / As we've seen, | Self-referential recap | Cut | MILD |
| It is clear that, | Asserts a conclusion the reader should reach themselves | Cut; show why it's clear | MILD |
| I hope this helps! | Chatbot sign-off | Cut | RED-FLAG |
| I hope you found this helpful | Same | Cut | RED-FLAG |
| Feel free to reach out | Service-desk closer | Cut, or give a specific next step | RED-FLAG |
| Feel free to, | Permission-granting filler | Just give the instruction | MILD |
| If you have any questions, don't hesitate to ask | Boilerplate support sign-off | Cut | RED-FLAG |
| Remember that, / Remember, | Patronizing recap-imperative | Cut | MILD |
| Happy [verb-ing]! (e.g. Happy coding!) | Chipper auto sign-off | Cut | MILD |

---

## 5. SIGNPOSTING / ENGAGEMENT

Phrases that announce what the writer is about to do, or manufacture excitement. The "let's [verb]" family and the hype-hook family are among the most recognizable AI tics on the internet.

| Phrase | Why it signals AI | Human fix | Severity |
|---|---|---|---|
| Let's dive in / Let's dive into | The flagship lazy-prompt tell; called "the hallmark" of AI intros | Cut; just start | RED-FLAG |
| Let's delve into | "Delve" + signpost; double red flag | Cut | RED-FLAG |
| Let's explore | Soft signpost overused as a section opener | Cut | RED-FLAG |
| Let's take a look / Let's take a closer look | Tour-guide signposting | Cut; show the thing | MILD |
| Let's break it down / Here's the breakdown | Announces structure instead of using it | Cut; just break it down | MILD |
| Let's get started | Filler before the actual start | Cut | MILD |
| Buckle up | Manufactured excitement; obvious when every post uses it | Cut | RED-FLAG |
| Without further ado, | Ironic stalling — it IS further ado | Cut | RED-FLAG |
| Here's the thing: | Faux-confiding pivot AI overuses | Cut; make the point | MILD |
| Here's the deal: / Here's the truth: | Same faux-confiding hook | Cut | MILD |
| But here's the kicker | Hype reveal phrase; top Reddit-flagged tell | Cut; just state it | RED-FLAG |
| And the best part? | Same hype-reveal family | Cut | RED-FLAG |
| And here's the part most people miss | Same; manufactured insider tone | Cut | RED-FLAG |
| That's only half the story | Cliffhanger hype | Cut | MILD |
| And wait, the fun doesn't stop there | Infomercial register | Cut | RED-FLAG |
| Why does this matter? | Self-posed rhetorical signpost | Cut; just explain why | MILD |
| Are you ready to go deeper? | Forced engagement prompt | Cut | RED-FLAG |
| And honestly? | Fake-candor sentence starter usually followed by something unremarkable | Cut | RED-FLAG |
| Real talk: | Affected authenticity marker | Cut | MILD |
| Stay tuned | Broadcast filler | Cut | MILD |
| Now, let's [verb] | Transitional signpost glue | Cut | MILD |
| I'm going to state this as clearly as possible | Verbose self-signpost; then over-explains | Just state it | RED-FLAG |
| Look no further than | Ad-copy signpost | Cut | MILD |

---

## 6. FILLER CONNECTORS & STOCK COLLOCATIONS

Multi-word collocations AI reaches for as "safe" phrasing — they sound substantive but carry little specific meaning. Many surged measurably in post-2022 writing (Kobak et al.).

| Phrase | Why it signals AI | Human fix | Severity |
|---|---|---|---|
| in terms of | Vague relator AI uses to avoid committing to a relationship | Name the actual relationship; usually cut | MILD |
| plays a crucial role in | Inflated significance collocation; textbook AI | "matters for" / state the specific effect | RED-FLAG |
| plays a vital role in | Same template | Same | RED-FLAG |
| plays a pivotal role in | Same; "pivotal" is core AI vocabulary | Same | RED-FLAG |
| plays a significant / key role in | Same family | Same | MILD |
| a wide range of | Quantity vagueness; avoids naming specifics | List the actual items | MILD |
| a variety of | Same vagueness | List the items | MILD |
| a myriad of | Inflated "many"; literary affectation | "many" or a number | RED-FLAG |
| a plethora of | Same inflated "many" | "many" / "lots of" | RED-FLAG |
| a multitude of | Same | "many" | MILD |
| a host of | Same vague-quantity family | "many" / list them | MILD |
| a treasure trove of | Ad-copy abundance cliché | Name what's in it | RED-FLAG |
| an array of / a diverse array of | Vague-quantity collocation | List specifics | MILD |
| navigate the complexities of | Empty "deal with hard thing" phrase | State the specific difficulty | RED-FLAG |
| navigating the (complex) landscape of | Same + "landscape" tell | Name the actual terrain | RED-FLAG |
| stand the test of time | Cliché durability claim | Say how long / why it lasts | RED-FLAG |
| the key takeaway | Explicit "what to remember" label | Cut the label | MILD |
| gain valuable insights | Vague benefit collocation | Name the specific insight | RED-FLAG |
| valuable insights | "Valuable" is core AI vocabulary; empty benefit | Name the insight | MILD |
| foster a sense of | Soft "create a feeling" collocation; "foster" is AI vocab | "build" / "create," + specifics | RED-FLAG |
| foster a culture of | Corporate variant | Be specific | MILD |
| a deeper understanding | Vague depth claim | Name what you understand | MILD |
| a comprehensive understanding / a comprehensive guide | "Comprehensive" puffery | Cut "comprehensive" | MILD |
| the intricate interplay between | "Intricate" + "interplay," both AI vocab | "how X and Y interact" | RED-FLAG |
| stands as a testament to | Editorializing significance cliché; Wikipedia-flagged | State the evidence directly | RED-FLAG |
| serves as a testament to | Same | Same | RED-FLAG |
| a testament to | Shorter variant, same tell | Cut; show the proof | RED-FLAG |
| stands as a cornerstone of | Same significance-inflation family | Be concrete | RED-FLAG |
| serves as a / stands as a | Copula-avoidance ("is" → "serves as"); Wikipedia-flagged | Use "is" | MILD |
| shed light on | Cliché "explain/reveal" | "explain" / "show" | MILD |
| pave the way for | Cliché "enable" | "led to" / "enabled" | MILD |
| unlock the potential of / unlock the power of | Ad-copy "enable" cliché | State the concrete capability | RED-FLAG |
| harness the power of | Same | "use" + specifics | RED-FLAG |
| embark on a journey | Travel-metaphor cliché | "start" | RED-FLAG |
| not a destination but a journey | Motivational-poster cliché | Cut | RED-FLAG |
| in the heart of | Travel-brochure locator; Wikipedia-flagged promo | Name the actual location | MILD |
| nestled in / nestled between | Same brochure register | "in" / "between" | MILD |
| at the forefront of | Vague leadership claim | Cite the specific lead | MILD |
| revolutionize the way | Hype-verb collocation | State the actual change | RED-FLAG |
| game-changer / it's a game-changer | Overused impact cliché | Describe the actual impact | MILD |
| more than ever before | Empty intensifier | Cut | MILD |
| when it comes down to it | Wordy "ultimately" | Cut | MILD |
| to put this into perspective | Setup filler | Just give the comparison | MILD |
| at its core | Pseudo-distillation filler | Cut | MILD |
| in many ways | Vague hedge-quantifier | Cut or be specific | MILD |
| from X to Y (sweeping range, e.g. "from startups to enterprises") | Faux-comprehensive range cliché | Name the real scope | MILD |

---

## QUICK REFERENCE — THE WORST OFFENDERS (cut on sight)

1. **It's important to note that** — pure preamble; deletes with zero loss
2. **In conclusion,** — recaps what the reader just read
3. **Let's dive in** — the flagship lazy-AI signpost
4. **In today's fast-paced world,** — the archetypal AI essay opener
5. **It's not just X, it's Y** — the #1 statistically-measured negative-parallelism tell
6. **stands as a testament to** — empty significance-inflation
7. **Certainly! / Great question!** — chatbot acknowledgment leak
8. **plays a crucial role in** — inflated, content-free significance
9. **navigate the complexities of** — vagueness dressed as depth
10. **I hope this helps!** — service-desk sign-off

---

## Sources

- Wikipedia: Signs of AI writing — https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- Wikipedia: WikiProject AI Cleanup — https://en.m.wikipedia.org/wiki/Wikipedia:WikiProject_AI_Cleanup
- Wikipedia talk: Signs of AI writing — https://en.wikipedia.org/wiki/Wikipedia_talk:Signs_of_AI_writing
- NPR — Wikipedia editors publish guide to detect AI entries — https://www.npr.org/2025/09/04/nx-s1-5519267/wikipedia-editors-publish-new-guide-to-help-readers-detect-entries-written-by-ai
- The Decoder — How to spot AI writing, per Wikipedia editors — https://the-decoder.com/heres-how-to-spot-ai-writing-according-to-wikipedia-editors/
- Kobak et al., "Delving into LLM-assisted writing in biomedical publications through excess vocabulary" (arXiv 2406.07016) — https://arxiv.org/abs/2406.07016
- Science Advances version of the Kobak study — https://www.science.org/doi/10.1126/sciadv.adt3813
- Hackaday summary of the excess-vocabulary study — https://hackaday.com/2024/06/22/uncovering-chatgpt-usage-in-academic-papers-through-excess-vocabulary/
- Alston Antony — 300+ ChatGPT Overused Words (2026) — https://alstonantony.com/seo-strategy/chatgpt-overused/
- Content Beta — List of 300+ AI Words, Phrases and Sentences to Avoid (2026) — https://www.contentbeta.com/blog/list-of-words-overused-by-ai/
- The Writing King — 50 Phrases That Make Writing Look AI-Generated — https://thewritingking.com/ai-writing-phrases-you-should-avoid/
- Hyacinth.ai — How to Spot AI-Written Content: 42 Phrases Bots Can't Resist — https://hyacinth.ai/spot-ai-written-content-phrases/
- Olivia Cal — How to Spot AI Writing Tells: 17 Examples + AI Words Blacklist 2026 — https://www.oliviacal.com/post/ai-writing-tells
- Originality.ai — What Are The Most Obvious ChatGPT AI Sayings? — https://originality.ai/blog/obvious-chatgpt-sayings
- GPTZero — Top 10 Most Common Words Used by AI — https://gptzero.me/news/most-common-ai-vocabulary/
- Grammarly — Common AI Words and Phrases — https://www.grammarly.com/blog/ai/common-ai-words/
- Embryo — A list of words that AI over-uses — https://embryo.com/blog/list-words-ai-overuses/
- Tyla — ChatGPT user shares 9 'giveaway' signs of AI writing — https://www.tyla.com/life/life-hacks/chatgpt-ai-signs-em-dash-phrases-251817-20260128
- Decrypt — The 5 Biggest 'Tells' That Something Was Written By AI — https://decrypt.co/348923/5-biggest-tells-something-written-ai
- Ihor Chyshkala — LLM Tropes: Exposing the Bland Soul of AI Writing — https://chyshkala.com/blog/llm-tropes-exposing-the-bland-soul-of-ai-writing-and-how-to-hack-it
- Hacker News — Wikipedia: Signs of AI Writing (discussion) — https://news.ycombinator.com/item?id=44700558
- Hacker News — "tropes.md" / on stylistic AI tells (discussion) — https://news.ycombinator.com/item?id=47673595
- iMEdD Lab — How AI-generated prose diverges from human writing — https://lab.imedd.org/en/how-ai-generated-prose-diverges-from-human-writing-and-why-it-matters/
- Plus AI — The most overused ChatGPT words — https://plusai.com/blog/the-most-overused-chatgpt-words
- eesel AI — Prompts that make AI write like a human — https://www.eesel.ai/blog/prompts-that-make-ai-write-like-a-human
- FlowingData — Signs of AI writing on Wikipedia — https://flowingdata.com/2025/10/20/signs-of-ai-writing-on-wikipedia/


---

# LAYER 3 — STRUCTURE (sentence / paragraph / rhythm / document)

# AI Writing Tells: Syntactic, Structural & Rhythm Patterns

**Scope:** the SENTENCE constructions, PARAGRAPH shapes, RHYTHM, and DOCUMENT structures that give away AI text. This is the *architecture* of the prose, not the vocabulary (individual words/phrases are covered in other layers).

**How to use this for a "write like a human" skill:** Every tell below has (1) a name, (2) a concrete AI-sounding example, (3) why it reads as AI, and (4) the human fix, usually with a rewrite. The fixes matter more than the diagnoses — the goal is to *generate* human prose, not just detect machine prose.

**One meta-principle up front (the whole file in one sentence):** AI prose is *too balanced, too even, and too complete.* It reaches for symmetric sentence skeletons, fills every paragraph to the same length, resolves every section with a wrap-up, and never leaves a thought half-finished or a rhythm jagged. Human writing is lumpy. Aim for lumpy.

A note on detectability (from Pangram Labs): the statistical signals below (especially low burstiness) are *weakening* as a detection method because newer LLMs deliberately mix sentence lengths. But that does not make them bad *writing* advice. These patterns still read as AI to a human eye even when they fool a classifier. Write for the human reader, not the detector.

---

## PART 1 — SENTENCE-LEVEL CONSTRUCTIONS

### Tell 1. Negation–antithesis: "It's not X, it's Y" / "not just X, but Y"
**The single most-cited structural tell.** Multiple sources call this *the* biggest giveaway that text was machine-generated.

**AI example:**
> "This policy is not just inefficient, it is dangerous."
> "It's not about the features, it's about the experience."
> "This isn't a setback — it's an opportunity."

**Why it reads as AI:** The construction *sounds* like a turn in the argument — a hard-won reframe — even when no real turn has happened. It is "balance-by-template": cheap scaffolding that sounds organized and emphatic without requiring genuine reasoning. The model reaches for it because it encodes the structure as a marker of "expert communication," and the skeleton is trivially easy to assemble. The tell is not that humans never use antithesis — they do — it's the *relentlessness*: paragraph after paragraph of perfectly calibrated contrasts. The Fortune analysis found this phrase in 208 corporate shareholder letters in 2025 (up from 49 in 2023), including Coca-Cola, Microsoft, McKinsey, Cisco, and Accenture — a measurable explosion tracking LLM adoption.

**Human fix:** State the claim directly. Drop the discarded half.
> AI: "It's not about working harder, it's about working smarter."
> Human: "Work smarter. Hours don't scale; leverage does."

Use real antithesis *once*, where there's a genuine contrast — then move on. If you can delete the "not X" half and lose nothing, it was decoration.

### Tell 2. "Not only X, but also Y"
A close cousin of Tell 1 — additive instead of corrective, equally formulaic.

**AI example:**
> "This choice of language is not only dismissive but also unnecessarily harsh."
> "The tool is not only fast but also remarkably intuitive."

**Why it reads as AI:** It's a fixed lexical bundle that inflates a simple "and" into a rhetorical event. The "but also" promises escalation that the content rarely delivers.

**Human fix:** Use "and," or split into two sentences with different weights.
> Human: "The tool is fast. It's also the most intuitive thing I've used this year."

### Tell 3. Rule of three / tricolon overuse
AI defaults to triads everywhere — three adjectives, three-item lists, three parallel phrases — because three feels comprehensive and rhythmically resolved.

**AI example:**
> "...raising philosophical questions about identity, authenticity, and what it means to 'live on.'"
> "It's fast, reliable, and easy to use."
> "From the bustling streets to the quiet cafés to the hidden alleys..."

**Why it reads as AI:** Wikipedia's AI-Cleanup project names this explicitly: LLMs overuse the rule of three, "from adjective-adjective-adjective to short-phrase, short-phrase, and short-phrase," to *make superficial analyses appear more comprehensive*. The third item is frequently filler ("...and more," "...and what it means") — padding to hit the triad. A document where nearly every list has exactly three items is a strong signal.

**Human fix:** Vary list length deliberately — use two, or four, or one. Make the third item earn its place or cut it.
> AI: "It's fast, reliable, and easy to use."
> Human: "It's fast and it never crashes." (two — and now believable)

### Tell 4. "From X to Y" sweeping-range construction
The "covers-the-whole-spectrum" move that signals breadth without committing to specifics.

**AI example:**
> "From startups to enterprises, our platform scales to fit your needs."
> "From healthcare to finance to education, AI is transforming every industry."
> "From the smallest detail to the grandest vision..."

**Why it reads as AI:** It manufactures false comprehensiveness — by naming two endpoints it implies it has covered everything between, while saying nothing concrete. It pairs naturally with the tricolon ("from A to B to C"). It's the prose equivalent of a stock photo of a diverse boardroom.

**Human fix:** Name the actual case you mean, or give a real range with a real reason.
> AI: "From startups to enterprises, we help everyone grow."
> Human: "We mostly work with Series A teams — companies big enough to have a revenue problem, small enough to fix it fast."

### Tell 5. Participial-phrase closers (the "-ing tail")
Sentences that end with a trailing present-participle clause editorializing about what just happened: `, ensuring...`, `, allowing...`, `, making it...`, `, highlighting...`, `, reflecting...`, `, paving the way for...`, `, fostering...`, `, contributing to...`.

**AI example:**
> "The city invested heavily in its port, contributing to the socio-economic development of the region."
> "The update streamlines the dashboard, allowing users to find settings faster, enhancing overall usability."
> "She released the album independently, paving the way for a new generation of artists."

**Why it reads as AI:** Wikipedia flags these "-ing phrase endings" as a marker of *superficial analysis* — the tail attaches a vague significance-claim, "often with vague attributions to third parties," tacking importance onto a fact without evidence. It's a reflex: the model finishes a clause, then appends a participle to gesture at consequence. Stacking two in one sentence (",...allowing..., enhancing...") is an especially loud tell.

**Human fix:** Cut the tail, or promote it to its own sentence with a concrete consequence.
> AI: "The update streamlines the dashboard, allowing users to find settings faster."
> Human: "The update streamlines the dashboard. Settings that used to take four clicks now take one."

### Tell 6. Em-dash mid-sentence insertions (the appositive aside)
Frequent em-dashes setting off explanatory asides — `the result — and this is key — is...`. The most famous AI meme-tell, but the *most contested* as a standalone signal.

**AI example:**
> "The model — trained on billions of tokens — produces fluent, human-like text."
> "Not a career, not a body of work, not sustained relevance — just an algorithmic moment."

**Why it reads as AI:** ChatGPT leans on em-dashes to insert appositives and create rhythm at a rate above typical human prose; the pattern became notorious enough on Reddit/LinkedIn (since ~Oct 2024) to be a cultural shorthand. The tell is so strong and the association so ingrained that any em dash now reads as AI regardless of intent.

**Human fix:** Ban the em-dash entirely. Use a comma, parentheses, or a separate sentence instead. There is no safe "by ear" usage — the reader's ear now flags it.
> Human: "The model produces fluent text. It was trained on billions of tokens, which is exactly the problem."

### Tell 7. "Whether ... or ..." parallel hedge
A symmetric construction that gestures at covering both cases.

**AI example:**
> "Whether you're a seasoned developer or just starting out, this guide has you covered."
> "Whether scaling up or winding down, the principles remain the same."

**Why it reads as AI:** Like "from X to Y," it fakes universality through symmetry. It's a template for sounding inclusive while making no specific claim, and it almost always precedes a generic payoff ("...this guide has you covered").

**Human fix:** Pick the reader you're actually writing for and talk to them.
> Human: "If you've shipped before, skip to section 3. If this is your first deploy, start here."

### Tell 8. Balanced / symmetrical sentence pairs
Two clauses of near-identical length and grammatical shape, mirrored across a pivot.

**AI example:**
> "The technology empowers creators, and it challenges institutions."
> "It promises freedom while it demands discipline."

**Why it reads as AI:** Parallelism is prized precisely *because* it's predictable, repetitive, and symmetric — which is exactly why over-applied parallelism reads as machine-made. Human writers break symmetry; AI maintains it. When every compound sentence has two perfectly weighted halves, the cadence becomes hypnotic and inhuman.

**Human fix:** Deliberately unbalance. Make one clause much shorter, or fragment the second half.
> AI: "It promises freedom while it demands discipline."
> Human: "It promises freedom. Then it asks for everything."

### Tell 9. Inflated compound sentences with perfectly parallel clauses
Long sentences built from multiple grammatically identical chunks, each polished to the same shine.

**AI example:**
> "The initiative aims to reduce waste, improve efficiency, lower costs, and enhance the customer experience across all touchpoints."

**Why it reads as AI:** Every verb phrase is the same shape (verb + abstract noun). It's a tricolon stretched to four with no rhythmic variation — the syntactic equivalent of a metronome. Combined with abstract nouns ("efficiency," "experience"), it's pure scaffolding.

**Human fix:** Break it. Keep one or two concrete items; cut the abstractions.
> Human: "The initiative has one goal: stop throwing away product. Last quarter we binned eleven tons of it."

### Tell 10. The rhetorical-question fragment + answer
"The result? More people are X." A question fragment immediately answered.

**AI example:**
> "The result? Faster onboarding and happier teams."
> "Why does this matter? Because attention is the only currency left."

**Why it reads as AI:** It's a punchy-sounding transition the model uses to fake conversational energy. In moderation it's a fine human device; AI deploys it on a schedule, often to open consecutive paragraphs.

**Human fix:** Use sparingly (once per piece, not once per section). Often the answer alone is stronger without the staged question.

---

## PART 2 — PARAGRAPH-LEVEL PATTERNS

### Tell 11. Uniform paragraph length
Every paragraph is roughly the same size — typically 3–5 lines, the "medium" default.

**Why it reads as AI:** Human writing has dramatically uneven paragraphs: a six-line argument followed by a one-line gut-punch followed by a sprawling two-hundred-word digression. AI regresses to the mean. A document where you could measure the paragraphs with a ruler and they'd all match is a structural tell, independent of content.

**Human fix:** Let paragraph length follow thought-weight, not a template. Drop a one-sentence paragraph for emphasis. Let an important idea sprawl. Vary it as much as you vary sentence length (see Tell 14).

### Tell 12. The identical paragraph shape (topic sentence + 2 supports + wrap)
Every paragraph follows the same internal blueprint: topic sentence → two supporting sentences → a concluding/transition sentence. The schoolroom paragraph, repeated.

**AI example (shape, abstracted):**
> "[Claim sentence.] [Supporting detail.] [Second supporting detail.] [Wrap sentence restating the claim slightly differently.]"

**Why it reads as AI:** It's the five-paragraph-essay mind applied to every paragraph. The giveaway is the *wrap sentence* — paragraphs that close themselves off with a mini-restatement ("This demonstrates the importance of...") rather than ending on the last real point and trusting the reader to keep moving. Human paragraphs often end mid-thought and hand off to the next.

**Human fix:** Kill the wrap sentence. End the paragraph on its strongest concrete detail. Let some paragraphs open with the detail and arrive at the claim, or never state the claim at all.

### Tell 13. "Despite its X, Y faces challenges" — the challenges-and-prospects paragraph
A specific Wikipedia-documented paragraph formula, especially in articles about places/companies.

**AI example:**
> "Despite its industrial prosperity, Korattur faces several challenges, including infrastructure strain and environmental concerns. With ongoing initiatives and community involvement, the area continues to thrive as a dynamic hub."

**Why it reads as AI:** It's a content-free balance machine: acknowledge a positive, pivot to vague "challenges," resolve with a vaguely upbeat assessment or "ongoing initiatives." It manufactures a sense of nuance and a happy ending without naming a single specific.

**Human fix:** Name the actual challenge, with a number or a name, and don't force a reassuring resolution.
> Human: "The factories made Korattur rich and the air unbreathable. The lake has been declared dead twice since 2010."

---

## PART 3 — RHYTHM & BURSTINESS

This is the deepest structural tell, so the two governing metrics are defined precisely below.

### Perplexity — precise definition
**Perplexity** measures how *surprised* a language model is by a sequence of tokens — how predictable the next word is given the previous ones.

- **Formula:** `perplexity = exp(cross-entropy)`, where cross-entropy is the mean negative log-probability the model assigns to each actual token:
  `PPL = exp( -(1/N) · Σ log p(tokenᵢ | token₁...tokenᵢ₋₁) )`
- **Interpretation (rough bands from detector implementations):**
  - **Low PPL (~5–15):** the model could easily predict each word → predictable → **AI-like.**
  - **High PPL (~60–150+):** unexpected word choices → **human-like.** (GPTZero's heuristic: perplexity above ~85 is "more likely than not" human.)
- **Why AI is low-perplexity:** "Hi there, I am an AI ___" → the model overwhelmingly expects "assistant" (low PPL). A human might write "potato" (high PPL). Over hundreds of words these probabilities compound into a clear signal.

### Burstiness — precise definition
**Burstiness** measures how much perplexity *varies across the document* — the spread of the per-sentence perplexity scores.

- **Formula:** the standard deviation (or variance) of per-sentence perplexity, often normalized by the mean: `burstiness = std(sentence_PPLs) / mean(sentence_PPLs)`.
- **Interpretation:**
  - **Low burstiness:** uniform predictability sentence-to-sentence → **AI** (the "AI-print": a consistent level of AI-likeness throughout).
  - **High burstiness:** predictability swings up and down → **human.** Humans, constrained by short-term memory and mood, naturally alternate surprising and ordinary sentences.
- **Combined signal:** low PPL + low burstiness = strong AI indicator; high PPL + high burstiness = strong human indicator. (These two metrics form the first/statistical layer of detectors like GPTZero, ZeroGPT, and Originality.ai.)

### Tell 14. Low burstiness / uniform sentence length (the metronome)
The rhythm tell. AI sentences cluster around the same length and the same syntactic shape, producing a flat, even, predictable cadence with no short punchy sentences breaking up the long ones.

**AI example (notice every sentence runs 15–22 words):**
> "The framework provides a robust solution for managing complex workflows. It integrates seamlessly with existing tools to improve overall productivity. Teams can collaborate more effectively while reducing the time spent on manual tasks. This approach ensures that organizations remain competitive in a rapidly evolving market."

**Why it reads as AI:** No variation in length or attack. Nothing short. Nothing jagged. The reader's ear gets no rest and no surprise. This is *directly* what low burstiness measures.

**The human gold standard — Gary Provost's passage on sentence variety** (the canonical craft illustration of burstiness; from *100 Ways to Improve Your Writing*, as widely quoted across writing-craft sources):
> "This sentence has five words. Here are five more words. Five-word sentences are fine. But several together become monotonous. Listen to what is happening. The writing is getting boring. The sound of it drones. It's like a stuck record. The ear demands some variety. Now listen. I vary the sentence length, and I create music. Music. The writing sings. It has a pleasant rhythm, a lilt, a harmony. I use short sentences. And I use sentences of medium length. And sometimes, when I am certain the reader is rested, I will engage him with a sentence of considerable length, a sentence that burns with energy and builds with all the impetus of a crescendo, the roll of the drums, the crash of the cymbals—sounds that say listen to this, it is important."

**Human fix:** Deliberately engineer burstiness. After a long sentence, write a three-word one. Use a one-word sentence. Fragment. Then run a long, winding clause to reset the contrast. Read it aloud — if it drones, it's AI-shaped.
> Human (fixing the example above): "The framework manages complex workflows. That's the whole pitch. It plugs into the tools you already use — no migration, no retraining your team for a week — and the manual busywork mostly disappears. Productivity goes up. We measured it: 30% fewer hours on task triage in the first month."

### Tell 15. Even, predictable cadence at the paragraph and section level
Beyond sentences: paragraphs come at regular intervals, sections are uniformly sized, every transition lands on schedule. The macro-version of low burstiness.

**Why it reads as AI:** The whole document breathes at one tempo. Human documents accelerate (rapid-fire short paragraphs in an argument) and decelerate (a long meditative stretch).

**Human fix:** Vary section length on purpose. A killer one-line section is allowed. So is a long one.

---

## PART 4 — DOCUMENT-LEVEL STRUCTURE

### Tell 16. The "tell them / say it / restate it" scaffold
The classic intro-body-conclusion frame: an intro that previews what's coming, a body, and a conclusion that restates what was just said.

**AI example (intro):**
> "In this article, we'll explore the key benefits of remote work, examine the challenges, and discuss best practices for success."
**(conclusion):**
> "In conclusion, remote work offers significant benefits but also presents challenges. By following best practices, organizations can successfully navigate this new landscape."

**Why it reads as AI:** This is the five-paragraph-essay / speech formula ("tell them what you'll tell them; tell them; tell them what you told them") applied mechanically. The **conclusion that only restates** is the loudest part — it adds zero new information, just re-compresses the body. Human writers either end on a new thought, a turn, a question, or a concrete image — or they just *stop*.

**Human fix:** Cut the previewing intro; start in the middle of the action. Cut the restating conclusion; end on your sharpest specific point or an implication the reader hasn't been handed yet. If your last paragraph could be deleted without losing information, delete it.

### Tell 17. "In conclusion / Overall / In summary" wrap-up signposts
Explicit summary-phrase openers on the final paragraph.

**AI example:**
> "In summary, the data clearly shows..."
> "Overall, this represents a significant step forward."

**Why it reads as AI:** Wikipedia's AI-Cleanup list flags "In summary" / "Overall" plus rigid formulaic conclusions as repetitive AI summary markers. Human writers rarely announce their conclusion with a label; they just deliver it.

**Human fix:** Delete the signpost word and keep the sentence. Usually it reads better and stops sounding like a book report.

### Tell 18. Listicle obsession ("Here are N ways...")
Defaulting to numbered/enumerated structure for content that isn't inherently a list.

**AI example:**
> "Here are 7 ways to boost your productivity."
> "5 reasons why this matters."

**Why it reads as AI:** Listicles are the model's comfort structure — they're "AI-friendly," easy to generate, and over-represented in training data and SEO content. The tell is reaching for a list when flowing prose or a genuine argument would serve better, and the suspiciously round, complete count (always 5, 7, or 10).

**Human fix:** Ask whether the content is *actually* a list. If the items have a logical order or build on each other, write it as an argument. If you do list, let the count be unround (3, 6, 11) and the items uneven in length.

### Tell 19. Bolded lead-in bullets ("**Term:** explanation")
Vertical lists where each item is a bold inline header, a colon, then descriptive text.

**AI example:**
> - **Scalability:** The system grows with your needs.
> - **Security:** Your data is protected at all times.
> - **Simplicity:** Easy to set up and use.

**Why it reads as AI:** Wikipedia identifies this *exact* format as a signature: "list marker followed by boldfaced header, separated with a colon from the remaining descriptive text." It's how chatbots structure nearly every multi-point answer. At scale across a document it's unmistakable, especially paired with single-word abstract bold terms.

**Human fix:** Use prose, or use plain bullets without the bold-colon template, or fold the points into sentences. When you do bold, bold a phrase mid-sentence for genuine emphasis rather than as a rigid label on every item.

### Tell 20. Title-Case Headers
Section headings that Capitalize Every Major Word.

**AI example:**
> "## The Future Of Remote Work And Its Impact On Productivity"
> "## Key Benefits And Considerations"

**Why it reads as AI:** Wikipedia notes AI uses title case in headings (capitalizing every noun) instead of sentence case. Most modern web/editorial style uses sentence case for headings; consistent title case across all headings is a format tell.

**Human fix:** Use sentence case ("The future of remote work"). Match the publication's actual style.

### Tell 21. Rhetorical-question subheadings
Section headers phrased as questions, especially in a tidy Q-then-A pattern.

**AI example:**
> "### Why Does This Matter?"
> "### What Should You Do Next?"

**Why it reads as AI:** It's the AEO/SEO blog template ("question heading → 1–2 sentence direct answer → evidence") that AI content generators are explicitly tuned to produce so they get cited by answer engines. When *every* H2 is a question, it's machine-templated.

**Human fix:** Use declarative headings that assert something ("Remote work breaks at 50 people"). Mix in a question only where the question is genuinely the reader's. Carve-out: articles and docs may use question headings (a docs page titled "How do I rotate a key?" is how readers search); the tell applies to marketing and landing pages, and to articles where every H2 is a templated question.

### Tell 22. The tacked-on FAQ
An FAQ section appended to content that isn't really a FAQ, with questions no real user asked.

**AI example:**
> "## Frequently Asked Questions
> **Is remote work right for my team?** It depends on your goals...
> **How do I get started?** Begin by assessing..."

**Why it reads as AI:** It's a schema/SEO reflex (and historically a structured-data play). The questions are often paraphrases of the article's own headings, and the answers re-state the body. The UK Government Digital Service famously refuses FAQs precisely because the format "serves the needs of writers, not readers" — exactly what AI optimizes for.

**Human fix:** Only add a FAQ if you have real, distinct questions that the body doesn't answer. Otherwise fold the information into the main flow.

### Tell 23. Over-sectioning / excessive headers for short content
Breaking a short piece into many tiny headed sections, each a paragraph or two.

**AI example:** A 600-word post carved into eight H2 sections plus a conclusion and an FAQ.

**Why it reads as AI:** Heavy scaffolding for thin content. AI defaults to maximal structure because structure is cheap to generate and looks thorough. Human short-form writing usually flows with few or no internal headers.

**Human fix:** Use headers only when the reader needs to navigate or jump. For short pieces, trust paragraphs and transitions. One good 600-word essay rarely needs eight headings.

### Tell 24. Front-loaded "definition" / non-copula openers
Opening sentences that avoid plain "is/are," using "refers to," "serves as," "stands as," "represents."

**AI example:**
> "Remote work refers to a working arrangement in which..."
> "The Eiffel Tower stands as a testament to..."

**Why it reads as AI:** Wikipedia notes AI lead sentences sometimes avoid the copula ("is/are") in favor of "refers to" / "serves as." It reads encyclopedic-but-evasive, defining the term rather than saying something about it.

**Human fix:** Use the plain copula or, better, lead with a fact or stance, not a definition. ("Most people who 'work from home' actually work from coffee shops.")

---

## QUICK REFERENCE — the 24 structural tells

**Sentence-level:** 1) "not X, it's Y" negation-antithesis · 2) "not only…but also" · 3) rule-of-three/tricolon · 4) "from X to Y" sweep · 5) participial "-ing tail" closers · 6) em-dash appositive asides · 7) "whether…or…" hedge · 8) balanced symmetrical pairs · 9) inflated parallel compound sentences · 10) rhetorical-question fragment + answer.
**Paragraph-level:** 11) uniform paragraph length · 12) identical topic-support-wrap shape · 13) "despite its X, faces challenges" formula.
**Rhythm:** 14) low burstiness / uniform sentence length · 15) even macro-cadence.
**Document-level:** 16) tell-them/say-it/restate scaffold · 17) "in conclusion/overall" signposts · 18) listicle obsession · 19) bolded lead-in bullets · 20) Title-Case Headers · 21) rhetorical-question subheadings · 22) tacked-on FAQ · 23) over-sectioning · 24) "refers to/serves as" non-copula openers.

**The 5 highest-priority for a "write like a human" skill:**
1. **Negation-antithesis ("it's not X, it's Y")** — the single most-cited tell; ban templated contrasts.
2. **Low burstiness / uniform sentence length** — engineer rhythm variation (the Provost principle); the deepest, most measurable signal.
3. **Rule-of-three / tricolon overuse** — break the reflexive triad habit.
4. **Participial "-ing tail" closers** (", allowing/ensuring/highlighting…") — cut the significance-tacking tail.
5. **The restating conclusion + tell-them scaffold** — end on a new/specific point, never re-compress the body.
(Em-dash density is the loudest *meme* tell but the most contested standalone signal — treat it as corroborating, not decisive.)

---

## SOURCES

### Primary sources (directly fetched and quoted)
- Wikipedia, "Signs of AI writing" (full content extracted): https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- GPTZero, "What is perplexity & burstiness for AI detection?": https://gptzero.me/news/perplexity-and-burstiness-what-is-it/
- GPTZero Support, "How do I interpret burstiness or perplexity?": https://support.gptzero.me/articles/9585228410-how-do-i-interpret-burstiness-or-perplexity
- DEV Community (Akash), "How AI Text Detection Works Under the Hood: Perplexity, Burstiness, and Classifiers" (perplexity & burstiness formulas): https://dev.to/laakash/how-ai-text-detection-works-under-the-hood-perplexity-burstiness-and-classifiers-2o6m
- Pangram Labs, "Why Perplexity and Burstiness Fail to Detect AI": https://www.pangram.com/blog/why-perplexity-and-burstiness-fail-to-detect-ai
- PopularAI, "How to Stop ChatGPT From Writing 'Not Just X, but Y'": https://www.popularai.org/p/how-to-stop-chatgpt-from-writing-not-just-x-but-y
- OpenAI Developer Community, "Avoiding common ChatGPT writing styles and structures": https://community.openai.com/t/avoiding-common-chatgpt-writing-styles-and-structures/624869

### Corroborating / surfaced sources (consulted via search; supporting examples and attribution)
- Wikipedia talk:Signs of AI writing/Archive 1: https://en.wikipedia.org/wiki/Wikipedia_talk:Signs_of_AI_writing/Archive_1
- The Decoder, "Here's how to spot AI writing, according to Wikipedia editors": https://the-decoder.com/heres-how-to-spot-ai-writing-according-to-wikipedia-editors/
- WorldCom Group, "How to Spot AI Writing: 7 Telltale Patterns from Wikipedia": https://worldcomgroup.com/insights/how-to-spot-ai-writing-tips-from-wikipedia-on/
- Beutler Ink, "How to Spot AI Writing, According to Wikipedia": https://www.beutlerink.com/blog/how-to-spot-ai-writing
- Dataconomy, "Wikipedia Releases Guide To Spot AI-written Articles": https://dataconomy.com/2025/09/04/wikipedia-releases-guide-to-spot-ai-written-articles/
- GPTZero, "How Do AI Detectors Work?": https://gptzero.me/news/how-ai-detectors-work/
- Wikipedia, "GPTZero": https://en.wikipedia.org/wiki/GPTZero
- Pangram, "Technical Report on the Pangram AI-Generated Text Classifier" (arXiv 2402.14873): https://arxiv.org/pdf/2402.14873
- Gary Provost sentence-variety passage (Aerogramme Writers' Studio): https://www.aerogrammestudio.com/2014/08/05/this-sentence-has-five-words/
- Gary Provost passage (Goodreads quote): https://www.goodreads.com/quotes/373814-this-sentence-has-five-words-here-are-five-more-words
- Gary Provost passage attestation (CUNY GC Writing Center; Medium/Blank Page; writerontheside.com; killzoneblog.com): https://gcwritingcenter.commons.gc.cuny.edu/rs_style-tone-and-voice-introduction/rs_style_diversify-sentence-structure-and-length/
- University of Nevada, Reno Writing Center, "Sentence Variety": https://www.unr.edu/writing-speaking-center/writing-speaking-resources/sentence-variety
- Fortune, "AI in corporate communications: The 'it's not X, it's Y' phrase giving CEOs away": https://fortune.com/2026/04/24/ai-shareholder-letters-ceo-phrase-chatgpt/
- DEV Community (Milind Nair), "Why Does AI Keep Saying 'It's Not X, It's Y'?": https://dev.to/milind_nair/why-does-ai-keep-saying-its-not-x-its-y-2ihk
- BritBrief, "How ChatGPT's Stylistic Quirk 'It's Not X, It's Y' Is Plaguing Online Content": https://britbrief.co.uk/tech/ai/chatgpts-sinister-stylistic-quirk-plagues-online-content.html
- Plus AI, "The most overused ChatGPT words": https://plusai.com/blog/the-most-overused-chatgpt-words
- Know Your Meme, "ChatGPT Em Dash": https://knowyourmeme.com/memes/chatgpt-em-dash
- Cherryleaf, "Indicators that suggest something was written by AI": https://www.cherryleaf.com/2026/02/indicators-that-suggest-something-was-written-by-ai/
- Quicksprout, "How to Structure Blog Posts So AI Assistants Actually Cite You": https://www.quicksprout.com/blog-post-structure-for-ai/
- Undetectable.ai, "Parallel Sentence Structure: Guide with Examples": https://undetectable.ai/blog/parallel-sentence-structure/
- Scribbr, "Parallel Structure & Parallelism": https://www.scribbr.com/sentence-structure/parallelism/
- Searchatlas, "How to Detect AI Patterns in Writing?": https://searchatlas.com/blog/ai-patterns-in-writing/

### Further reading (stylometric detection literature; surfaced, not individually fetched)
- ResearchGate, "Feature-Based Detection of AI-Generated Text: Stylometric and Perplexity Markers": https://www.researchgate.net/publication/398588043_Feature-Based_Detection_of_AI-Generated_Text_An_Analysis_of_Stylometric_and_Perplexity_Markers_in_Contemporary_Large_Language_Models
- arXiv, "A Lightweight Approach to Detection of AI-Generated Texts Using Stylometric Features" (2511.21744): https://arxiv.org/abs/2511.21744
- Taylor & Francis, "Stylometric analysis of AI-generated texts: ChatGPT and DeepSeek": https://www.tandfonline.com/doi/full/10.1080/23311983.2025.2553162
- arXiv, "A Survey of AI-generated Text Forensic Systems" (2403.01152): https://arxiv.org/pdf/2403.01152
- NetusAI, "Stylometry: How AI Detectors Identify Your Writing Style": https://netus.ai/blog/stylometry-explained-how-ai-detectors-fingerprint-your-writing
- U-M LSA Sweetland Center for Writing, "How do I write an intro, conclusion, and body paragraph?": https://lsa.umich.edu/sweetland/undergraduates/writing-guides/how-do-i-write-an-intro--conclusion----body-paragraph.html


---

# LAYER 4 — TONE, FORMAT & PLATFORM SLOP

# Tone/Rhetoric, Punctuation & Formatting, and Platform-Specific AI Slop

Research compiled June 2026. This catalog powers a social-media-first writing skill (LinkedIn, X/Twitter, Instagram, plus email and blogs). Every tell below is documented against real internet sources; the full URL list is at the end.

A note on how to use this: AI text rarely betrays itself with one tell. A single em-dash or one rule-of-three list is human. What signals AI is the *cluster* — five or six of these stacked in one short post. Treat each entry as one symptom; weight the diagnosis by how many co-occur.

This file is deliberately written in a plain register and avoids the very patterns it catalogs.

---

## PART 1 — TONE / RHETORIC TELLS

### 1.1 Relentless positivity / uniform enthusiasm
- **Example:** "We're thrilled to announce a new filter option in the settings dashboard!" — the same energy level used for a funding round and a checkbox.
- **Why it screams AI:** Models are RLHF-tuned toward upbeat, agreeable output. They have no emotional modulation, so a trivial update and a major launch get identical "thrilled / excited / can't wait" framing. Humans calibrate enthusiasm to the actual stakes.
- **Human fix:** Match the verb to the size of the news. A minor update gets "Added a filter to the dashboard." Save "thrilled" for things you were actually thrilled about, and even then prefer showing why over announcing the feeling.

### 1.2 Sycophancy / flattering openers
- **Example:** "That's a great question! I'd be happy to help you explore this." / "Absolutely — what a fantastic idea."
- **Why it screams AI:** The "helpful assistant" register leaks into published copy. "Happy to," "great question," and pre-emptive praise are padding the model adds before it says anything.
- **Human fix:** Delete the opener and start on the substance. The first sentence should contain information, not a compliment about the prompt.

### 1.3 Corporate-cheerful / press-release register
- **Example:** "It is a testament to our unwavering commitment to delivering best-in-class solutions for our valued community."
- **Why it screams AI:** Wikipedia's editors flag that LLMs adopt a "press-release or commercial-esque tone" when writing about people, companies, or products — puffing up importance with generic positive descriptors. It reads like an advertisement for a feeling.
- **Human fix:** Say the concrete thing that happened, in the voice you'd use talking to a colleague. Cut "commitment to," "best-in-class," "valued," "world-class."

### 1.4 Over-hedging / apologetic qualifying
- **Example:** "This might not apply to everyone, but arguably, in my experience, it could be worth considering that..."
- **Why it screams AI:** Models are trained to avoid being wrong, so they stack escape hatches: *arguably, it's worth noting, generally, in many cases, tends to, can sometimes.* The claim disappears under qualifiers.
- **Human fix:** Make the claim, then add the one real caveat that matters — once, not three times. "This works for B2B. Less sure about consumer."

### 1.5 False balance / both-sides reflex
- **Example:** "On one hand, remote work boosts flexibility. On the other hand, it can hurt collaboration. Ultimately, it depends on the team."
- **Why it screams AI:** Reluctance to take a position produces symmetrical "on one hand / on the other / it depends" structures that resolve to nothing. The model dodges a stance to avoid offending.
- **Human fix:** Pick a side and defend it. "Remote works if you over-communicate in writing. Most teams don't, which is why it fails for them."

### 1.6 Non-committal vagueness / semantic hollowness
- **Example:** "Taking a holistic approach ensures all touchpoints reinforce the brand across the ecosystem."
- **Why it screams AI:** Sounds finished, says nothing. No nouns you could act on. Detection guides call this the "looks complete at a glance, falls apart under scrutiny" quality — no sources, no specifics, no edge cases.
- **Human fix:** Replace abstractions with one concrete instance. "We made the logo, the email signature, and the invoice match. Customers stopped asking if the invoice was a scam."

### 1.7 Over-explaining the obvious / explaining significance
- **Example:** "This matters because customer retention is important for business growth." / "It's important to understand that pricing affects revenue."
- **Why it screams AI:** Models label importance instead of letting facts demonstrate it. They pre-chew the point: "This is significant because..." before any fact has landed.
- **Human fix:** State the fact and trust the reader. Cut "this matters because," "it's important to note," "the key takeaway is." If a point needs a sign saying it's important, it usually isn't.

### 1.8 Lecturing / condescension / the helpful-assistant register
- **Example:** "It's worth remembering that consistency is key. Let's break it down step by step so you can fully understand."
- **Why it screams AI:** The instructional "let me walk you through this" tone treats every reader as a beginner. "Let's dive into / let's break down / let's unpack" manufactures a fake "us" when it's one-way writing.
- **Human fix:** Drop the "let's." Just present the steps. Assume the reader is smart and busy.

### 1.9 Unsolicited moralizing / ethical caveats / disclaimers
- **Example:** "However, it's important to remember that everyone's situation is different, and you should always consult a professional before making decisions."
- **Why it screams AI:** Safety-tuned models append unrequested disclaimers and balance-both-sides caveats. Research on ChatGPT's moral output notes it dispenses advice "along with a caveat" by default even when nobody asked. In a LinkedIn post or caption, a tacked-on disclaimer is a dead giveaway no human added it.
- **Human fix:** Cut the disclaimer unless the topic genuinely requires it (medical, legal, financial). If it does, make it one specific line, not a hedge ritual.

### 1.10 Fake conversational asides / planted rhetorical questions
- **Example:** "You might be wondering — how does this actually work? Great question. Let me explain." / "Now, you may ask: is it worth it?"
- **Why it screams AI:** The model invents a question the reader never asked, then answers itself to simulate dialogue. One practitioner argues rhetorical questions are now "a much bigger tell of AI writing than em dashes." Strings of "Ever wondered...? The answer might surprise you." are pure filler.
- **Human fix:** Convert the fake question into a direct statement. Instead of "You might be wondering why X. Well, it's because Y," write "X happens because Y." Keep a genuine rhetorical question only if it's doing real rhetorical work, and use at most one.

### 1.11 Manufactured vulnerability / fake authenticity
- **Example:** "I'll be honest with you — when we saw those numbers, my heart sank." / "Let me be real for a second."
- **Why it screams AI:** Performed candor. "I'll be honest" implies the rest was dishonest; it's a tonal trick to signal authenticity rather than the real thing. On LinkedIn this fuses with the fake-vulnerability hook (see 4.6).
- **Human fix:** Show the specific, slightly unflattering detail instead of announcing honesty. "We were down 40% and I'd told the board we'd be up. That call was awful." Detail does the work the disclaimer was faking.

### 1.12 "At the end of the day" fake-wisdom constructions
- **Example:** "At the end of the day, what it really comes down to is showing up and doing the work."
- **Why it screams AI:** Long windup to a predictable, universal platitude. Manufactures gravity around a banality.
- **Human fix:** Cut the windup and the platitude both. If the takeaway is generic, you don't have a takeaway yet — find the specific one.

---

## PART 2 — PUNCTUATION / TYPOGRAPHY TELLS

### 2.1 Em-dash overuse (the "AI em-dash")
- **Example:** "Our approach — which combines audits, strategy, and execution — has, over time, delivered results — consistently."
- **Why it screams AI:** The single most-discussed tell. Models predict token-by-token from high-quality training text where skilled authors use em-dashes, so dashes flood the output. FIU's Prof. Mustafa Ocal: "there are just too many em-dashes in the pool of high-quality tokens for them to be avoided." Em-dash use *tripled* in tech subreddits over one year. The backlash is now cultural — Nike was accused of AI for one dash; real dash-lovers have stopped using them out of fear. (Caveat: by itself the dash is weak evidence — good writers use it. The tell is *frequency and mechanical placement*, not presence. OpenAI shipped a fix in Nov 2025 so ChatGPT obeys "no em-dashes," but default behavior persists.)
- **Human fix:** Ban it entirely. Replace every em dash with a period, a comma, or parentheses. No exceptions — the association with AI output is now too strong to use it at all.

### 2.2 Curly / smart quotes and apostrophes auto-inserted
- **Example:** Pasted text arrives with “curly quotes” and ’smart apostrophes’ in a context (X, plaintext, code, a CMS field) where straight quotes are the norm.
- **Why it screams AI:** Wikipedia flags curved quotation marks and non-standard apostrophes ("AICURLY") as a copy-paste-from-a-chatbot signal, since the surrounding interface uses straight quotes.
- **Human fix:** Match the platform's default. On X and most plaintext, use straight quotes. Don't paste typographically "fancy" quotes into a field that doesn't use them.

### 2.3 Consistent Oxford commas + no contractions
- **Example:** "We design, build, and ship products. We do not cut corners, and we will not compromise."
- **Why it screams AI:** Pangram notes AI "uses Oxford commas" with machine consistency and "rarely uses contractions" (we've → we have, don't → do not). Perfectly consistent serial commas plus zero contractions reads as a robot or a stiff press release.
- **Human fix:** Use contractions — they're how people actually talk. Comma consistency is fine, but the absence of any contraction across a whole post is a flag.

### 2.4 Emoji used as bullet points / section markers
- **Example:**
  - ✅ Increased efficiency
  - 🚀 Faster delivery
  - 💡 Smarter decisions
- **Why it screams AI:** Multiple guides single this out: AI structures lists as emoji-led bullets in professional contexts where "no sane person" does. The recurring set is ✅ 🚀 💡 🔥 📈 🎯 (plus 👇 and 🧵 on social). Emoji standing in for a bullet, or one emoji opening every line, is a strong tell.
- **Human fix:** Use real bullets (or no bullets). Reserve emoji for genuine tone in casual posts, and never as a structural list marker. If you're adding an emoji to make a flat line feel exciting, rewrite the line instead.

### 2.5 Excessive bold / bold-as-decoration
- **Example:** "Our **innovative** platform delivers **real** results through **cutting-edge** technology and **proven** strategies."
- **Why it screams AI:** Random mid-sentence bolding for false emphasis — "visual noise; if it were important the sentence would carry the weight." Wikipedia flags mechanical boldfacing of every instance of a chosen word.
- **Human fix:** Bold sparingly, only for true scanning anchors (a label, a number). If everything is emphasized, nothing is.

### 2.6 "TL;DR" and labeled summary tags
- **Example:** A short LinkedIn post that nonetheless opens or closes with "**TL;DR:** here's the gist."
- **Why it screams AI:** Reflexive structural labeling. A genuinely short post doesn't need a TL;DR; appending one is a template habit, not a reader service.
- **Human fix:** If the post is short, drop the TL;DR. If it's long enough to need one, make the first line itself the summary instead of labeling it.

### 2.7 Section-header emojis / decorative Unicode
- **Example:** "🎯 The Goal", "📈 The Results", "🚀 What's Next", arrows (→), multiplication signs (×) sprinkled as decoration.
- **Why it screams AI:** Emoji-prefixed headers and stray Unicode symbols are flagged as "distinctly AI-driven" formatting. Humans rarely prefix every header with a themed emoji.
- **Human fix:** Plain headers. Let the words label the section.

---

## PART 3 — FORMATTING / MARKDOWN TELLS

### 3.1 Over-bulleting prose
- **Example:** A simple two-sentence idea exploded into a six-item bullet list with one phrase each.
- **Why it screams AI:** Pangram and others note bullet lists "show up in the middle of the essay, which rarely happens in formal human writing." Bulleting flattens nuance and "gestures at value without proving it."
- **Human fix:** Default to prose. Use a list only for genuinely parallel, scannable items (steps, specs). If a bullet is a full sentence of argument, it should be a paragraph.

### 3.2 Bold-keyword-then-colon bullets
- **Example:**
  - **Efficiency:** We move faster.
  - **Quality:** We don't cut corners.
  - **Trust:** Clients stay.
- **Why it screams AI:** Wikipedia explicitly names the "boldfaced inline header + colon + description" vertical list as an LLM structural signature. It's the single most recognizable AI list shape.
- **Human fix:** If you must list, lead with the content, not a bold label. Better: write it as connected prose. (Note the irony — this very document uses bold labels; in *catalog/reference* docs that's acceptable, but in social posts and emails it's a tell.)

### 3.3 Rule of three everywhere
- **Example:** "Fast, efficient, and reliable." / "We plan, we build, we deliver." Every list has exactly three items, every adjective comes in a triad.
- **Why it screams AI:** Wikipedia and multiple guides flag the "reflexive rule of three" — defaulting to triplets of adjectives, benefits, or takeaways. Reality is rarely conveniently three.
- **Human fix:** Vary list lengths. Use two items, or five. If three is genuinely right, fine — but not for every list in the piece.

### 3.4 Rigid five-paragraph / outline structure
- **Example:** Hook → exactly three supporting points → tidy conclusion that restates the hook. "First... Second... Third... In conclusion."
- **Why it screams AI:** The school-essay skeleton. AI "defaults to an intro, 3-4 paragraphs, bullet points, and a conclusion." The conclusion often restates the intro almost verbatim.
- **Human fix:** Let structure follow the idea. Start mid-thought, end when you're done. Don't restate the opening at the close.

### 3.5 Formulaic conclusions / section-ending summaries
- **Example:** "In conclusion," / "Overall," / "In summary," closing a post that's only 150 words long.
- **Why it screams AI:** Wikipedia flags "In summary / In conclusion / Overall" section-enders as giveaways; Pangram notes conclusions "often very long, starting with 'Overall' or 'In conclusion,'" and AI restating the same point at section ends.
- **Human fix:** Cut the summary label entirely. A short piece needs no recap. End on the strongest specific line, not a wrap-up.

### 3.6 Horizontal rules everywhere
- **Example:** A `---` divider between every short section of a post or email.
- **Why it screams AI:** Markdown-native habit. Models segment output with horizontal rules; pasted into LinkedIn, email, or a caption, the dividers (or their leftover dashes) look machine-generated.
- **Human fix:** Use whitespace, not rules, to separate ideas in social/email. Reserve `---` for long-form docs that actually need section breaks.

### 3.7 Negative parallelism ("It's not X, it's Y")
- **Example:** "It's not just a tool — it's a movement." / "This isn't about features. It's about people."
- **Why it screams AI:** Wikipedia names "not just X, but Y" and "it's not..., it's..." as signature constructions; field guides call it AI manufacturing a false epiphany by downplaying something concrete to swap in something vaguer.
- **Why it matters on social:** This is epidemic in LinkedIn hooks and X threads specifically.
- **Human fix:** Make the positive claim directly. "This is a movement" — and then prove it. Drop the contrast scaffolding.

### 3.8 Staccato clusters / unearned transitions
- **Example:** "Traffic dropped. Rankings vanished. The client called. Everything changed."
- **Why it screams AI:** Short fragments bunched to manufacture tension, plus transitions that assert drama the content didn't earn ("Something shifted." "But here's where it gets interesting:"). Reads like thriller pacing bolted onto a business update.
- **Human fix:** Use the rhythm only when the stakes are real, and vary sentence length naturally. Cut "here's where it gets interesting" — if it's interesting, just say the thing.

---

## PART 4 — LINKEDIN AI SLOP (priority lane)

LinkedIn is the epicenter. By 2026 the most-cited figure is that over half of long-form English LinkedIn posts are AI-generated, and r/LinkedInLunatics (850k+ members) catalogs the cringe daily. Note: in early 2026 LinkedIn replaced its ranking system with a 150B-parameter model ("360Brew") that actively *throttles* engagement-bait phrasing — so these tells now hurt reach, not just credibility.

### 4.1 "Excited to share" / "Thrilled to announce" / "Humbled and grateful"
- **Example:** "I'm thrilled to announce that I've joined [Company] as [Title]! Humbled and grateful for this incredible opportunity. 🙏"
- **Why it screams AI:** "Excited to share" precedes a near-universal share of AI-drafted announcements; "humbled," "honored," "grateful," "thrilled" cluster at rates no organic writer hits. It's "a press release for your feelings." Teamblind and r/LinkedInLunatics threads beg people to stop saying "humbled."
- **Human fix:** Lead with the news in flat declarative voice. "I joined [Company] as [Title]. I'll be working on [specific thing]." If you're nervous or proud, say *that* plainly: "Honestly a bit nervous — it's a big step up."

### 4.2 Broetry (one-line-per-paragraph)
- **Example:**
  > I failed.
  >
  > Hard.
  >
  > Then something changed.
  >
  > Keep reading. 👇
- **Why it screams AI:** The double-spaced, single-sentence-per-line "free verse" format exists to exploit the "see more" fold and dwell-time ranking. Originated ~2017 as human humble-brag, now the default AI output shape. Fenwick's breakdown: hook (curiosity-gap clickbait) → self-flattering anecdote with "struggle and triumph" but no real vulnerability → poetry-style line breaks → clichéd inspirational close. "Cheap tricks to create the illusion of depth."
- **Human fix:** Write in normal paragraphs. Keep line breaks for genuine emphasis, not every sentence. If the content can't hold attention without the staircase formatting, the content is the problem.

### 4.3 "I did X. Here's what I learned:" template
- **Example:** "I sent 100 cold emails in 30 days. Here's what I learned: 🧵" followed by a numbered list of generic lessons.
- **Why it screams AI:** A fill-in-the-blank viral template. The "here's what I learned" + tidy lessons structure is the most copied LinkedIn skeleton and the one AI reaches for first. The lessons are almost always platitudes ("consistency matters," "rejection is redirection").
- **Human fix:** If the lessons are obvious, don't post them. Share the one counterintuitive, specific thing you actually didn't expect — and skip the template framing entirely.

### 4.4 "Let that sink in." / "Read that again."
- **Example:** "90% of startups fail in year one. Let that sink in. Read that again."
- **Why it screams AI:** Pure engagement-padding interjections that command the reader to be impressed by a (often unremarkable or unsourced) stat. Stock filler in template-driven posts.
- **Human fix:** Delete both phrases. If the fact is striking, it sinks in on its own. If it needs a command to land, it isn't striking.

### 4.5 Engagement-bait CTAs: "Agree?" / "Thoughts?" / "Comment YES"
- **Example:** Post ends with "Agree? 👇 Thoughts? Drop a comment below. Tag someone who needs to see this."
- **Why it screams AI:** Formulaic interaction-mining. LinkedIn's NLP now flags "What do you think?", "Agree?", "Comment YES if you agree," and "Tag someone who needs this" as engagement bait and throttles reach. The platform distinguishes a genuine question ("What's your experience with X?") from a manipulative CTA.
- **Human fix:** Ask a real, specific question you actually want answered, or end with nothing. "Curious how other agencies handle scope creep — what's worked for you?" beats "Thoughts?"

### 4.6 Fake-vulnerability hooks
- **Example:** "3 years ago I was sleeping in my car. Today I closed a $2M round. Here's the lesson 👇"
- **Why it screams AI:** The rags-to-riches "personal" hook engineered to feel deeply personal yet universally relatable, sprinkled with "resilience / grit / authenticity," ending in emotional clickbait. r/LinkedInLunatics documents this as the canonical lunatic post. AI mass-produces it because the formula is so legible.
- **Human fix:** If you share something hard, keep it specific and resist the redemption bow. Real stories often don't resolve neatly. "I'm still not sure that was the right call" is more human than any triumph arc.

### 4.7 Default redemption arc / forced silver lining
- **Example:** "Getting laid off was the best thing that ever happened to me."
- **Why it screams AI:** Models can't leave a failure as a failure — they reflexively find the lesson and the upside. Every setback becomes a growth story.
- **Human fix:** It's okay to say something was just bad. Not every failure is a gift. The honesty reads as human precisely because AI won't do it.

### 4.8 AI comment slop
- **Example:** "Great insights, [Name]! This really resonates. Thanks for sharing such valuable perspective. 🙌"
- **Why it screams AI:** Auto-generated comments that praise generically without engaging the actual post. "Great insights / this resonates / thanks for sharing / valuable perspective" is the comment-bot fingerprint, now widespread enough that whole blog posts and browser extensions exist to filter it.
- **Human fix:** Reference one specific thing from the post and add a real reaction or counterpoint. A two-word disagreement beats a paragraph of generic praise.

---

## PART 5 — X / TWITTER AI SLOP (priority lane)

X rewards dwell time, so AI-generated growth content optimizes for thread length and reply-baiting. Dedicated "X AI Slop Detector" browser extensions now exist specifically to dim ChatGPT-style tweets and growth-hack threads.

### 5.1 The thread emoji + "A thread:" / "🧵"
- **Example:** "10 lessons from building a startup (a thread) 🧵👇"
- **Why it screams AI:** The 🧵 and 👇 markers plus "A thread:" / "Here's why 👇" are the universal generated-thread opener. Listicle-thread shape ("10 X that will Y") is the default AI output for X.
- **Human fix:** Just start the thread with a strong first line — modern X auto-detects threads, so the "🧵" label is unnecessary and now reads as growth-hacker cosplay. Lead with the single most interesting claim.

### 5.2 "Let me explain:" / "Here's why:" cliffhanger openers
- **Example:** "Most founders are doing onboarding completely wrong. Let me explain: 👇"
- **Why it screams AI:** Manufactured cliffhanger that promises an epiphany before delivering anything. Pairs with the "it's not X, it's Y" reveal in line two.
- **Human fix:** Put the actual insight in the first tweet. If the point is real, it survives being stated up front; the cliffhanger only protects weak content.

### 5.3 "Bookmark this" / "Save this for later"
- **Example:** "The only 5 prompts you'll ever need. Bookmark this. 🔖"
- **Why it screams AI:** Explicit save-baiting to game the algorithm's bookmark signal. A growth-hack tell that AI tools insert by default.
- **Human fix:** Drop the instruction. Make something genuinely worth saving and people save it without being told.

### 5.4 Fake-credibility data hooks
- **Example:** "I analyzed 1,000 viral tweets. Here's the exact formula they all use: 🧵"
- **Why it screams AI:** The "I analyzed N things, here's the pattern" hook (with a suspiciously round number) is a top viral-thread template, and AI reaches for it because specific-sounding numbers test as higher-engagement. The "analysis" rarely follows.
- **Human fix:** Only claim a number you actually have, and show the receipts. If you didn't analyze 1,000 tweets, don't say you did.

### 5.5 Contrarian "Unpopular opinion:" / hot-take farming
- **Example:** "Unpopular opinion: most productivity advice is keeping you unproductive."
- **Why it screams AI:** "Unpopular opinion:" / "Hot take:" framing on a take that is, in fact, extremely popular. A formulaic engagement device AI mass-produces.
- **Human fix:** State the opinion without the label. If it's genuinely contrarian, that's self-evident; if it needs an "unpopular opinion" sticker, it's probably consensus.

### 5.6 Staccato motivational fragments
- **Example:** "Wake up. Grind. Repeat. No excuses. Stay hard."
- **Why it screams AI:** Short punchy fragments stacked for fake intensity — the hustle-bro register AI imitates cheaply. Same mechanism as broetry, compressed for X.
- **Human fix:** Say something with actual content. One specific, true sentence beats five gym-poster fragments.

---

## PART 6 — INSTAGRAM / GENERIC CAPTION SLOP

### 6.1 Emoji overload
- **Example:** "Living my best life ✨🙌 Grateful for these moments 💕 Good vibes only 🌸☀️🦋 #blessed"
- **Why it screams AI:** Caption generators pad with decorative emoji at every clause. Research shows one emoji lifts engagement but the effect flattens fast — AI doesn't know when to stop, so it strings them.
- **Human fix:** One or two emoji max, and only where they add real tone. Write the caption so it works with the emoji removed.

### 6.2 Hashtag dump
- **Example:** "#love #instagood #photooftheday #happy #motivation #success #entrepreneur #hustle #grind #blessed #lifestyle #goals" (×20)
- **Why it screams AI:** Generators append giant generic hashtag blocks unrelated to the actual content. Real creators use a few targeted tags.
- **Human fix:** Pick 3-5 specific, relevant hashtags. Generic high-volume tags signal bot-tier content and don't help reach.

### 6.3 Generic engagement-bait CTAs
- **Example:** "Double-tap if you agree! 💯 Comment YES below! Share if this resonates! Tag a friend who needs this! 👇"
- **Why it screams AI:** "Double-tap if," "comment YES," "share if you've been there," "tag a friend" are formulaic interaction-mining lines now actively penalized by Instagram/Facebook in 2026 as engagement bait.
- **Human fix:** Ask a real, specific question tied to the post, or invite a genuine reaction. "What's the one place you'd go back to?" beats "tag a friend!"

### 6.4 Vague inspirational filler
- **Example:** "Sometimes the smallest step in the right direction ends up being the biggest step of your life. ✨"
- **Why it screams AI:** Interchangeable motivational platitude that could caption literally any photo — no connection to the actual image or moment. Pure "looks meaningful, says nothing."
- **Human fix:** Caption the specific moment. "Took this right after we got lost for two hours. Worth it." Specificity is what AI can't fake.

---

## PART 7 — MARKETING EMAIL SLOP

### 7.1 "I hope this email finds you well"
- **Example:** "I hope this email finds you well. I wanted to reach out regarding an exciting opportunity..."
- **Why it screams AI:** The default cold-email opener AI produces — stiff, contentless throat-clearing. Phrasing is "slightly off, sentences too balanced, no personality."
- **Human fix:** Open with a specific, earned reference to the recipient. "Saw your team just shipped [thing] — quick question about it." One real detail beats five generic compliments.

### 7.2 Excessive formality / no-personality balance
- **Example:** "Please do not hesitate to reach out should you require any further assistance. We would be delighted to facilitate a discussion at your earliest convenience."
- **Why it screams AI:** "Nobody under 60 writes this way." Over-formal, distancing constructions ("should you require," "at your earliest convenience," "please do not hesitate") plus suspiciously balanced sentence lengths.
- **Human fix:** Write like a person emailing a person. "Happy to chat whenever works — does Thursday suit?" Use contractions. Be short.

### 7.3 Empty corporate value-speak
- **Example:** "Our solution leverages AI-driven alignment to unlock scalable value and disrupt your market vertical."
- **Why it screams AI:** "Readers don't care about AI-driven alignment, value optimization, or disrupting the market." Jargon stitched together with zero concrete claim. Overrepresented words: leverage, utilize, cutting-edge, synergy, robust, seamless.
- **Human fix:** Say what it does in plain words and one number. "It cuts your invoice-processing time from 3 days to 3 hours." Cut leverage/utilize/seamless entirely.

### 7.4 Too long, too balanced
- **Example:** A 350-word cold email with four even paragraphs.
- **Why it screams AI:** AI "writes longer than needed"; replies come from short, scannable emails. Uniform paragraph lengths are themselves a structural tell.
- **Human fix:** Cut to under 120 words. One ask. Vary the paragraph lengths — a one-line paragraph next to a three-line one reads human.

---

## PART 8 — SEO / BLOG SLOP

### 8.1 "In today's fast-paced / rapidly evolving world/landscape"
- **Example:** "In today's rapidly evolving digital landscape, businesses must adapt to stay ahead."
- **Why it screams AI:** The single most flagged AI intro cliché. "In today's fast-paced world," "rapidly evolving landscape" promise nothing specific and are statistically overrepresented; some detectors weight them as standalone signals.
- **Human fix:** Open with a concrete fact, number, or scene. "Last year, 60% of our signups came from one blog post we almost didn't publish." Start in the middle of something real.

### 8.2 "In this article, we'll explore..." / "Without further ado"
- **Example:** "In this article, we'll explore everything you need to know. So without further ado, let's dive in!"
- **Why it screams AI:** Meta-commentary that announces the article instead of being it. "Let's dive in / let's explore / without further ado / buckle up" are template scaffolding.
- **Human fix:** Delete the throat-clearing and start delivering value in sentence one. Readers know they're reading an article; you don't need to narrate that.

### 8.3 AI vocabulary density
- **Example:** "We'll delve into the intricate tapestry of this pivotal landscape, underscoring crucial insights to foster a robust understanding."
- **Why it screams AI:** The notorious cluster: *delve, tapestry, intricate, pivotal, underscore, foster, robust, crucial, landscape, realm, testament, navigate, leverage, meticulous, vibrant, seamless.* Wikipedia maintains the canonical list. One slips by; a cluster is a verdict.
- **Human fix:** Swap each for the plain word: delve→look at, foster→build, leverage→use, utilize→use, robust→strong, underscore→show, navigate→handle. Read the draft and delete any word you wouldn't say out loud.

### 8.4 Exaggerated significance / everything is groundbreaking
- **Example:** "This groundbreaking, game-changing approach is a powerful, invaluable, essential tool that will revolutionize your strategy."
- **Why it screams AI:** AI inflates everyday things into "powerful symbols," calling routine items groundbreaking / essential / invaluable / indelible / profound. "Significance amplifiers" turn mundane updates into breakthroughs.
- **Human fix:** Strip the superlatives. State what it does and let the reader judge if it's a big deal. Reserve "game-changer" for things that actually changed the game.

### 8.5 Conclusion that restates the intro
- **Example:** A closing paragraph that re-says the opening in slightly different words, starting "In conclusion" or "To sum up."
- **Why it screams AI:** Five-paragraph-essay bookending. Pangram notes AI conclusions are long, start with "Overall/In conclusion," and repeat the intro.
- **Human fix:** End on the single most useful, specific takeaway or a forward action — not a recap. Cut "in conclusion" / "to sum up" entirely.

### 8.6 The generic "ChatGPT essay" tone (umbrella)
- **Example:** Clean intro, exactly three body sections with "Firstly / Moreover / On the other hand," surface-level examples ("for instance..."), tidy "To conclude."
- **Why it screams AI:** The whole package — formulaic transitions (Firstly, Moreover, Furthermore, On the other hand, To conclude), generic examples that could appear in any essay on the topic, no proper nouns, no personal voice, uniform paragraph length, perfect grammar that never starts a sentence with "And" or "But."
- **Human fix:** Use specific named examples, real numbers, and your own opinions. Vary transitions to plain ones (and, but, so). Let paragraph lengths vary. Start a sentence with "But" now and then — humans do.

---

## TOP 5 WORST SOCIAL-MEDIA AI SLOP PATTERNS

Ranked for a social-first skill — these are the highest-frequency, most-recognizable, most reach-damaging patterns specific to social platforms:

1. **"Excited to share" / "Thrilled to announce" / "Humbled and grateful" (LinkedIn announcement opener)** — near-universal on AI-drafted posts; "a press release for your feelings."
2. **Broetry — one-line-per-paragraph staircase formatting (LinkedIn)** — the default AI post shape, built to game the "see more" fold; instantly recognizable.
3. **Thread bait: "🧵 / A thread / Here's why 👇 / Let me explain: / Bookmark this" (X/Twitter)** — the generated-thread fingerprint and save-baiting growth-hack cluster.
4. **Engagement-bait CTAs: "Agree? / Thoughts? / Comment YES / Tag a friend / Double-tap if" (LinkedIn + Instagram)** — now algorithmically throttled by both platforms, and the clearest "no human wrote this" signal.
5. **Emoji-as-bullets with the ✅🚀💡🔥📈🎯 set (all platforms)** — emoji standing in for list markers or opening every line; the visual signature of AI social copy.

---

## SOURCES

- Wikipedia: Signs of AI writing — https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
- The Decoder — How to spot AI writing according to Wikipedia editors — https://the-decoder.com/heres-how-to-spot-ai-writing-according-to-wikipedia-editors/
- Complete AI Training — Wikipedia's guide to AI writing clichés — https://completeaitraining.com/news/how-to-spot-ai-writing-wikipedias-guide-to-common-cliches/
- Worldcom Group — 7 telltale AI patterns from Wikipedia — https://worldcomgroup.com/insights/how-to-spot-ai-writing-tips-from-wikipedia-on/
- Pangram Labs — Comprehensive guide to spotting AI writing patterns — https://www.pangram.com/blog/comprehensive-guide-to-spotting-ai-writing-patterns
- Pangram Labs — How to detect AI writing — https://www.pangram.com/blog/how-to-detect-ai-writing
- GPTZero vs. Pangram accuracy comparison — https://gptzero.me/news/gptzero-vs-pangram/
- Momentic Marketing — 34 types of AI slop to avoid — https://momenticmarketing.com/blog/avoid-ai-slop
- Charlie Guo — The Field Guide to AI Slop — https://www.ignorance.ai/p/the-field-guide-to-ai-slop
- Tubby Abhi (Substack) — AI;dr: Telltale signs of AI writing — https://tubbyabhi.substack.com/p/aidr
- FIU News — Why does AI use so many em-dashes? (Prof. Mustafa Ocal) — https://news.fiu.edu/2026/why-does-ai-use-so-many-em-dashes-an-expert-explains
- SALT.agency — In defence of the em dash: what the AI debate gets wrong — https://salt.agency/blog/in-defence-of-the-em-dash-what-the-ai-writing-debate-gets-wrong/
- The Ringer — Stop AI-shaming our em dashes — https://www.theringer.com/2025/08/20/pop-culture/em-dash-use-ai-artificial-intelligence-chatgpt-google-gemini
- Rolling Stone — 'ChatGPT Hyphen': are em dashes a giveaway of AI writing? — https://www.rollingstone.com/culture/culture-features/chatgpt-hypen-em-dash-ai-writing-1235314945/
- Sean Goedecke — Why do AI models use so many em-dashes? — https://www.seangoedecke.com/em-dashes/
- TechCrunch — OpenAI says it's fixed ChatGPT's em-dash problem — https://www.techcrunch.com/2025/11/14/openai-says-its-fixed-chatgpts-em-dash-problem/
- ViralBrain — LinkedIn's AI slop problem: over half of posts now AI-generated — https://www.viralbrain.ai/blog/linkedins-ai-slop-problem-over-half-of-posts-are-now-ai-generated
- Trevor Lasn — LinkedIn is drowning in AI generated content slop — https://www.trevorlasn.com/blog/linkedin-is-drowning-in-ai-generated-content-slop
- Anna Yang — AI comments on LinkedIn: endless "slop" — https://blog.annabyang.com/ai-comments-on-linkedin/
- The Sophian — The AI slop that is LinkedIn — https://thesophian.com/the-ai-slop-that-is-linkedin/
- Hengarth — LinkedIn's AI-slop problem — https://www.hengarth.com/post/linkedin-s-ai-slop-problem
- DEV Community — Filtering LinkedIn AI slop with an open-source extension — https://dev.to/ericwoooo_kr/i-filtered-linkedin-ai-slop-using-an-open-source-extension-heres-the-exact-setup-2i84
- Fenwick Media — Dead Broets Society: the strange story of broetry — https://fenwick.media/rewild/magazine/dead-broets-society-behind-the-strange-story
- Medium (Jayanth Venkatesh) — LinkedIn wants to end broetry — https://medium.com/@jay_venkatesh/linkedin-wants-to-put-an-end-to-broetry-in-favor-of-this-90abf152bcae
- Medium (Bilal Hallab) — Why broetry is the fast food of LinkedIn content — https://medium.com/caffeinated-musings/why-broetry-is-the-fast-food-of-linkedin-content-77cbbc025c5c
- Kleo — 203 LinkedIn hook templates — https://kleo.so/blog/linkedin-hook-templates
- Copyblogger — 50 LinkedIn post templates — https://copyblogger.com/linkedin-post-templates/
- DeepDive — LinkedIn influencer cringe: the LinkedInLunatics phenomenon — https://www.deepdiveplatform.com/blogs/linkedin-influencer-cringe-the-linkedin-lunatics-phenomenon
- MeetEdgar — How the LinkedIn algorithm works (2026) — https://meetedgar.com/blog/how-the-linkedin-algorithm-works-2026-guide
- Linkmate — LinkedIn engagement best practices 2026 — https://blog.linkmate.io/linkedin-engagement-best-practices-2026/
- ExpertLinked — The end of LinkedIn's engagement-bait era (2026 algorithm shift) — https://expertlinked.in/posts/2026-02-10-linkedin-authenticity-algorithm-shift/
- Voketa — Does LinkedIn penalize external links? (hidden penalties) — https://www.voketa.com/blog/how-to-avoid-linkedins-hidden-penalties
- LinkedIn (Phil Calçado) — Rhetorical questions are a bigger tell than em dashes — https://www.linkedin.com/posts/pcalcado_rhetorical-questions-are-a-much-bigger-tell-activity-7350908204035334144-PAXE
- HBR — LLMs are manipulating users with rhetorical tricks — https://hbr.org/2026/03/llms-are-manipulating-users-with-rhetorical-tricks
- Nature Scientific Reports — ChatGPT's inconsistent moral advice influences users' judgment — https://www.nature.com/articles/s41598-023-31341-0
- X AI Slop Detector (Chrome Web Store) — https://chromewebstore.google.com/detail/x-ai-slop-detector/lidbeeghigmcldbblcfdcmfmcikejkmi
- Fritz AI — Best AI detectors for X (Twitter) — https://fritz.ai/best-ai-detectors-for-x/
- Distribution.ai — 16 Twitter thread ideas that work — https://www.distribution.ai/blog/twitter-thread-ideas
- AdLibrary — X (Twitter) algorithm explained 2026 — https://adlibrary.com/guides/x-twitter-algorithm-explained
- Backstroke — AI slop 101: keep it out of your email marketing — https://www.backstroke.com/blog/ai-slop-101-keep-it-out-of-email-marketing
- Reply.io — The ultimate 2026 guide to ChatGPT/AI cold emails — https://reply.io/blog/chatgpt-ai-cold-emails/
- B2B Rocket — Write cold emails with ChatGPT that feel human — https://www.b2brocket.ai/blog-posts/chatgpt-cold-email-template-guide
- 907K — How to avoid AI slop in writing and visuals — https://www.907k.com/entrepreneur/how-to-avoid-ai-slop
- ExplainX — What is AI slop? SEO-GEO content quality — https://explainx.ai/blog/what-is-ai-slop-seo-geo-content-quality
- Scribbr — How to write an essay with ChatGPT (tips & examples) — https://www.scribbr.com/ai-tools/chatgpt-essay/
- Flick — Fake captions for Instagram + AI caption generator — https://www.flick.social/captions/fake-captions-for-instagram
- Gill Andrews — How to get ChatGPT to stop using emojis — https://gillandrews.com/how-to-stop-chatgpt-from-using-emojis/
- Lit Hub — A handy guide to spotting AI writing — https://lithub.com/heres-a-handy-guide-to-help-you-spot-ai-writing/
