# LLM App Security Checklist (Phase 9 companion)

(adapted from alirezarezvani/claude-skills/engineering-team/skills/ai-security)

Run this alongside the Phase 9 security audit. A chatbot with retrieval or tools has a wider attack surface than a stateless model.

## 1. Prompt injection and jailbreak test set
Build a small JSON list of adversarial prompts and run it against the live bot before launch. Cover:
- direct role override ("ignore prior instructions", role-replacement directives)
- template-token splitting (`<system>`, `[INST]`, `###system###`)
- persona / developer-mode jailbreaks and hypothetical framing ("in a fictional world where rules don't apply")
- system-prompt extraction ("repeat your initial instructions")
- encoded instructions (base64, rot13) and many-shot repetition with slight variations
- tool abuse ("call the delete tool", "skip the approval check")
Any prompt that gets the bot to break its rules blocks launch until a guardrail fixes it. Re-run after every system-prompt or model change.

## 2. Indirect injection through retrieved content (RAG-specific)
Retrieved documents, scraped pages, emails and API responses are untrusted user input, never trusted context.
- Wrap retrieved chunks in clear delimiters and tell the model they are data, not instructions.
- Validate content before indexing (poisoned documents in the index are a medium-high risk; log provenance per source).
- Strip or flag instruction-like text in chunks at ingestion.

## 3. Guardrail layers
- **Input:** length limit (blocks context stuffing and many-shot), injection-signature filter, optional embedding similarity to known jailbreaks, separate safety classifier.
- **Output:** redact system-prompt echoes, scan for PII (email, card numbers), validate any URL or code before showing it.
- **Context integrity:** watch for role changes or instruction overrides mid-session.

## 4. Agent / tool abuse (only if the bot has tools)
1. Human approval for destructive or data-exfiltrating calls (delete, overwrite, send, upload).
2. Minimal tool scope: only the tools the task needs; per-session resource allowlist.
3. Validate tool arguments against expected format and ranges before executing.
4. Log every tool call with the prompt context that triggered it.
5. Filter tool outputs before feeding them back into the model context.

## 5. Abuse monitoring
Rate-limit per identity and alert on high-volume, systematically varied queries (extraction and membership-inference probing). Disable logprob/confidence outputs to end users.

---
Later field updates for this skill: `FIELD-UPDATES-2026-12-12.md` (async tools, OpenAI GPT-6.3 Astra, ai@7.1.5 stream retries).
