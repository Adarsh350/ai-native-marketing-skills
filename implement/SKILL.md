---
name: implement
description: Master orchestrator for AI implementation at scale - wiring AI, MCP servers, and automation into an existing system. Use when the user says "wire AI into our system", "build an MCP server", "automate this workflow with AI", "integrate AI into our stack", "expose our API to an LLM", "AI implementation", "set up agentic automation", or invokes /implement. Runs scope -> integration design -> MCP/automation build -> data layer -> schedule -> security -> deploy/handoff. NOT for a standalone chatbot (use /chatbot) or dashboard (use /dashboard).
---

# AI Implementation Skill (MCP / Automation at Scale)

Pipeline for wiring AI INTO an existing system: typed tools, MCP servers, and automation - usually headless, with no new end-user UI. Anchored on `mcp-server-builder`, which appears in no other chain. Orchestrates context -> integration plan -> MCP/tool build -> conditional data layer -> conditional scheduling -> security -> deploy/handoff.

---

## Before Starting

Ask these in a single message. Wait for answers:

1. **Route check** — is the real goal actually a chatbot or a dashboard? If yes, stop and route to `/chatbot` or `/dashboard`.
2. **Iyara or client?** (sets engagement framing in Phase 1)
3. **System(s)** — what are we integrating with (APIs, DBs, SaaS tools)? Is there an OpenAPI spec?
4. **Behavior** — what should the AI/automation DO (tasks/tools/workflows), and what triggers it (on-demand, event, cron)?
5. **Runtime** — where does it run (their infra / Vercel / a worker)? Any data-sensitivity constraints?
6. **LLM provider** + cost ceiling. (No paid-API surprise.)
7. **Secrets** — which env vars, and who provisions them?

---

## Phase 1: Context Anchor

**Goal:** Frame the engagement.

- **Iyara engagement:** invoke `iyara-labs` for service framing and tier language; write an engagement-context note (`PRODUCT.md`).
- **Client engagement:** capture context note directly from intake.

**Gate:** context note exists.

---

## Phase 2: Integration Scope & Design

**Goal:** Plan before building anything non-trivial.

- **Invoke `advisor`** (plan phase) for the integration design. The orchestrator then writes `INTEGRATION_PLAN.md` from the advisor's plan output (advisor plans and reviews; it does not own the artifact): tool inventory, trigger model, data flow, and the secrets list.
- Per the advisor workflow: simple integrations proceed; complex ones get the full plan.

**Gate:** `INTEGRATION_PLAN.md` exists with tool inventory, trigger model, and secrets enumerated.

---

## Phase 3: MCP / Tool Build

**Goal:** Build typed tools to spec.

- **Invoke `mcp-server-builder`** + **`ui` (output-skill mode)** — implement the MCP server / tool manifest fully (no placeholders), then validate (e.g. `mcp_validator --strict`).

**Gate:** validator reports 0 errors.

---

## Phase 4: Data Layer *(conditional)*

**Goal:** Persist state only if the integration needs it.

- If the integration is stateful, **invoke `database-designer`** for migrations/schema scoped to integration state (NOT a product schema).
- If stateless, SKIP.

**Gate:** schema migrates cleanly, or phase skipped.

---

## Phase 5: Recurring Automation *(conditional)*

**Goal:** Schedule recurring work if the trigger is cron/event.

- Set up the recurring trigger via a cron/worker on the chosen runtime (Vercel Cron, a worker, or the client's scheduler) — this is the default path, since most `/implement` engagements are not on Origami.
- **Conditional sub-case:** if the recurring task runs ON Origami, **invoke `origami` (origami-scheduled-agents mode)** instead.
- Schedule **default-disabled** until the user confirms.

**Gate:** enable the trigger, observe the REAL event/cron path fire end-to-end once (the actual trigger invokes the job and it completes — a manual run does not prove the wiring), THEN set it back to default-disabled until the user confirms go-live.

---

## Phase 6: Security Review

- **Invoke `security-review`** — independent final audit on top of the builder's own tool-level safety controls: secrets in env only, outbound allowlist, structured errors, no destructive operation without confirmation, `npm audit` clean.
- **Fix → re-review loop:** if the audit finds any high or critical issue, fix it, then re-run `security-review` and `npm audit` on the changed code to confirm the fix landed and introduced no new finding. Repeat until clean (cap 3 cycles). If a high/critical persists after 3 cycles, STOP and surface it to the user with the specific blocker — do not proceed to Phase 7 deploy.

**Gate:** 0 high/critical on a clean re-run after fixes (not just the initial run).

---

## Phase 7: Deploy / Handoff

- If hosted, **invoke `deploy-to-vercel`** (or deploy to the chosen runtime). Produce an ops/handoff doc: how to run it, env vars required, how to enable the scheduled job, AND a **rollback/decommission section** (how to disable the scheduled job, revoke the MCP server/tools, rotate or remove provisioned secrets, and tear down the endpoint).

**Gate:** the MCP manifest loads in a host client (Claude / Cursor) and at least one tool round-trips against staging; endpoint reachable / job enabled; handoff doc written.

---

## Overlap / Ordering Guarantees

- `mcp-server-builder` (P3) is unique to this chain - owns tool-contract design + validation; no overlap with `rag-architect` or `database-designer`.
- `database-designer` (P4) here is CONDITIONAL and scoped to integration state, not a product schema; the chains never run together, so no collision with `/dashboard`.
- `origami` (origami-scheduled-agents mode) (P5) here schedules integration tasks; in `/outreach` it schedules list-building/sending. Same skill, different payload, never overlapping in one run.
- `advisor` (P2) PLANS; `ui` (output-skill mode) (P3) ENFORCES completeness during build. Sequential, no overlap.
- `security-review` (P6) is the independent audit AFTER the builder's inline safety gates. Belt-and-suspenders, correct order.

## Phase 8: Client Onboarding *(Iyara client delivery only)*

**Goal:** Set the client up for success and hand off the running system.

- **Skip** for internal Iyara builds.
- **Run** for all Iyara client deliveries: **invoke `customer-success-manager`** — produce a structured onboarding plan: kickoff agenda, what the integration does and how to monitor it, 30/60/90-day milestones, escalation path when it needs changes, and the natural next-rung conversation (implementation → the next integration or a dashboard on top of it).
- Confirm with Adarsh before sending anything to the client. Kickoff scheduling via Cal.com MCP.

**Gate:** onboarding plan exists; kickoff meeting scheduled.

---

## Iyara Compliance

`iyara-labs` first for Iyara engagements. **No secrets in code** enforced twice (P2 lists them, P6 verifies). **No paid-API surprise** captured at intake, enforced at P3/P5. PowerShell-compatible commands only.

## Phase Order Summary

| Phase | Skill | Artifact | Gate |
|---|---|---|---|
| 1. Context | `iyara-labs` (Iyara) | engagement note | exists |
| 2. Integration design | `advisor` (plan) | INTEGRATION_PLAN.md | tools/triggers/secrets listed |
| 3. MCP/tool build | `mcp-server-builder` + `ui` (output-skill mode) | MCP server | validator 0 errors |
| 4. Data layer *(cond.)* | `database-designer` | migrations | migrates / skipped |
| 5. Schedule *(cond.)* | cron/worker (default) / `origami` (origami-scheduled-agents mode) (Origami) | scheduled job | real trigger fires once; left disabled |
| 6. Security | `security-review` | audit | 0 high/critical on a clean re-run after fixes |
| 7. Deploy/handoff | `deploy-to-vercel` + doc | live endpoint + rollback doc | MCP tool round-trips; reachable; rollback documented |
| 8. Client onboarding *(Iyara client delivery only)* | `customer-success-manager` | onboarding plan + kickoff | kickoff scheduled / skipped (internal build) |

---

## Field Updates (2026-10-18)

Check the live docs before any model swap; these constraints change fast.

**Claude model constraints**
- Sonnet 5.5 (`claude-sonnet-5-5`): `thinking: {"type":"disabled"}` returns 400 (previously accepted on Sonnet 5); use `between_tools` for the lowest thinking setting. Forced `tool_choice` (`any`/`tool`), thinking budgets, sampling params and assistant prefill also return 400. Use `auto` or strict tool use. (source: https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide, 2026-09-28)
- Opus 5.5 (`claude-opus-5-5`): $4/$20 per MTok; adaptive thinking is always on (cannot be disabled, no `budget_tokens`); control depth with `effort`; forced `tool_choice` and non-default sampling params are rejected. (source: https://platform.claude.com/docs/en/models/opus-5-5/migration-guide, 2026-09-22)
- Haiku 5.5 (`claude-haiku-5-5`): adaptive thinking and `effort`; `budget_tokens`, `temperature`/`top_p`/`top_k` and assistant prefill return 400, so strip them when routing requests to Haiku 5.5. (source: https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide, 2026-10-07)
- Cost math: Sonnet 5.5 prompt cache reads are $0.10/MTok (previously $0.20/MTok for Sonnet 5.5), other prices unchanged. (source: https://platform.claude.com/docs/en/about-claude/pricing, 2026-10-07)
- Cache diagnostics (GA): pass the `diagnostics` object with `previous_message_id` on each turn to see where the prompt prefix diverged instead of guessing why `cache_read_input_tokens` dropped to 0. (source: https://platform.claude.com/docs/en/build-with-claude/cache-diagnostics, 2026-09-23)

**Other providers and SDKs**
- OpenAI Assistants API was sunset 2026-08-26; build conversation state on the Responses API. whisper-1 and gpt-4o transcribe models are deprecated (shutdown 2027-02-26), so plan the move to current transcribe models. (source: https://developers.openai.com/api/docs/assistants/migration, 2026-08-26)
- Gemini 3.6 Flash and 3.5 Flash-Lite deprecate `temperature`, `top_p`, `top_k`; stop sending them in examples and templates, control behaviour through prompts and response schemas. (source: https://ai.google.dev/gemini-api/docs/whats-new-gemini-3.6, 2026-07-21)
- Vercel AI SDK 7 is current; write new code against v7 names (not v6 patterns), run `npx @ai-sdk/codemod v7` and review the result by hand, since codemods are partial. (source: https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0, 2026-10-16)

**MCP spec 2026-07-28** (build to this for new servers; source for all: https://modelcontextprotocol.io/specification/2026-07-28/changelog, 2026-07-28)
- Stateless: no `initialize` handshake and no `Mcp-Session-Id`. Each request carries protocol version and client capabilities in `_meta`; implement `server/discover` (MUST). Cross-call state goes through explicit server-minted handles passed as tool arguments.
- Every result carries `resultType` (`complete` or `input_required`). Replace server-initiated `roots/list`, `sampling/createMessage`, `elicitation/create` with an `InputRequiredResult` (`inputRequests`), and expect `inputResponses` on the client's retry.
- Tasks are an opt-in extension (`io.modelcontextprotocol/tasks`): poll with `tasks/get`, send input via `tasks/update`; `tasks/result` and `tasks/list` are gone.
- `subscriptions/listen` replaces the GET stream and `resources/subscribe`; `ping` and `logging/setLevel` are removed; log level is per-request via `_meta`. SSE resumability (`Last-Event-ID`) is removed, so a broken stream means re-sending the request with a new ID.
- Deprecated, do not recommend for new builds: Roots, Sampling, Logging, HTTP+SSE transport, OAuth RFC 7591 Dynamic Client Registration (use Client ID Metadata Documents). Use Streamable HTTP, tool params or resource URIs instead of Roots, direct LLM API calls instead of Sampling.

---

## Multi-Step AI Workflow Rules

Apply when the integration chains more than one model call or agent (used in Phase 2 design and Phase 3 build). (adapted from alirezarezvani/claude-skills/engineering/skills/agent-workflow-designer and engineering/skills/agent-designer)

| Pattern | Use when | Watch out for |
|---|---|---|
| Single call/agent | One bounded task, under ~5 tools | Adding agents you do not need |
| Sequential / pipeline | Strict dependency chain | Slowest stage gates throughput |
| Parallel fan-out/fan-in | Independent subtasks | Validate each output before fan-in |
| Router | Dispatch by intent with a fallback | Missing default route |
| Supervisor / orchestrator | Central decomposition, specialists report back | Supervisor becomes the bottleneck |
| Evaluator loop | Generator plus a quality gate | Cap the loop count |

- Start with the smallest pattern that meets the requirement; record the choice and why in `INTEGRATION_PLAN.md`.
- **Handoff contract per edge:** name the fields passed, their types, and a size bound. Pass targeted artifacts, not full upstream context.
- **Every external model/API call** gets a timeout, a bounded retry with backoff, and output validation before the next step consumes it.
- **Budgets:** set a context budget and a per-step cost cap; dry-run on small inputs before scaling. Tool schemas must validate before an agent is handed them.
- After a pilot run, review logs for success rate, latency, cost per step and the slowest or most failure-prone step; fix the top one and re-run.

---

## Field Updates (2026-10-31)

Additive to the 2026-10-18 block above; check live docs before pinning.

**Claude API**
- API version `2026-10-21` is current and SDKs send it by default. Python 2.0.0, TypeScript 1.0.0, Go 2.0.0 and Java 3.0.0 carry breaking changes (and moved MIT to Apache 2.0): pin the SDK major, read the migration guide, and run the test suite before bumping. (source: https://platform.claude.com/docs/en/api/migration-2026-10-21, 2026-10-21)
- Messages and Token Counting request limit is 128 MB on the first-party API (previously 32 MB); revisit upload-size and chunking thresholds. (source: https://platform.claude.com/docs/en/api/overview#request-size-limits, 2026-10-28)
- Fast mode on `claude-opus-4-8` is deprecated and removed 2026-11-30 (speed-fast requests then error). Opus 5.5 fast mode left research preview 2026-10-15 and needs no beta header; Opus 5 and 4.8 fast mode still need `fast-mode-2026-02-01`. (source: https://platform.claude.com/docs/en/build-with-claude/fast-mode, 2026-10-30)

**Other providers**
- Gemini Computer Use is GA on the Interactions and GenerateContent APIs; list it next to Claude computer use when picking a browser/desktop agent provider (separate tool wiring). (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-10-30)
- Gemini paid-tier: new projects store `generateContent`, `streamGenerateContent` and `batchGenerateContent` requests by default (`store=true`; existing projects keep their setting). For user or client data set `store=false` per request and check Logs and Datasets before launch. (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-10-26)
- Gemini API CLI (`gemini-api`, beta): stateless, zero-dependency client over the Interactions API for scripts, CI and coding agents; beta, so do not make it a hard dependency. (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-10-27)
- OpenAI Responses prompt caching offers 12-hour retention with cache writes at 2.5x input price; put both in cost math and compare against Anthropic cache-write pricing. Medium confidence, verify before quoting. (source: https://developers.openai.com/api/docs/guides/prompt-caching, 2026-10-20)
- OpenAI GPT-6.1 Terra (visual reasoning, computer use; `v1/responses`, `v1/chat/completions`) is a current option for visual/computer-use tasks; GPT-6 Rosalind is trusted-access orgs only. Medium confidence. (source: https://developers.openai.com/api/docs/models/gpt-6.1-terra, 2026-10-26)
- AI SDK `@ai-sdk/xai` 5.0.34 and `@ai-sdk/zai` 3.0.44: `getServerWebSocketConfig()` is async and key/token settings resolve from promises or callbacks per request. `await` it, and pass keys as async callbacks where rotation matters. (source: https://github.com/vercel/ai/releases, 2026-10-30)

**Reliability and build-discipline rules** (technique adapted from sickn33/agentic-awesome-skills, fetched 2026-10-31)
- **Spend contract before any paid call site** (`runaway-guard`): write the max calls, per-run $ cap, per-day $ cap, iteration bound and concurrency limit, and set the same hard cap in the provider dashboard. A code-only cap can be bypassed by a bug; a provider-only cap degrades normal use. Watch retries, webhook re-delivery and self-rescheduling jobs, which silently multiply calls.
- **Durable steps and idempotency** (`workflow-automation`): for multi-step jobs (payments, shipments, email) run each side effect as its own retryable step (n8n for accessibility, Temporal for correctness, Inngest for developer experience). Durability is not exactly-once: forward a stable idempotency key to the provider, reconcile ambiguous success, and use an outbox/dedup for email. Keep payloads and credentials out of workflow history and logs.
- **Skeleton first** (`skeleton-first`): before scaling a multi-stage LLM/data workflow, run every stage on 1 record with the cheapest settings and one pass/fail check, then scale in gated rungs (1, 10, ~1%, 100%), measuring cost per record and projecting full cost against the budget before each rung.
- **Dependency and SDK upgrades** (`framework-migration-deps-upgrade`): read the official release notes and advisories for the exact target version, check engine/peer requirements, inspect lifecycle scripts and codemods before running them, and upgrade incrementally against the lockfile with tests between steps. `npm outdated` exit 1 means updates exist, not failure. Do not bypass peer checks to force an install.
- **Outbound webhooks** (`api-integration`): sign the body with HMAC-SHA256 in a header, verify with a constant-time compare, send an envelope with delivery ID and timestamp (reject stale), and make receivers idempotent on the delivery ID.
