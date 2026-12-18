---
name: deck
description: Master orchestrator for pitch decks and proposals. Use when the user says "build a pitch deck", "make a proposal", "create a sales deck", "write a proposal for [client]", "investor deck", "capabilities deck", "put together a pitch", "draft a SOW/proposal", or invokes /deck. Runs brand+offer anchor -> narrative/copy -> visual system -> delivery (PandaDoc for proposals/contracts, Notion/slides for pitch decks). Core agency revenue work.
---

# Deck & Proposal Skill

Builds pitch decks and proposals: brand+offer anchor -> persuasive narrative -> visual system -> delivery surface. Composes Iyara's real proof (services, case studies, ladder) into a sent, trackable artifact. The hard rule: **never fabricate metrics or case studies** - only Iyara's sourced numbers.

---

## Before Starting

Ask these in a single message. Wait for answers:

1. **Type** — pitch/capabilities deck, investor deck, or a client proposal/SOW/contract? (decides delivery surface)
2. **Audience + vertical** — who is it for, and which vertical (so the proof and ladder match)?
3. **Goal + offer** — what decision should it drive, and which ladder rung (website -> chatbot -> dashboard -> implementation)?
4. **Iyara or co-branded/client?** (sets the brand voice)
5. **Delivery** — PandaDoc (proposal/contract with e-sign + tracking), Notion (shareable deck, Iyara is Notion-native), or coded slides?
6. **Existing inputs** — any discovery notes, pricing, or scope to fold in?

---

## Phase 0: Deal Strategy *(conditional, competitive deals)*

**Goal:** Map the opportunity before the brief is written.

- **Skip** for capabilities decks, investor decks, or proposals where there is no competing vendor and the deal is uncontested.
- **Run** if this is a competitive deal (prospect is evaluating alternatives, or Iyara is trying to displace an incumbent): **invoke `sales-deal-strategist`** — MEDDPICC qualification, competitive positioning, and win-theme hypotheses. Output feeds Phase 1's `DECK_BRIEF.md` with the right narrative angle and proof points to lead with.

**Gate:** opportunity mapped and competitive positioning confirmed, OR explicitly not a competitive deal.

---

## Phase 1: Brand & Offer Anchor

- **Invoke `iyara-labs`** — pull the four services, six verticals, real case studies/proof, the ladder, and tone. For pricing/packaging, pull in `pricing-strategy` if the offer/price needs structuring.
- Output: `DECK_BRIEF.md` (audience, goal, offer, proof to use, narrative arc).

**Gate:** brief exists with a defined arc and the specific proof points to use.

---

## Phase 1b: Proposal Strategy *(proposal / SOW type only)*

**Goal:** Win themes and competitive framing before copy is written.

- **Skip** for pitch decks, capabilities decks, and investor decks (the Phase 2 `human-writing` narrative arc covers simpler structures directly).
- **Run** for proposals and SOWs: **invoke `sales-proposal-strategist`** — develop win themes, executive summary framing, and the "why Iyara vs. alternatives" angle. Uses `DECK_BRIEF.md` from Phase 1 and (if Phase 0 ran) the deal intelligence from `sales-deal-strategist`. Output: `PROPOSAL_STRATEGY.md` (win themes + per-section framing directive).

**Gate:** `PROPOSAL_STRATEGY.md` exists with confirmed win themes, OR phase skipped (deck/capabilities type). Phase 2's `human-writing` writes AGAINST this strategy doc, not from scratch.

---

## Phase 2: Narrative & Copy

- **Invoke `human-writing`** — write the deck/proposal copy to the arc in `DECK_BRIEF.md`: problem -> insight -> offer -> proof -> ask.
- **For proposals (Phase 1b ran):** write against `PROPOSAL_STRATEGY.md` win themes, not just the narrative arc. Every section advances a unified win argument.
- **Hard rule:** no fabricated metrics, logos, or case studies — only Iyara's sourced proof (iyara-labs is the only source of numbers).
- Output: `DECK_COPY.md` (every slide/section, full copy).

**Gate:** copy complete; **em-dash ban** on Iyara copy; zero unsourced claims.

---

## Phase 3: Visual System

- **Invoke `brand` (design-system mode)** for token/layout structure and slide specs. For a coded/HTML deck, **`ui` (impeccable mode)** new-work requires a user-confirmed shape brief first: run `$impeccable shape` -> get explicit confirmation -> build it as new-work (`reference/new-work.md`; read `reference/craft-floor.md` before editing). Use **`brand` (brandkit mode)** for branded slide visuals / cover art if needed.
- If this phase produces a coded/visual artifact, the **visual-mutation -> verify rule** applies: after the final visual pass, run a quick legibility/contrast check (no further mutation after the check).

**Gate:** a coherent visual system applied to every section; legibility/contrast checked if coded.

---

## Phase 3b: Legal Review *(proposal / contract type only)*

**Goal:** Flag risk clauses before anything is sent to the client.

- **Skip** for pitch decks, capabilities decks, and investor decks (no binding obligations).
- **Run** for proposals, SOWs, MSAs, or any document with payment terms, IP clauses, or liability: **invoke `legal-document-review`** — read `DECK_COPY.md`, flag risk clauses (liability caps, IP ownership, payment triggers, auto-renewal, termination, indemnity), compare against Iyara's standard terms, and produce a short punch list of items that need a real lawyer.
- **Hard rule:** `legal-document-review` flags; it does NOT rewrite the document. Adarsh decides on each flagged item before Phase 4 send.

**Gate:** review complete; no unresolved high-risk clauses going into Phase 4 (or Adarsh has explicitly acknowledged each flagged item).

---

## Phase 4: Delivery

- **Proposal / contract (needs e-sign + tracking):** use **PandaDoc** (MCP available) — create from `DECK_COPY.md`, assign recipients, send, track. If the PandaDoc MCP is not connected, export a PDF / Google Doc and flag for manual send rather than stalling.
- **Pitch / narrative deck:** use **Notion** (Iyara is Notion-native) for a shareable page, or export coded slides.

**Gate:** artifact created in the delivery surface; for proposals, sent + tracking confirmed.

---

## Overlap / Ordering Guarantees

- **`sales-deal-strategist` (P0, cond.) → `iyara-labs` (P1) → `sales-proposal-strategist` (P1b, cond.) → `human-writing` (P2):** intel flows forward through strategy docs; each layer feeds the next. P0 maps the deal; P1 anchors the brand/proof; P1b builds win themes from both; P2 writes against all three. No layer rewrites the previous one.
- **`legal-document-review` (P3b) vs the rest:** flags only, does not write. Runs AFTER copy and design are final so what it reviews is what gets sent. Never runs before Phase 3 — reviewing placeholder copy wastes the gate.
- **`iyara-labs` (P1) vs `human-writing` (P2):** P1 supplies facts/proof/voice; P2 writes. Different layers; P1 before P2 so copy uses real proof.
- **`pricing-strategy` (P1, conditional) vs the rest:** only structures the offer/price; does not write narrative or design.
- **`brand` (design-system mode) vs `ui` (impeccable mode) vs `brand` (brandkit mode) (P3):** design-system = tokens/specs; impeccable = craft layout of a coded deck; brandkit = generated branded imagery. They serve different artifacts; invoke only what the chosen delivery surface needs (don't run all three for a Notion deck).
- **Copy before visuals (P2 before P3):** layout is built around final copy, never placeholder text.
- **Distinct from `/website`** (a live multi-section site) — a deck/proposal is a linear persuasive document with an e-sign/tracking delivery surface no other chain touches.

## Iyara Compliance

`iyara-labs` first. `human-writing` master writer; **em-dash ban** on Iyara copy. **No fabricated metrics/case studies** (iyara-labs hard rule). Notion-native delivery for decks; PandaDoc for contracts. Service names + ladder tiers + verticals used exactly.

## Phase Order Summary

| Phase | Skill | Artifact | Gate |
|---|---|---|---|
| 0. Deal strategy *(cond.)* | `sales-deal-strategist` | competitive positioning | mapped / not a competitive deal |
| 1. Brand+offer | `iyara-labs` (+ `pricing-strategy` cond.) | DECK_BRIEF.md | arc + proof points defined |
| 1b. Proposal strategy *(proposals only)* | `sales-proposal-strategist` | PROPOSAL_STRATEGY.md | win themes confirmed / skipped (deck type) |
| 2. Narrative+copy | `human-writing` | DECK_COPY.md | complete; em-dash ban; no unsourced claims |
| 3. Visual system | `brand` (design-system mode) / `ui` (impeccable mode) / `brand` (brandkit mode) | designed deck | coherent system; contrast checked if coded |
| 3b. Legal review *(proposals only)* | `legal-document-review` | risk punch list | no unresolved high-risk clauses / Adarsh acknowledged |
| 4. Delivery | PandaDoc (proposals) / Notion (decks) | sent/shared artifact | created; tracking on for proposals |

---

## Buyer-Type Tailoring & Defensible Claims

Apply in Phase 1 (`DECK_BRIEF.md`) and check in Phase 2. (adapted from coreyhaines31/marketingskills/skills/sales-enablement)

- **Name the buyer role in the brief and weight the deck to it:**

| Buyer | Emphasize | De-emphasize |
|---|---|---|
| Technical buyer | Architecture, security, integrations, API | ROI math, business metrics |
| Economic buyer | ROI, payback period, total cost, risk | Implementation specifics |
| Champion | Internal selling points, quick wins, peer proof | Deep technical or financial detail |

- **Deck shape:** one idea per slide, a story arc rather than a feature tour (problem, cost of inaction, shift, approach, 3-4 workflows not a feature list, proof, one case study told well, timeline, ROI, pricing, next step). Design for presenting, not reading.
- **Every claim must survive a buyer checking it in a minute.** "Why Iyara" needs sourced evidence; with none, phrase it as a hypothesis, never as fact. Competitor statements are dated and sourced ("not listed on their site", not "they don't have it"), with no stated motives. Where a competitor is the better fit, say so.
- **Out of scope here:** rep-facing collateral (battle cards, objection libraries, demo scripts, win-loss analysis).

---

## Field Updates (2026-10-31)

Technique adapted from upstream skills; all claims in a deck still follow the no-fabrication rule above.

- **Per-slide register (Phase 2).** Give each slide: one key message (a sentence a listener could repeat), at most three bullets, a data source for every figure (no source = no number), and speaker notes with timing. (adapted from sickn33/agentic-awesome-skills/.../presentation-deck, 2026-10-31)
- **Framework spine (Phase 1 brief).** Name the narrative spine in `DECK_BRIEF.md`: SCQA, pyramid (answer first), action-title (conclusion-led titles), assertion-evidence (technical), or exec-summary-first (board). Give each factual source a stable ID and cite it per metric. For an editable `.pptx`, keep titles, labels, tables and diagrams as native objects, not images, and give each slide explicit layout coordinates. (adapted from sickn33/agentic-awesome-skills/.../pptx-deck-creation, 2026-10-31)
- **Belief sequencing (Phase 2).** Open with the audience's world, build desire and the cost of staying put before the solution, frame current vs proposed state, introduce the offer as the bridge, close on one remembered idea plus the next step. By awareness stage: unaware starts with the problem and cost of delay; solution-aware shows why the approach fits; product-aware reduces hesitation with proof. Audience order: technical = evidence then demo; executive = risk, opportunity, outcome; skeptical = proof first. Failure modes: opening with features, packing detail before desire, a weak ending. Treat the psychology as a planning hypothesis, not research to quote. (adapted from sickn33/agentic-awesome-skills/.../pitch-psychologist, 2026-10-31)
- **Competitor teardown input (Phase 0/1, competitive deals).** Score each competitor and Iyara on a dimension rubric with at least one evidence note per score, from at least 3 sources each (site pricing, reviews, job postings, SEO). Produce a feature matrix, SWOT and positioning map as inputs to the deck's "why Iyara" slide; keep the dated-and-sourced competitor rule above. (adapted from alirezarezvani/claude-skills/product-team/skills/competitive-teardown, 2026-10-31)
- **Diagrams in proposals (Phase 3).** Keep diagram source as text so it can be reviewed and versioned. Mermaid by default (flowchart for process, `flowchart LR` with subgraphs for architecture, sequenceDiagram, gantt for timelines, journey, erDiagram); Graphviz for dense dependency graphs; SVG when the others fit poorly. ASCII node IDs, short labels, an Assumptions note when the input was uncertain, and render-check before delivery. (adapted from sickn33/agentic-awesome-skills/.../diagram-generator, 2026-10-31)
