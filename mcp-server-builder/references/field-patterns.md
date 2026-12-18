# Field patterns (added 2026-10-31)

Techniques taken from sibling skills; see each source for the full treatment.

## Retry by effect (tool-use-guardian, ai-agent-tool-routing)
Source: https://github.com/sickn33/agentic-awesome-skills (skills/tool-use-guardian, skills/ai-agent-tool-routing), 2026-10-31

- Classify each tool before choosing retry behaviour: read, idempotent write (same operation key), or non-idempotent mutation. A timeout or 429 does not prove a mutation had no effect.
- Reads: bounded retry (max 3 attempts, honour Retry-After, inside a deadline). Stop on auth, permission, invalid-input and persistent schema failures.
- Writes: accept an operation/idempotency key, dedup server-side, and expose a status lookup by that key. After a timeout, reconcile by lookup; never replay. If the outcome is unknown, return it as unknown.
- Bind identity (tenant/account) server-side, not from tool arguments. Test wrong-tenant calls and late completion after a client timeout.

## Graceful shutdown for HTTP/worker servers (graceful-shutdown)
Source: https://github.com/sickn33/agentic-awesome-skills (skills/graceful-shutdown), 2026-10-31

- Trap SIGTERM and SIGINT at startup; guard against double shutdown with a flag.
- Stop accepting new work (`server.close()`, stop polling), and flip the readiness probe to 503.
- Drain in-flight requests under a hard deadline set below the orchestrator grace period (`terminationGracePeriodSeconds`); `unref()` the timer; flush buffers, close handles, exit 0 (1 on timeout).

## OAuth connector triage (mcp-oauth-triage)
Source: https://github.com/alirezarezvani/claude-skills (engineering/skills/mcp-oauth-triage), 2026-10-31

When a connector that used to authenticate now 401s, classify before changing code; the five faults need opposite fixes:
- Envelope: token stored one level below where the reader looks.
- Expiry: fractional TTL, zero sentinel, seconds vs milliseconds.
- Rotation: more than one refresh exchange per credential per window clobbers the stored refresh token.
- Binding: audience, issuer or account-key mismatch against protected-resource metadata.
- Cache: a "needs auth" marker survives a good login; clearing it alone restores service.
Re-authenticating hides cache and rotation faults for one token lifetime. Redact tokens before putting records in tickets. First-time setup that never worked is a scopes/redirect/registration problem, not triage.

## Shadow-then-enforce policy rollout (protect-mcp-governance)
Source: https://github.com/sickn33/agentic-awesome-skills (skills/protect-mcp-governance), 2026-10-31

- Roll out tool-call policies (for example Cedar) in shadow mode first: log what would be blocked, review, then enforce. Shadow mode observes; it does not protect.
- Canonicalize paths and resolve symlinks in trusted gateway code before policy evaluation; a string match on a path prefix does not stop traversal.
- Signed decision receipts (Ed25519) give a tamper-evident audit trail, but a valid receipt only proves the signer's assertion, not that the policy ran or the call succeeded.

## Tool design for agents (tool-design)
Source: https://github.com/sickn33/agentic-awesome-skills (skills/tool-design), 2026-10-31

- Consolidation: if a human engineer cannot say which tool fits a situation, an agent cannot either. Prefer one comprehensive tool per workflow over many narrow endpoint-mirroring tools; consider this when converting an OpenAPI spec 1:1.
- Descriptions are prompts: state what the tool does, when to use it, and what it returns.
- Error messages should enable recovery (say what was wrong and what to send instead).
- Namespace related tools with a common prefix as the set grows.
