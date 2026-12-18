# Iyara Labs — Origami Run Log

Durable record of every Origami list-building run: which **verticals × metros** have been sourced, what they cost, and the gotchas. Check this before any new run so we don't re-source the same city/vertical or repeat a mistake. Update it after every run.

**Account:** Origami Starter plan (plan_29_monthly), **2,000 credits/month as of the 2026-06-25 reset** (verified via API 2026-07-04: balance exactly 2,000 after 10 days of campaign sending — the old 5,500 figure is stale). Key in `C:\Users\JobSearch\.env` (loaded in-process, never printed).

**CRITICAL ECONOMICS FACT (verified 2026-07-04):** sequencer DRAFTING and SENDING consume ZERO credits — the June campaign sent 657 emails and drafted 603 sequences on 0 credits. Credits only buy list building + enrichment. Allocate credits to DATA, never "to sending."

---

## Calibrated credit economics (measured, not estimated)
From Run 001 (DFW Real Estate, 2026-06-20):
- **~3.6 credits per row sourced** (Origami's own `creditsPerLead` stat) ; **~5.4 credits per *usable* lead** (named person + personal email) **in a fresh metro**.
- **Marginal cost rises in an already-mined metro: ~8.16 credits per usable lead** for net-new non-duplicate leads (Origami's own Run 002 estimate for topping up DFW). The cheap independents get sourced first; incremental ones need more research. **Implication: once a metro is mined, fresh metros (~5.4) are cheaper per lead than topping up the mined one (~8.16) — shift spend to new metros rather than over-investing in one.**
- **Personal-email hit rate ≈ 57%** — ~43% of sourced rows have no findable personal email and are unusable for an email campaign. **Budget on usable leads, not rows.**
- Rule of thumb: **5,500 credits ≈ ~1,000 usable leads** if spent entirely on fresh-metro sourcing (named + personal email, no phone).
- A "find N" run can cost far more than N implies (see gotchas) — budget by **credits**, not by the count you type.

## Account billing cycle (CRITICAL for spend timing)
- **Credits reset to a full 5,500 on the 25th of each month and DO NOT roll over** (confirmed 2026-06-20). Unused credits on reset day are lost.
- **Leads, once sourced, persist** (they live in the Origami table, exportable to CSV) — only credits expire. So **decouple sourcing from sending**: spend the month's credits to BANK leads before reset; drip-send them over the following weeks within domain-warmup limits.
- Therefore near a reset date, **spend down to ~0** rather than conserving — and pre-bank month-ahead pipeline metros.

## Gotchas / lessons (read before every run)
1. **The agent ignores the numeric count.** Run 001 requested 100, built 305 rows / 173 usable, spent ~928 credits (~9x the intended calibration). To bound cost: monitor the live table with **free GET reads** (`/tables/:id`, `/account/credits`) during the run and **cancel** (`POST /agents/:id/cancel`) if it overshoots budget. Don't assume "find 100" caps the spend.
2. **The agent adds its own qualifier columns** (Run 001 added "Independent?" and "Fit Score") which cost credits. Fine here — they did the franchise-filtering well — but it's extra spend you didn't ask for.
3. **Runs can show `steps=1/30` for many minutes** while leads materialize in the background. The steps counter is not a reliable progress bar; poll the **table's `leadCount`** instead.
4. **The "no generic email" instruction works** — Run 001 returned 0 of 305 rows with `info@`/`office@`. Keep using that phrasing.

---

## How the Origami agent behaves (assume this every run)
- **NEW (Run 002, 2026-06-20): follow-up runs now estimate-and-confirm first.** A follow-up run returned `status: completed` in <30s with **0 credits spent**, `response.text` = an upfront estimate ("227 leads at ~8.16 credits each, ~1,850 total — want me to go ahead?") and empty `actions[]`. It did NOT mark `needs_input` and left `todo.pendingQuestions` empty — the question lives only in `response.text`. **To proceed, POST a follow-up run whose prompt says "yes, proceed now, run it, don't ask again"** (optionally re-capping the count).
- **CONFIRMED: the estimate-and-confirm gate does NOT bound execution.** On the confirm run I capped the ask to 150 leads; the agent still built ~520 new rows and spent past my 1,400 ceiling before the monitor's auto-cancel fired. **The typed count and the confirmed estimate are both only suggestions.**
- **BIGGEST LESSON (Houston, Run 003): cancel barely controls cost — the real lever is the INITIAL ASK SIZE.** The agent sources a batch, then queues ALL of that batch's enrichment cells in one burst (e.g., 482 rows → 1,011 cells). Those queued cells **settle and commit credits even after you cancel.** Houston follow-up: cancelled when spend read **845**, but the backlog settled to a final **~1,527** (~1.8×). So:
  - **Set the ceiling at roughly HALF the desired final spend** — settlement roughly doubles the spend-at-cancel when a big burst is in flight.
  - **Spend is wildly inconsistent per run:** "find 100"→305 rows/928cr (DFW), "find 130"→33 rows/92cr (Houston fresh), "add 150"→burst (DFW & Houston follow-ups). Count is meaningless in BOTH directions.
  - **"Grow / add more" follow-ups trigger the worst bursts.** Prefer a single fresh run with a small ask; avoid grow follow-ups on a metro you want to keep cheap.
  - Per-metro spend has ranged ~90 to ~1,625 credits. Budget assuming a metro can cost ~1,500+ if it bursts.
- The ONLY hard floor on spend is the monitor's ceiling + `POST /agents/:id/cancel`, and even that lands well over the ceiling once a burst is queued. Poll ≤10s on tightly-capped runs.
- **Count is a suggestion, not a cap.** Asked for 100, built 305 rows (Run 001, before the estimate gate). Never assume "find N" bounds the spend.
- **It over-delivers and over-enriches.** It added its own columns ("Independent?", "Fit Score") beyond what was asked — good for quality, but unrequested credits.
- **It picks its own data source/strategy** (Run 001: Google Maps + `INDEPENDENT` ownership filter). You don't control the method, only the brief.
- **Its self-reported numbers can disagree with the table.** It said "106 qualified"; the table actually had 305 rows / 173 personal emails. **Trust the table reads, not the prose summary.**
- **Runs are long and opaque.** ~20 min wall time; `steps` stuck at `1/30` while 300+ rows materialized. Reserved credits climb ahead of settled credits.
- **It DOES honor qualitative constraints well** — zero generic emails, franchise exclusion worked. Lean on precise qualitative phrasing, not numeric caps.
- **Fresh runs can STALL at `status: incomplete`** — Run 006 (Jacksonville) ran ~13 min, spent **0 credits, built no table**, ended `incomplete` (the model emitted a tool call the SDK couldn't parse). **Recovery = a follow-up run on the SAME agent** ("the previous run ended without building the table; build it now") — costs nothing extra and usually works in one step. Don't abandon the agent or create a fresh one (you'd lose its research). A run sitting at `steps 1/30` with 0 spend for >10 min is the warning sign.

## Pre-run cost-control protocol (follow before EVERY run)
1. **Set a hard credit ceiling before sending.** Cost model: **~5.4 credits/usable lead** at a **~57% personal-email hit rate**, plus ~50–100 agent overhead. For N usable leads, budget ≈ `N × 5.4 + overhead`, and expect ~1.75× N raw rows.
2. **Don't rely on the count to cap spend.** Either request a small batch (50–75) and repeat, or start the run and actively monitor.
3. **Monitor live with the FREE reads** during the run — `GET /account/credits` and `GET /tables/:id` (leadCount + `credits.lifetimeUsed`) every ~20s. Polling costs nothing; only the run spends.
4. **Cancel if it nears the ceiling** — `POST /api/v2/agents/:agentId/cancel`. Partial leads and spent credits are preserved (the leads built so far stay usable).
5. **Flag Adarsh before any run likely to exceed a few hundred credits** (no-surprise-costs). Benchmark: a "100-lead" run cost ~928 credits in practice.
6. **Extend, don't duplicate.** To add to an existing list, reuse the same `agentId`/table via `POST /agents/:id/runs`, not a fresh agent.

---

## Current campaign plan — June 2026 spend-down (before 25th reset)
Credits reset June 25 and don't roll over, so deploy the ~4,571 remaining now and bank the leads. Marginal DFW cost is now ~8.16/lead (mined), fresh metros ~5.4 — so cap DFW and push the rest into fresh metros.

| # | Metro | Type | Target usable | Est. credits | Ceiling | Notes |
|---|---|---|---|---|---|---|
| 002 | DFW (top-up) | follow-up | ~150 (→ ~320 total, ~160/arm) | ~1,225 | 1,400 | Carries the A/B. Capped from 227 because mined-metro cost is 8.16/lead. |
| 003 | Houston | fresh agent | ~150 | ~810 | 950 | |
| 004 | San Antonio | fresh agent | ~120 | ~650 | 780 | |
| 005 | Tampa | fresh agent | ~120 | ~650 | 780 | |
| 006 | Orlando | fresh agent | ~120 | ~650 | 780 | |
| 007 | Jacksonville | fresh agent | ~105 | ~570 | 700 | Web-verified 2026: resilient demand (sales +46% YoY), strong NE/Midwest in-migration (online buyers), healthy independent layer (Momentum, CrossView, NEFAR). Not an overbuilt/declining FL metro. |

A/B test runs on **DFW only** (single metro, no geography confound). Houston→Jacksonville are month-two pipeline, banked now because credits expire. Each fresh-metro run: POST → read estimate → confirm → monitor with auto-cancel at the ceiling.

## Coverage map (vertical × metro)
Status: ✅ done · 🟡 partial · ⬜ planned · 🚫 excluded

### Real Estate (month-one priority)
| Metro | Status | Usable leads | Notes |
|---|---|---|---|
| Dallas–Fort Worth, TX | ✅ done | ~300 | Runs 001+002. 846 rows total, ~298–303 qualified usable. Carries the A/B (~150/arm). Do not top up further — marginal cost here is now ~8.16/lead. |
| Houston, TX | ✅ done | ~278 | Run 003. 488 rows, ~1,625 cr (fresh run undershot to 33; grow follow-up burst to 488 and overshot). Own workspace/table. |
| San Antonio, TX | ✅ done | ~69 | Run 004. 121 rows, ~410 cr. Tight control (small ask + 330 ceiling + 10s polls). Own workspace/table. |
| Tampa, FL | 🟡 partial | ~17 | Run 005. 30 rows, ~130 cr (fresh run undershot, completed naturally). Thin — top up next cycle. Own workspace/table. |
| Jacksonville, FL | 🟡 partial | ~18 | Run 006. 31 rows, ~110 cr. First run stalled `incomplete` (0 spend, no table); recovery follow-up on same agent built it (Recipe 6). Completed naturally below ceiling — thin, Tampa-shaped. Own workspace/table. |
| Orlando, FL | ✅ done | ~128 | Run 007. Fresh (34 rows) undershot, then a grow-to-"80" burst to **228 rows total** and drained the budget to 0 (~778 cr Orlando lifetime; 640 cr on the final drain alone). 216 readable / 128 usable personal email. ~20 Email cells left unfinished (out of credits). Best usable yield outside DFW/Houston. |
| Bench: Charlotte/Raleigh NC, Charleston/Greenville SC, Phoenix/Tucson AZ, Nashville/Knoxville TN, Boise ID, Huntsville AL | ⬜ planned | — | Top up here if a primary metro runs short. |
| NYC, SF/Bay, LA, Boston, Seattle, DC, + Hartford/Buffalo/Providence | 🚫 excluded | — | Saturated outreach, gatekept, polished corporate sites, low independent-agent autonomy. Do not target for cold email. |

### Home & Field Services (month-one) — ⬜ not started
### E-commerce / DTC (month-two) — ⬜ not started

---

## Run history

### Run 001 — Real Estate — Dallas–Fort Worth, TX
- **Date:** 2026-06-20
- **Purpose:** calibrate credits-per-lead for the US Real Estate A/B test (chatbot vs website). Intended as a 100-lead calibration.
- **ICP:** independent agents / boutique brokerage owners (broker-owner, team lead, or solo) who run their own marketing + website; explicitly NOT agents whose only web presence is a national-franchise profile page (Keller Williams / Fathom etc. filtered out automatically).
- **Fields sourced:** First Name, Owner Name, Brokerage/Team, City, Website, Independent? (qualifier), Direct Email (personal, no generic), Fit Score. **No phone.**
- **Requested:** 100 → **Delivered:** ~305 rows, **173 usable** (personal email), 0 generic, 132 no-email.
- **Credits:** spent **928.25** (balance 5,500 → 4,571.75). `creditsPerLead` stat 3.64; **~5.4 credits per usable lead.**
- **Source method:** agent used a Google Maps angle filtered by `INDEPENDENT` ownership type.
- **IDs:**
  - workspaceId: `d16f36ee-d346-497c-98c1-e22c9ebeb1a8`
  - tableId: `c94f7ad0-cb65-45a9-8d9d-b9a16e1bbf5a` ("DFW Independent Brokers & Agents")
  - agentId: `c5e973dc-ab88-4618-aae6-2d8bf1688d19` (reuse this agentId via `POST /agents/:id/runs` to add more DFW leads in the same workspace/context)
  - runId: `v2_run-aSClSowgb561JEgigKmkBB0voPcOd2t5`
  - table URL: https://origami.chat/workspace/d16f36ee-d346-497c-98c1-e22c9ebeb1a8?table=c94f7ad0-cb65-45a9-8d9d-b9a16e1bbf5a
- **Status:** these 173 usable leads are real and ready to split into the A/B test (≈ one full arm). Remaining budget (4,571 credits) covers ~600+ more usable leads.
- **Prompt used:**
  > Find 100 independent real estate agents and boutique brokerage owners in the Dallas-Fort Worth, TX metro. I want the broker-owner, team lead, or solo agent who runs their own marketing and website, not agents whose only web presence is a large national brokerage's profile page. For each lead include: first name, brokerage or team name, city, their own website URL, and a verified direct work email for that specific person (for example jane@brokerage.com), not a generic info@ or office@ address. No phone numbers.

### Run 002 — Real Estate — Dallas–Fort Worth, TX (top-up of Run 001's table)
- **Date:** 2026-06-20
- **Purpose:** top DFW up toward ~200/arm for the A/B, as part of the June spend-down.
- **Method:** follow-up run on the Run 001 agent (`POST /agents/c5e973dc.../runs`, `focusTableIds` = the DFW table). First POST returned an **estimate** (227 leads @ ~8.16 = ~1,850 cr) and waited. I confirmed with a 150-cap "proceed now" prompt.
- **Outcome:** agent ignored the 150 cap, built ~520 new rows; monitor auto-cancelled at the 1,400 ceiling. **Spent ~1,444** (balance 4,571.75 → 3,127.75). DFW table now **846 rows, ~298–303 qualified usable** (was 173).
- **Run IDs:** estimate run `v2_run-p8kpvWj6MlhgPfYhaYP3iwR6DP1gU2D0`; execute run `v2_run-oouxjYeYwzcj9szTI0T9wAYcy5GeKwsN`. Same table/agent/workspace as Run 001.
- **Lesson:** confirm gate ≠ spend cap; the ceiling+cancel monitor is the only real control (see behavior section).

### Run 003 — Real Estate — Houston, TX (fresh metro, month-two pipeline)
- **Date:** 2026-06-20
- **Method:** fresh agent (`POST /agents`, no focusTableIds → own workspace/table). Fresh "find 130" run **undershot to 33 rows / ~92 cr**. A grow follow-up ("add ~150 more") **burst to 488 rows**; monitor cancelled but the queued enrichment settled anyway.
- **Outcome:** **488 rows, ~278 usable est.**, total spend **~1,625 cr** (balance 3,127.75 → 1,502.75).
- **IDs:** agentId `758a7952-5d46-44db-aef8-a53e4d852ad5`; workspaceId `5c0f2526-07a9-4d78-b288-c0079fefa896`; tableId `9784dd0a-22f0-479c-a1a1-2f11b2d7f3ee`; fresh run `v2_run-Ca42wPR5q7ef7lqEyqmb0nuxatACnQY7`; grow run `v2_run-2WqpK5N2uYV6Gr1SwU76WB5MtF2JMKMV`.
- **Lesson:** the grow follow-up caused the runaway; settlement post-cancel ~doubled the spend-at-cancel.

### Run 004 — Real Estate — San Antonio, TX (fresh metro, month-two pipeline)
- **Date:** 2026-06-20
- **Method:** fresh agent, small ask ("find ~70"), ceiling **330** at half-target, polled every 10s. Cancelled at the ceiling; small burst (121 rows) settled cleanly.
- **Outcome:** **121 rows, ~69 usable est.**, total spend **~410 cr** (balance 1,502.75 → 1,093). Best-controlled run of the session — the half-ceiling heuristic worked.
- **IDs:** agentId `f8034af0-b505-47f7-ad2a-b214b841a865`; workspaceId `a759c8a6-e5cd-4db9-8d5f-b1f4718f9894`; tableId `f2ce8963-466d-4190-9e08-5e0663b43638`; run `v2_run-jFyBLYOwXbyIZETN2vTB2uDe82Q1ux31`.

### Run 005 — Real Estate — Tampa, FL (fresh metro, month-two pipeline)
- **Date:** 2026-06-20
- **Method:** fresh agent, small ask, 330 ceiling. **Undershot** — completed naturally before the ceiling.
- **Outcome:** **30 rows, ~17 usable est.**, ~130 cr (balance 1,093 → 963). Thin; leave for now, top up next cycle.
- **IDs:** agentId `e50cddc9-dea6-47d8-8c9f-27c750568f04`; workspaceId `5a8fcdac-3c48-4e43-b863-e9c13a357db2`; tableId `338c0462-edda-4485-a532-ce05738c04c2`; run `v2_run-tfbV3cq9zfdpwuqx3XSp50Jg0ZeszAnN`.

### Run 006 — Real Estate — Jacksonville, FL (fresh metro, month-two pipeline)
- **Date:** 2026-06-20
- **Method:** fresh agent, small ask, 330 ceiling, 10s polls. **First run STALLED** at `status: incomplete` (0 credits spent, no table, ~13 min at steps 1/30). Recovered with a follow-up run on the **same agent** ("the previous run ended without building the table; build it now") per Recipe 6 — the stall cost nothing. Recovery run completed naturally below the ceiling.
- **Outcome:** **31 rows, ~18 usable est.**, ~110 cr (balance 963 → 853.25). Thin (Tampa-shaped); top up next cycle. Web-verified earlier as a correct target (resilient demand, NE/Midwest in-migration online buyers, healthy independent layer).
- **IDs:** agentId `a2b0c216-97ea-4f86-bc1d-78e18d111d11`; tableId `5adc8ab7-229c-4c57-9aae-71f3af431017`; stalled run `v2_run-GDSb9r1KHo8JfUfNLxQx3S9OQ0HunWbP`; recovery run `v2_run-7zgpm24PuPCSqEmw078TNmqwQdi42vZI`.
- **Lesson:** fresh-run stall (`incomplete`, 0 spend) is recoverable for free on the same agent — never re-create the agent (you'd pay for the research twice).

### Run 007 — Real Estate — Orlando, FL (fresh metro, month-two pipeline)
- **Date:** 2026-06-20
- **Method:** fresh agent, small ask ("find 70"), 330 ceiling, 10s polls. **Undershot** — completed naturally below the ceiling (4th FL fresh run to land thin; the bimodal split favors thin in FL metros).
- **Outcome (fresh):** **34 rows, ~20 usable est.**, ~137.5 cr (balance 853.25 → 715.75).
- **Grow 007b (the estimate gate):** grow "add ~120 more" came back `completed` in <10s, **0 spend**, no table — the agent surfaced the estimate-and-confirm gate in `response.text` (NOT in `todo.pendingQuestions`): "8.91 cr/qualified lead; 120 = ~1,069 cr but you have 715.75; balance covers ~80." Reading the gate prose is free (data plane). Marginal cost in a freshly-mined metro = **8.91/qualified** (tracks the ~8.16 calibration).
- **Grow 007c (the drain to 0):** confirmed "Option 1: 80 leads now." Agent ignored the 80 count (as always) and **burst to 228 rows**; spend accelerated 75→150 cr per 10s poll and hit **exactly 0** before the floor-16 backstop fired (cancel landed at bal=0 → `cancelled`). **Drain spent 640.75 cr**; balance 715.75 → **0**.
- **Outcome (Orlando total):** **228 rows / 216 readable / 128 usable personal email**, ~778 cr lifetime. ~20 Email cells stuck `running` + 21 `errored` (out of credits — they never charge, just never finish).
- **IDs:** agentId `e4661f29-72dd-4645-989d-845efab9ee65`; workspaceId `101e7fec-f9f4-4eae-b0da-811a873f35d7`; tableId `f6cdad3c-3a2b-4306-81c3-cc13704b5a70`; fresh run `v2_run-k5hqdEGZAfZ5aLP93Ws6GRuIgWXZ4E0C`; grow(gate) run `v2_run-NBsdjd0HL8mWuF3MbdPvVjmuOL1U8zcY`; drain run `v2_run-RpQHMSVSUxzZfRD6bKNLXrvCZFOUTljg`.
- **Lessons (spend-down):** (1) when fresh runs keep landing thin, a grow is the efficient credit-consumer — reliably bigger batch + fattens the metro. (2) To **deliberately drain to ~0**, a grow's overshoot is a feature not a bug — Origami can't charge past the balance, so a confirmed grow simply consumes whatever's left. (3) But the drain is FAST (~75–150 cr/10s and accelerating) — a 10s-poll floor backstop can be overshot; for a true hard cap you'd need server-side `maxCredits`. (4) At balance 0, in-flight Email cells freeze `running` and never resolve — expect ~20 unfinished cells; usable count is what's already populated, not leadCount.

---

---

## Campaign audit — 2026-07-04 (sequencer, not list building)

Full read-only API audit of the DFW/Houston send campaign (workspace `252cddca-28cb-4688-9120-e5514bf9646d`, table `81669abd-d621-48b8-8b57-920836665906` "iyara-re-leads-QUALIFIED-by-city", 655 leads; sequence columns: website `2755c8f9-...`, chatbot `7e6b34ea-...`).

- **Launched 2026-06-24; NEVER stopped** — 60 sends/day through 2026-07-04 despite Adarsh believing it was stopped. 657 sent, 246 contacted (123/arm), 175 completed 3 touches. Pause was permission-blocked in-session; command handed to Adarsh (see `IYARA-COLD-EMAIL-GTM-V2.md` §2).
- **Results:** 4 replies (1.6%, under the 3% floor), 3 bounces (1.2%), 3 send-failures. Repliers: Tricia Andrews/Local Pro Realty (got the 6/28 demo), Chris Bentley, Jeff Reinhard, Steve Fithian (status unknown — inbox sweep required).
- **Sent-copy defects (measured):** 246/246 T1 subjects carried "$" + the fabricated "$20k/day"/"700k arrivals" claims; 62 sends had a garbled company merge; 54 sends greeted "Hi there"; 133 unsent website drafts contain em dashes. Root cause: sequencer free-wrote from a prose brief with an empty workspace KB.
- **Fix set (2026-07-04):** `IYARA-COLD-EMAIL-GTM-V2.md` (strategy + credit allocation) · `IYARA-COLD-EMAIL-COPY-STANDARDS.md` (QA gate) · `IYARA-ORIGAMI-KNOWLEDGE-BASE.md` (upload to workspace) · `iyara-labs-real-estate-ab-sequences-v5.md` (locked templates + generation contract). All in memory folder + Downloads.
- **API gotchas found:** `GET /sequences/:id` rate-limits at ~8 concurrent (fetch sequentially, honor Retry-After); `GET /workspaces/:id/documents` 500s on this workspace (use UI for KB upload); sequence row cells carry draft `email_body`/`subject_line` — QA-scannable for free via `rows?cells=flat`.

## Linked files
- Cold-email copy: **`cold-email-sequences.md` (current — rewritten 2026-07-13 in the GTM rebuild, AI-visibility-audit hook)**; `iyara-labs-real-estate-ab-sequences-v5.md` / `IYARA-COLD-EMAIL-GTM-V2.md` / `IYARA-COLD-EMAIL-COPY-STANDARDS.md` are the 2026-07-04 fix-set for the fabricated-stat incident below — **historical, superseded by the 07-13 rewrite.** Do not resend the v5 templates.
- GTM: `gtm.md` (current — two-lane model, wedge, cold-email mechanics)
- Vertical dossier: `verticals/real-estate.md`
