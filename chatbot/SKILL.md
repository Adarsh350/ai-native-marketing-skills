---
name: chatbot
description: Master orchestrator for building an AI chatbot or RAG assistant product. Use when the user says "build a chatbot", "build a RAG assistant", "build an AI support bot", "build a conversational AI", "build a knowledge-base bot", "build an AI agent for our docs", "ship a customer-engagement bot", or invokes /chatbot. Runs brand -> retrieval architecture -> backend/RAG build -> chat UI -> design standards -> audit -> deploy in a gated sequence. NOT for wiring AI into an existing system with no UI (use /implement) or building a data dashboard (use /dashboard).
---

# Chatbot Build Skill (RAG / Conversational AI)

Full pipeline for shipping a production AI chatbot or RAG assistant as a web product. Orchestrates brand anchor -> retrieval design -> scaffold -> RAG/backend build -> chat UI -> design standards -> a11y -> anti-slop -> security -> deploy. Each phase produces a concrete artifact that feeds the next. Never skip a gate. Never start coding before Phase 2 (RAG_DESIGN.md) exists.

> **Taste floor:** TF (website `references/taste-floor.md`) applies everywhere; on app UI the utility-surface scope (TF Definitions) relaxes the §1 label/heading/feature/lead/padding rules and the §3 callout ban. Gradient and glow bans still apply; app-UI figures and status tags are not stats or labels (TF Definitions).

---

## Before Starting

Ask these in a single message. Wait for answers before proceeding:

1. **Iyara or client?** Is this an Iyara-internal/marketing build, or a CLIENT build? (sets the brand-voice gate in Phase 1)
2. **Purpose** — support, lead-qual, internal knowledge, docs Q&A, or other?
3. **Knowledge source(s)** — docs / PDFs / website / database / none yet? Roughly how many documents?
4. **Surface** — does it need its own backend + vector store, or embed into an existing app?
5. **LLM provider** preference + any free-tier / cost ceiling. (No paid-API surprises.)
6. **Auth / scale** — auth required? Multi-tenant? Expected query volume?
7. **Stack** — Next.js + TypeScript default; deploy to Vercel default? Confirm or override.

If the answers reveal this is really a headless integration (no chat UI), stop and route to `/implement`.

---

## Phase 1: Brand & Product Anchor

**Goal:** Produce `PRODUCT.md` (register=product) — single source of truth for tone, users, and purpose.

- **Iyara build:** invoke `iyara-labs` first (brand voice, vertical context, service framing), then capture purpose/users/tone into `PRODUCT.md`.
- **Client build:** invoke `ui` (impeccable mode) and run `$impeccable init` to generate `PRODUCT.md` from the intake answers.

**Gate:** `PRODUCT.md` exists, is non-empty, has no `[TODO]` markers, and contains `register: product`. (For an Iyara hand-written PRODUCT.md, set `register: product` explicitly; `$impeccable init` writes it for client builds. `ui` (impeccable mode) selects brand-vs-product behavior off this field.)

---

## Phase 2: Retrieval Architecture

**Goal:** Design the RAG pipeline before any code.

- **Invoke `rag-architect`** — using `PRODUCT.md` + the knowledge-source facts, decide: chunking strategy, embedding model, vector DB choice, retrieval strategy (and reranking if needed), and an eval plan.
- Output: `RAG_DESIGN.md`.

**Gate:** `RAG_DESIGN.md` exists with a chosen vector store and chunking strategy.

---

## Phase 3: Project Scaffold *(conditional)*

**Goal:** Stand up the app shell, only if this is a standalone product.

- **Standalone app with auth:** invoke `saas-scaffolder` to generate the Next.js + TypeScript shell (auth, DB wiring, app structure).
- **Embedding into an existing app:** SKIP this phase entirely so nothing in the host app is overwritten.

**Gate:** `npm run build` passes (or host app confirmed).

---

## Phase 4: RAG / Backend Build

**Goal:** Implement ingestion, retrieval, and the chat API exactly to `RAG_DESIGN.md`.

- This is a direct implementation guided by `RAG_DESIGN.md` (the `rag-architect` output) — `rag-architect` designs the pipeline; no separate build skill is needed. **Invoke `ui` (output-skill mode)** to enforce complete output (no placeholders, no `// TODO`, no truncation).
- Build ingestion + embedding, retrieval, and chat API routes. If Phase 3 scaffolded a schema, **extend it** — never regenerate the base schema.
- Enforce the cost ceiling from intake; never call a paid API without it being flagged in Phase 1.

**Gate:** all routes compile; a test query returns a grounded, citation-backed answer.

---

## Phase 4b: RAG Eval

**Goal:** Prove retrieval quality before investing in UI or shipping.

- Execute the eval set defined in `RAG_DESIGN.md` (e.g. RAGAS faithfulness, Precision@K, Recall@K) against a golden Q&A set. (The first paid LLM calls happen in Phase 4 and here — confirm the Phase 1 cost ceiling is set before running so the first spend is the flagged one.)

**Gate:** eval meets the thresholds written into `RAG_DESIGN.md`. If it fails, fix retrieval (chunking / embeddings / reranking) before proceeding — do not paper over a weak pipeline with UI.

---

## Phase 5: Chat UI

**Goal:** Build the conversational interface.

- **Invoke `ui` (impeccable mode)** — first run `$impeccable shape` and get **explicit user confirmation of the shape brief** (PRODUCT.md / `init` never satisfies the shape gate), then build it as new-work (`reference/new-work.md`, register=product; `craft` is only a deprecated alias in 4.6). Read PRODUCT.md and DESIGN.md directly (the `ui` router bans the context launcher), then `reference/craft-floor.md`, before editing files.
- **Use `shadcn-ui`** for accessible primitives (input, scroll area, dialog).
- Build: message list, input, streaming responses, citation display, and empty / loading / error states.
- **Copy rule:** all user-facing strings (greetings, fallbacks, CTAs) are written via `human-writing`. For Iyara surfaces, the **em-dash ban** applies (use commas, colons, semicolons, periods).

**Gate:** UI renders; streaming and citation display work.

---

## Phase 6: Design Standards

**Goal:** Lock tokens and craft after the UI exists.

- **Invoke `ui` (soft-skill mode)** -> then **`ui` (taste-skill mode)** — extract fonts/spacing/shadows and enforce metric-based craft + hardware-accelerated CSS. (when invoked from the `website` skill: skip soft-skill; on a marketing or public page, `website/references/taste-floor.md` wins (its utility-surface scope covers app UI))
- Output: `DESIGN.md`.

**Gate:** `DESIGN.md` exists.

---

## Phase 7: Accessibility Audit

- **Invoke `a11y-audit`** — WCAG 2.2 AA: keyboard nav, contrast, and ARIA on the live chat region (`aria-live` for streamed messages).

**Gate:** scanner reports 0 critical violations.

---

## Phase 8: Anti-Slop Visual Pass

- **Invoke `ui` (redesign-skill mode)** — remove generic AI patterns. This is the **LAST UI MUTATION** in the chain.

**Gate:** redesign complete; no further mutating pass after this.

---

## Phase 8b: Post-Redesign A11y Re-Verify (verify-only)

**Goal:** Catch any contrast/ARIA regression that `ui` (redesign-skill mode) (which rewrites colors, shadows, and accent count) may have reintroduced.

- **Invoke `a11y-audit` in contrast + ARIA-survival mode only** — this is a CHECK, not a redesign. If it finds a failure, fix the specific token/attribute and re-run the check; never re-run `ui` (redesign-skill mode) (avoids a redesign<->a11y loop).

**Gate:** contrast passes AA and ARIA on the live chat region survives. Nothing mutates the UI after this verify.

---

## Phase 9: Security Review

- **Invoke `security-review`** — no secrets in client code; prompt-injection guardrails on retrieved content; outbound allowlist; `npm audit` clean. Also run the LLM-specific checklist in `ai-security.md` (injection test set, indirect injection via retrieved content, guardrail layers, tool-abuse controls). Pin `next` to >=16.4.1 (or >=15.5.28 on 15.x): the 2026-10-14 security releases fix unauthenticated RCE (`use cache` returning typed arrays; Image Optimization with SVG) and a Server Actions DoS (source: https://github.com/vercel/next.js/releases/tag/v16.4.1, 2026-10-14).

**Gate:** 0 high/critical.

---

## Phase 10: Deploy

- **Invoke `deploy-to-vercel`** — set env vars, deploy, verify the live URL answers a test query.

**Gate:** live URL returned and verified.

---

## Overlap / Ordering Guarantees (why no two skills collide)

- `rag-architect` (P2) only DESIGNS (`.md`); P4 IMPLEMENTS (code). No file overlap; design precedes build.
- `saas-scaffolder` (P3) lays the shell once; P4 EXTENDS its schema, never regenerates it. If embedding, P3 is skipped so the host app is untouched.
- `ui` (impeccable mode) (P5) builds the UI; `ui` (soft-skill mode)/`ui` (taste-skill mode) (P6) enforce tokens AFTER. Different jobs, correct order.
- `shadcn-ui` (P5) supplies primitives; `ui` (impeccable mode) composes/styles them. Complementary.
- **Visual-mutation -> verify rule (load-bearing):** any visual-mutating pass (impeccable new-work, `soft`/`taste` token changes, `ui` (redesign-skill mode)) must be followed by a verify-only contrast/a11y check. `a11y-audit` (P7) fixes structure/contrast/ARIA; `ui` (redesign-skill mode) (P8) is the LAST mutation; `a11y-audit` re-verify (P8b) confirms redesign did not reintroduce a failure. Order must not be reversed.

## Phase 11: Client Onboarding *(Iyara client delivery only)*

**Goal:** Set the client up for success and establish the expansion arc.

- **Skip** for internal Iyara builds.
- **Run** for all Iyara client deliveries: **invoke `customer-success-manager`** — produce a structured onboarding plan: kickoff agenda, 30/60/90-day success milestones, health-check cadence, and the natural next-rung conversation (chatbot → dashboard is the default next step).
- Confirm with Adarsh before sending anything to the client. Kickoff scheduling via Cal.com MCP.

**Gate:** onboarding plan exists; kickoff meeting scheduled.

---

## Iyara Compliance

`iyara-labs` first for Iyara builds. All bot copy via `human-writing` with the em-dash ban on Iyara surfaces. No paid-API call without flagging (captured in intake, enforced at P4). Default path: Next.js -> GitHub (Adarsh350) -> Vercel.

## Phase Order Summary

| Phase | Skill | Artifact | Gate |
|---|---|---|---|
| 1. Brand anchor | `iyara-labs` (Iyara) / `impeccable init` (client) | PRODUCT.md | exists, no TODO, `register: product` |
| 2. Retrieval design | `rag-architect` | RAG_DESIGN.md | vector store + chunking chosen |
| 3. Scaffold *(cond.)* | `saas-scaffolder` | app shell | build passes / host confirmed |
| 4. RAG build | `ui` (output-skill mode) + impl | ingestion + chat API | grounded test answer |
| 4b. RAG eval | eval set (RAGAS/P@K/R@K) | eval report | meets RAG_DESIGN.md thresholds |
| 5. Chat UI | `impeccable shape`->new-work + `shadcn-ui` | chat interface | shape brief confirmed; streaming + citations work |
| 6. Design standards | `ui` (soft-skill mode) -> `ui` (taste-skill mode) (when invoked from the `website` skill: skip soft-skill; on a marketing or public page, `website/references/taste-floor.md` wins (its utility-surface scope covers app UI)) | DESIGN.md | exists |
| 7. A11y | `a11y-audit` | WCAG fixes | 0 critical |
| 8. Anti-slop | `ui` (redesign-skill mode) | final UI | last UI MUTATION |
| 8b. A11y re-verify | `a11y-audit` (verify-only) | contrast/ARIA confirmed | AA passes post-redesign |
| 9. Security | `security-review` | audit | 0 high/critical |
| 10. Deploy | `deploy-to-vercel` | live URL | verified |
| 11. Client onboarding *(Iyara client delivery only)* | `customer-success-manager` | onboarding plan + kickoff | kickoff scheduled / skipped (internal build) |

---

## Field Updates (verified 2026-10-18)

**Model request constraints (check the migration guide before any model swap)**
- Claude Sonnet 5.5 (`claude-sonnet-5-5`), Opus 5.5 (`claude-opus-5-5`), Haiku 5.5 (`claude-haiku-5-5`): thinking budgets (`budget_tokens`), non-default `temperature`/`top_p`/`top_k` and assistant prefill return 400; forced `tool_choice` (`any`/`tool`) returns 400 on Sonnet 5.5 and Opus 5.5, so use `auto`/`none` plus strict tool use or structured outputs. Thinking cannot be disabled on Opus 5.5 (use `effort`); Sonnet 5.5 accepts `adaptive` or `between_tools` (`between_tools` rejected at xhigh/max effort), not `disabled`. Strip these when routing a request to a different model. (source: https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide, https://platform.claude.com/docs/en/models/opus-5-5/migration-guide, https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide, 2026-10-18)
- Opus 5.5 is $4/$20 per MTok with a 1M context window. Sonnet 5.5 prompt-cache reads are $0.10/MTok (previously $0.20/MTok for Sonnet 5.5); use this in the Phase 1 cost-ceiling math. (source: https://platform.claude.com/docs/en/about-claude/pricing, 2026-10-07)
- Claude cache diagnostics: pass the `diagnostics` object on every turn (`previous_message_id: null` on the first) and the API reports where the cached prefix diverged (model, system, tools, messages). Use it when RAG context ordering or injected timestamps break caching. (source: https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics, 2026-09-23)
- Gemini: `temperature`, `top_p`, `top_k` are deprecated on Gemini 3.6 Flash and 3.5 Flash-Lite; do not set them, and pin current model IDs rather than retired ones. `gemini-embedding-2` is GA and also powers multimodal File Search (grounding metadata `media_id`, `page_numbers`); a candidate embedding model for Phase 2, pricing to verify. (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-07-21 / 2026-04-22 / 2026-05-05)
- OpenAI Assistants API was sunset 2026-08-26; build conversation state on the Responses API. (source: https://developers.openai.com/api/docs/assistants/migration, 2026-08-26)

**Next.js**
- Next.js 16.4 recommends Cache Components for every app; scaffold with `cacheComponents: true` and `partialPrefetching: true` and use `use cache` with `cacheLife` rather than implicit App Router caching. Streaming chat routes stay dynamic; cache only static shell and retrieval-independent data. (source: https://nextjs.org/blog/next-16-4, 2026-10-06)

## Field Updates (verified 2026-10-31)

**API and provider changes**
- Anthropic API version 2026-10-21 is now the SDK default. Python 2.0.0, TypeScript 1.0.0, Go 2.0.0 and Java 3.0.0 ship breaking changes (and move from MIT to Apache 2.0): pin the SDK major, pin the API version, and read the migration guide when setting up the Phase 4 backend. (source: https://platform.claude.com/docs/en/api/migration-2026-10-21, 2026-10-21)
- Messages and Token Counting request limit on the first-party Claude API is 128 MB (was 32 MB); revisit file-upload and document-ingestion size limits and chunking thresholds. (source: https://platform.claude.com/docs/en/api/overview#request-size-limits, 2026-10-28)
- OpenAI Responses API prompt caching offers 12-hour retention with cache writes at 2.5x input price; include it, and compare against Anthropic cache-write pricing, in the Phase 1 cost-ceiling math when choosing a provider. (source: https://developers.openai.com/api/docs/guides/prompt-caching, 2026-10-20)
- OpenAI GPT-6.1 Terra (visual reasoning, computer use, natural writing; v1/responses and v1/chat/completions) is a current OpenAI option; GPT-6 Rosalind is trusted-access organizations only. (source: https://developers.openai.com/api/docs/models/gpt-6.1-terra, 2026-10-26)
- Gemini: new paid-tier projects store generateContent, streamGenerateContent and batchGenerateContent requests by default (`store=true`); existing projects keep their setting. For chat transcripts or client data, send `store=false` per request and check the Logs and Datasets panel before launch. Gemini Computer Use is GA on the Interactions and GenerateContent APIs, a browser/desktop agent option alongside Claude computer use with its own tool wiring. (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-10-26 / 2026-10-30)

**Technique additions (from upstream skill repos, 2026-10-31)**
- Voice bots (Iyara Voice Agents line): Gemini Live API gives real-time voice/video over WebSocket only (use LiveKit or Pipecat partners for WebRTC), with VAD interruption handling, transcripts, session resumption and ephemeral tokens so the browser never holds the API key. Test interruption (barge-in) and latency before choosing speech-to-speech vs an STT-LLM-TTS pipeline. (source: sickn33/agentic-awesome-skills gemini-live-api-dev, 2026-10-31)
- Gemini Interactions API: stateful multi-turn via `previous_interaction_id` continuation plus background Deep Research agents; an alternative to hand-rolled history for Gemini builds. (source: sickn33/agentic-awesome-skills gemini-interactions-api, 2026-10-31)
- Retry and deadlines: set a per-call deadline as well as loop limits, retry only retry-safe operations honoring provider retry guidance, and treat a timeout after a side effect as unknown, not as "did nothing". Dispatch only exact registered tools after schema and authorization checks. Two tenants with the same prompt must produce different cache keys. (source: sickn33/agentic-awesome-skills llm-app-patterns, 2026-10-31)
- Memory and multi-tenant: one namespace per verified tenant/user, records carry ID, source evidence and timestamp, retrieval is bounded, and a test proves tenant B cannot retrieve or consolidate tenant A's records. (source: sickn33/agentic-awesome-skills agent-memory-systems, 2026-10-31)
- Agent security (add to the Phase 9 review alongside `ai-security.md`): bind human approval to the exact tool operation and arguments and recheck immediately before execution; include cross-tenant leakage checks (shared memory, vector store, cache); prompt text is never a permission boundary. (source: sickn33/agentic-awesome-skills ai-agent-security, 2026-10-31)
