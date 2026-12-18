---
name: origami-ops
description: Guardrailed operations for Origami cold-email campaigns and list building. ALWAYS load for any Origami work - campaign status, pause/resume, draft QA, launching sends, list-building runs, credit spend, reply handling, cold email batches. Triggers - origami, sequencer, cold email campaign, drafts, credits, lead list run, resume sending, pause campaign.
---

# Origami Ops — Guardrails

Purpose: Adarsh never has to think about copy quality, lead quality, or runaway state again. The gates below are **mandatory in every session that touches Origami**. Scripts live in `scripts/` (zero-dep Node, free API reads, key from `C:/Users/JobSearch/.env`). Current campaign config (table/columns/workspace) is at the top of `scripts/og.mjs` — update it there when a new campaign table is created; everything else follows.

## The non-negotiable gates

1. **Open with a health check.** First action in any Origami/outreach session:
   `node ~/.claude/skills/origami/modes/origami-ops/scripts/health.mjs`
   Free. Reports credits + days to the 25th reset, LIVE/PAUSED per arm, sequence tallies, repliers by name/email, lead hygiene. Exit 1 = anomalies; surface them to Adarsh before anything else. Never trust memory ("I stopped sending") over this — the June campaign ran 10 days after he believed it stopped.

2. **Nothing sends until QA passes.** Before enabling/resuming ANY sending:
   `node scripts/qa.mjs` (scans pending drafts) must print `VERDICT: CLEAN` (exit 0).
   It enforces the standards doc §6A: em dashes, "$" in subjects, "Hi there", merge artifacts, fabricated claims, superlatives (UAE law), jargon, emoji, exclamations, drafts on incomplete rows. `--all` = audit mode including sent copy. `campaign.mjs resume` physically refuses without `--qa-passed`.

3. **All list building goes through the capped runner.** Never raw `POST /agents`:
   `node scripts/run-list.mjs --prompt-file brief.txt --budget N` (dry run) then `--confirm`.
   It encodes the control recipe: floor at HALF budget, 10s polls, auto-cancel, settlement wait, true-cost report. Flag Adarsh before any run with budget > ~300 credits (no-surprise-costs rule). Log every run in `~/.claude/skills/iyara-labs/origami-runs-log.md`.

4. **Pause/resume via** `node scripts/campaign.mjs status|pause|resume`. Pause is reversible and safe; resume requires the QA flag. Pausing a live campaign still needs Adarsh's explicit instruction.

5. **Copy is generated from documents, never from prose briefs.** The sequencer free-writes when given freedom (June: fabricated stats in 100% of subjects). Generation inputs are exactly: `IYARA-ORIGAMI-COPY-BRIEF.md` (the model-agnostic generation contract) + the v5 templates + the workspace KB (`IYARA-ORIGAMI-KNOWLEDGE-BASE.md`, uploaded via UI — the documents API 500s on this workspace). If the KB isn't in the workspace, stop and say so.

6. **List quality is defined before the run, not after.** Every list-building brief comes from `IYARA-PROSPECTING-SEARCH-PLAYBOOK.md` (ICP filters, disqualifiers, FitScore rubric, per-lane prompts). A run without a playbook brief is a defect.

## Reply protocol (the fulfillment ladder)

Replies are the scarcest asset (4 replies per ~250 contacted in June). Rules:

- **Answer within the hour, same day always.** The reply is never the deliverable; speed is.
- **Ladder, three rungs, each costs more and asks for more:** (1) Loom — record THEIR actual site/listing with real load-speed data, narrate the specific leak, end by offering rung 2, not by giving more. (2) Hero-section preview only (NOT a full homepage) — real domain, headline + one CTA, visibly incomplete (no nav, no other pages), built via `/website` or `/clone-website` on a Vercel preview URL, 1-2 hrs not 1-2 days. Its incompleteness is the point — it proves capability without answering "what's the full thing cost/when." (3) 15-min call (cal.eu/adarsh/quick-chat) — the ONLY place full scope, timeline, and price get resolved.
- **Never skip straight to a full homepage as the free/reply artifact.** It answers both "can they build this" and "what would I get, for free" at once — there's nothing left to pull them onto a call. Local Pro Realty lesson (2026-07): a full custom homepage was built and sent as the reply follow-up; she went silent. Diagnosis was originally logged as "sent a generic link" — corrected 2026-07-05: the actual artifact sent was a complete build, and that was the problem, not underdelivery. Overdelivering the free rung is the same failure mode as underdelivering it: either way, the call becomes optional.
- **Meantime reply when the artifact takes time:** commit to a named day + ask one input question ("Which listing should it feature?"). Buying time with a question keeps the thread alive and increases their investment. Never go silent while building.
- **Dead-thread revival = ship the artifact, not a "just checking in" bump.**

## Standing references

| What | Where |
|---|---|
| Copy law + QA gate definition | `IYARA-COLD-EMAIL-COPY-STANDARDS.md` (memory folder + Downloads) |
| Locked send templates (US A/B + UAE) | `iyara-labs-real-estate-ab-sequences-v5.md` |
| Model-agnostic copy generation contract | `IYARA-ORIGAMI-COPY-BRIEF.md` |
| Search/list-building playbook | `IYARA-PROSPECTING-SEARCH-PLAYBOOK.md` |
| Strategy, credit allocation, decision gates | `IYARA-COLD-EMAIL-GTM-V2.md` |
| Workspace knowledge base (upload via UI) | `IYARA-ORIGAMI-KNOWLEDGE-BASE.md` |
| Run history + credit economics | `~/.claude/skills/iyara-labs/origami-runs-log.md` |
| Domain landmines | memory `domain_outreach.md` |

## Standing automation

`scripts/weekly-check.ps1` + `scripts/install-weekly-task.ps1`: a Windows Scheduled Task ("OrigamiWeeklyHealth", Mondays 09:03, runs late if the machine was asleep) that runs the health check, appends to `~\origami-health.log`, and writes `ORIGAMI-ALERT.txt` to the Desktop only on anomalies. **Registration needs Adarsh to paste the install command once** (agent classifier blocks task registration); check `Get-ScheduledTask -TaskName OrigamiWeeklyHealth` to see whether it's installed. Do NOT use CronCreate for this — it's session-only and silently dies.

## API facts that bite

Reads are free (rows `?cells=flat`, sequences list, credits, campaign state). Sends/drafts cost ZERO credits — credits only buy list building/enrichment. `GET /sequences/:id` rate-limits ~8 concurrent (scripts fetch sequentially). Credits reset the 25th, no rollover; leads persist. Agent row counts overshoot AND undershoot; cancel is weak (settlement ~doubles spend-at-cancel) — hence the capped runner.
