---
name: whatsapp
description: Master orchestrator for building a WhatsApp bot on the WhatsApp Cloud API (Meta). Use when the user says "build a WhatsApp bot", "WhatsApp chatbot", "WhatsApp automation", "WhatsApp Business API bot", "lead-qual bot on WhatsApp", "Click-to-WhatsApp bot", "WhatsApp customer support bot", or invokes /whatsapp. Runs brand -> POLICY-FIRST gate -> conversation/RAG design -> data layer -> Cloud API integration -> templates -> security -> deploy + webhook registration. NOT for a web chat product (use /chatbot) or generic system automation (use /implement).
---

# WhatsApp Bot Skill (WhatsApp Cloud API)

Builds a compliant WhatsApp bot on Meta's WhatsApp Cloud API. The dominant constraint is POLICY, not retrieval: the 24-hour customer-service window, pre-approved templates with a mandatory opt-out variable, opt-in capture, and immediate opt-out honoring. **The most common failure is jumping to code before establishing the policy constraints** - so Phase 2 is a hard gate that can block the whole build. No web UI is built here; the surface is WhatsApp itself.

---

## Before Starting

Ask these in a single message. Wait for answers:

1. **Iyara or client?** (sets the brand-voice gate in Phase 1)
2. **Use case** — lead qualification, customer support, booking, notifications, FAQ/docs Q&A, other? (must be a permitted WhatsApp use case)
3. **Entry point** — how do users start: Click-to-WhatsApp ad, website widget, QR, existing number? (defines opt-in)
4. **Knowledge-grounded?** — does it answer from documents/a knowledge base (needs RAG), or is it a flow/menu bot (no RAG)?
5. **Human handoff** — when must a qualified lead / hard case route to a human, and to where (Slack/CRM/inbox)?
6. **WABA status** — is there a Meta Business Account + WhatsApp Business Account + verified number already, or do we set it up?
7. **Runtime + LLM** — where does the webhook run (Vercel/worker/their infra)? LLM provider + cost ceiling (no paid-API surprise).

---

## Phase 1: Brand & Product Anchor

- **Iyara build:** invoke `iyara-labs`, then write `PRODUCT.md` (register=product).
- **Client build:** invoke `ui` (impeccable mode) -> `$impeccable teach`.

**Gate:** `PRODUCT.md` exists, non-empty, no `[TODO]`, contains `register: product`.

---

## Phase 2: Policy & Constraints (POLICY-FIRST HARD GATE)

**Goal:** Establish every WhatsApp rule the bot must obey BEFORE any design or code. Write `WHATSAPP_POLICY.md`:

- **24-hour customer-service window:** free-form replies only within 24h of the user's last message; outside it, only pre-approved templates may open a conversation.
- **Templates:** which templates are needed; each must carry a **mandatory opt-out variable/line**; note Meta approval (1 min-24h; common rejections: ambiguous content, missing opt-out, commerce-policy breach).
- **Opt-in:** the bot may only message users who initiated (Click-to-WhatsApp/widget) or explicitly opted in. No unsolicited messages.
- **Opt-out:** must be honored immediately and recorded.
- **Human handoff:** the exact rule for routing qualified leads / hard cases to a human, and where.
- **Webhook verification:** GET challenge echo (verify token) + `X-Hub-Signature-256` validation on inbound POSTs.

**Gate (HARD):** `WHATSAPP_POLICY.md` exists and is acknowledged. The build cannot proceed until it does. If the use case is not WhatsApp-permitted, stop here.
- **Pricing and billing currency (check before any send volume plan):** per-message cost depends on category, volume tier and recipient country, and Meta changes prices only on the 1st day of a quarter (Jan 1, Apr 1, Jul 1, Oct 1). Never hard-code rates; link Meta's current pricing page and record the WABA's billing currency. Authentication-international has its own rate. A Messaging account's currency is chosen at creation; to change it use the Currency Migration API (available since 2026-06-01, verify endpoint details in Meta docs). Brazil: eligible customers can create BRL accounts since 2026-07-01, must migrate all accounts to BRL by 2027-06-30, and from 2027-07-01 Meta stops delivering messages from their non-BRL accounts. (source: https://developers.facebook.com/docs/whatsapp/pricing, 2026-10-18)
  - India: eligible customers must migrate non-INR Messaging accounts to INR by 2026-12-31; from 2027-01-01 Meta stops delivering messages from non-INR accounts. Check the WABA billing currency, same as the Brazil rule. (source: https://developers.facebook.com/docs/whatsapp/pricing, 2026-10-23)
  - Governments and non-profits: a free service-message policy applies from 2026-10-01 to eligible senders, ending 2027-12-31. Check eligibility via the `service_pricing_policy` field before assuming service messages are free, and re-check pricing before the end date. (source: https://developers.facebook.com/docs/whatsapp/pricing, 2026-10-23)

---

## Phase 3: Conversation / RAG Design *(conditional)*

- **Knowledge-grounded bot:** invoke `rag-architect` -> `RAG_DESIGN.md` (chunking, embeddings, vector store, retrieval, eval plan).
- **Flow / menu bot:** SKIP RAG; instead map the conversation flow (states, menus, fallbacks) into `FLOW.md`.

**Gate:** `RAG_DESIGN.md` (or `FLOW.md`) exists with the conversation model defined.

---

## Phase 4: Data Layer

- **Invoke `database-designer`** — model: opt-in records, per-contact 24-hour-window state, message log, opt-out flags, and (if RAG) the vector store.

**Gate:** schema migrates cleanly; opt-in + window-state + opt-out tables exist.

---

## Phase 5: Cloud API Integration Build

- **Build the webhook + Graph API integration** wrapped in **`ui` (output-skill mode)** (no placeholders). Use a direct Next.js (or runtime) route for the webhook; invoke `mcp-server-builder` ONLY if the bot ALSO exposes typed tools to the LLM (not required for a plain webhook). Build:
  - Inbound webhook: **GET challenge verification** (echo `hub.challenge` with the verify token) + **`X-Hub-Signature-256` validation** on POSTs.
  - Inbound handler: parse message, enforce the 24h-window logic, RAG/flow response, opt-out detection.
  - Outbound: POST to Graph API `/{phone-number-id}/messages` (free-form inside window; approved template outside it) using a **System User Access Token from env**.
  - **Human-handoff routing** per `WHATSAPP_POLICY.md` (route qualified leads / hard cases to the human destination).
  - **Replay safety:** HMAC signature alone does not stop replayed webhooks. Enqueue the payload before acking 200, and dedupe inbound messages by message ID. (technique from sickn33/agentic-awesome-skills whatsapp-cloud-api, 2026-10-31)
  - **Send idempotency:** check template status (approved) before a template send; after an uncertain send (timeout/5xx), look up the returned message ID/status instead of blind-retrying, to avoid duplicate messages. (technique from sickn33/agentic-awesome-skills whatsapp-automation, 2026-10-31)

**Gate:** webhook verifies (GET challenge + signature); the IN-WINDOW free-form round-trip (inbound message -> grounded/flow reply) works against a test number; opt-out path flips the flag. (The outside-window TEMPLATE send path needs Phase 6 templates approved by Meta, so it is verified at Phase 8, not here.)

---

## Phase 6: Templates & Conversational Copy

- **Invoke `human-writing`** (+ `iyara-labs` for Iyara) — write template copy and in-window conversational copy. **Every template includes the opt-out variable.** Submit templates for Meta approval.

**Gate:** templates drafted with opt-out; **em-dash ban** on Iyara copy; templates submitted/approved.

---

## Phase 7: Security Review

- **Invoke `security-review`** — `X-Hub-Signature-256` verified on every inbound, System User token + secrets in env only, opt-out enforced before any send, no PII leakage in logs, `npm audit` clean.

**Gate:** 0 high/critical; signature verification confirmed.

---

## Phase 8: Deploy + Webhook Registration + Handoff

- **Invoke `deploy-to-vercel`** (or the chosen runtime). Register the webhook URL + verify token in the Meta Developer portal; subscribe to message events.
- Write an ops/handoff doc including a **rollback/decommission** section (disable webhook, rotate/revoke the System User token, pause templates).

**Gate:** live webhook receives a real WhatsApp message and replies (in-window); at least one APPROVED template sends successfully outside the window (verifies the template path deferred from Phase 5); handoff + rollback doc written.

---

## Overlap / Ordering Guarantees

- **Policy-first is load-bearing:** Phase 2 (`WHATSAPP_POLICY.md`) gates everything; design/code cannot start until policy is fixed. This is the documented #1 failure mode for WhatsApp bots.
- **`rag-architect` (P3) vs the P5 build:** P3 designs (`.md`); P5 implements. Conditional — skipped entirely for flow bots, so nothing is over-built.
- **`database-designer` (P4) vs P5 build:** P4 owns schema; P5 consumes it. Same separation as `/chatbot` and `/dashboard`.
- **`mcp-server-builder` (P5) vs `security-review` (P7):** builder enforces inline tool/auth safety; security-review is the independent final audit (signature, secrets, opt-out). Audit after build.
- **Distinct from `/chatbot`** (web RAG product with a UI) and **`/implement`** (generic MCP/automation into a stack): WhatsApp is a regulated third-party messaging channel whose policy/template/window constraints and opt-in/opt-out machinery exist in neither. No UI phase; no `redesign`/visual-mutation step, so the global visual-verify rule does not apply here.

## Iyara Compliance

`iyara-labs` first for Iyara builds. Template + conversational copy via `human-writing` with the **em-dash ban** on Iyara surfaces. **No secrets in code** (System User token via env). **No paid-API surprise** (intake captures LLM cost ceiling). No unsolicited messages (opt-in enforced). PowerShell-compatible commands; Next.js webhook -> GitHub (Adarsh350) -> Vercel default.

## Phase Order Summary

| Phase | Skill | Artifact | Gate |
|---|---|---|---|
| 1. Brand anchor | `iyara-labs` / `impeccable teach` | PRODUCT.md | exists, `register: product` |
| 2. Policy (HARD gate) | (chain-owned) | WHATSAPP_POLICY.md | exists + acknowledged; use case permitted |
| 3. Conversation/RAG *(cond.)* | `rag-architect` / flow map | RAG_DESIGN.md or FLOW.md | conversation model defined |
| 4. Data layer | `database-designer` | schema | opt-in/window/opt-out tables migrate |
| 5. Integration build | `mcp-server-builder` + `ui` (output-skill mode) | webhook + Graph send | verifies; round-trip works; opt-out flips |
| 6. Templates & copy | `human-writing` (+ `iyara-labs`) | templates | opt-out present; em-dash ban; submitted |
| 7. Security | `security-review` | audit | signature verified; 0 high/critical |
| 8. Deploy + register | `deploy-to-vercel` + Meta portal | live webhook | real message replies; rollback doc |
