---
name: origami-webhooks
description: Implement a webhook receiver for Origami events. Use when the user wants to react to Origami activity in their own system - e.g. "send me to Slack when someone replies", "log every email send to my database", "trigger our CRM update on connection acceptance", or any "do X when Y happens in Origami" pattern. Covers endpoint setup, signature verification, idempotency, the v1 event catalog, and ready-to-paste receiver scaffolds.
---

# Origami Webhooks - Agent Playbook

> ## Install this skill
>
> Drops this playbook into your AI tool's skill directory so the
> agent auto-picks it up the next time the user asks for a webhook
> integration:
>
> ```bash
> curl -fsSL https://origami.chat/skills/install.sh | sh
> ```
>
> The installer auto-detects Cursor (`.cursor/skills/`) and Claude
> Code (`.claude/skills/`) in the current project, and their
> per-user equivalents under `$HOME`. Re-running overwrites with the
> latest.
>
> **Setup.** Configure the endpoint URL + signing secret in the
> Origami dashboard at Settings → Developers → Webhooks. The
> plaintext `whsec_...` secret is revealed once at create and once at
> rotate; store it as `ORIGAMI_WEBHOOK_SECRET` in your receiver's env.
>
> Full docs (event payloads, OpenAPI spec, language-specific verifiers):
> [docs.origami.chat/webhooks](https://docs.origami.chat/webhooks).

---

Origami webhooks are HTTP POSTs Origami sends to a URL the user
configures, signed with HMAC-SHA256, when sequencer activity happens
(sends, replies, connection acceptances). Receivers verify the
signature, dedupe on `webhook-id`, and act on the event.

Use this skill whenever the user wants their own system to react to
Origami activity. Not for: pushing data INTO Origami (that's the API
- see `origami` (origami-api mode)) or anything Origami doesn't track yet (email
opens / clicks, sequence stops - those events don't exist in v1).

## The three guarantees that shape the receiver

1. **At-least-once delivery.** A single business event can produce
   more than one POST under partial failure. Receivers MUST dedupe on
   the `webhook-id` HTTP header.
2. **Standard Webhooks signature.** HMAC-SHA256 over
   `{webhook-id}.{webhook-timestamp}.{rawBody}`, keyed by the raw
   bytes from base64-decoding the `whsec_` secret (after stripping
   the prefix). Verbatim compatible with the Svix `standardwebhooks`
   SDK.
3. **Automatic retries.** If the receiver returns a retriable
   status (5xx, 408, 429, timeout), Origami re-delivers on the
   Standard Webhooks spec table (10 attempts over ~75h with ±15%
   jitter). The receiver does not need to implement its own retry
   queue.

## Triggers - when to reach for this skill

Reach for webhooks when the user says any of:

- "When [Origami event] happens, [do X in my system]"
- "Send a Slack/Discord/email when someone replies to my sequence"
- "Log every send / acceptance / reply to my DB / warehouse"
- "Update HubSpot / Salesforce / our CRM when X happens in Origami"
- "Trigger a Zapier / n8n flow on Origami activity"
- "Build a receiver / webhook handler / endpoint for Origami events"
- "How do I verify the signature on a webhook from you"

Do **not** reach for this skill for:

- One-shot data reads or inserts. Use `origami` (origami-api mode).
- Real-time UI updates inside Origami's own dashboard.
- Events Origami doesn't fire in v1 (email opens, clicks, bounces;
  sequence stops; table / agent events). The reserved namespaces
  exist but no producer ships them yet.

## The contract

Every request is a `POST` to the user's configured URL, with these
headers:

| Header | Purpose |
| --- | --- |
| `webhook-id` | Per-delivery uuid. **Idempotency key.** Stable across retries of the same delivery row. |
| `webhook-timestamp` | Unix seconds at dispatch time. Recomputed per send (NOT stable across retries). |
| `webhook-signature` | One or more `v1,<base64>` HMAC entries. During a 24h secret rotation, two entries are present; accept any match. |
| `content-type` | `application/json` |
| `user-agent` | `Origami-Webhooks/1.0` |

Body is a JSON envelope:

```jsonc
{
  "type": "sequence.reply.received",
  "id": "01J7C5K...",
  "timestamp": "2026-06-08T12:34:56.789Z",
  "data": { /* per-event payload */ }
}
```

The envelope's `id` equals the `webhook-id` header. The envelope's
`timestamp` is the **event** time (when the business action happened,
stable across retries). The `webhook-timestamp` header is the
**dispatch** time. Use the header timestamp for replay protection;
use the envelope timestamp for "when did this happen?"

## Event catalog (v1 beta)

All payloads at [docs.origami.chat/webhooks/events](https://docs.origami.chat/webhooks/events).
Event types are action-first; `channel` is a runtime field on the
payload (branch on `data.channel` for email vs LinkedIn). Four
subscribable types plus one always-on test event:

| Type | When it fires | Default in picker |
| --- | --- | --- |
| `webhook.test` | User clicked **Test endpoint** in the dashboard. Always sent. | n/a |
| `sequence.message.sent` | A sequencer email or LinkedIn DM finished sending. | off |
| `sequence.reply.received` | An inbound email or LinkedIn DM matched an outbound sequence. | **on** |
| `sequence.connection.requested` | A sequencer LinkedIn invite was sent. | off |
| `sequence.connection.accepted` | A LinkedIn invite from a sequence was accepted by the recipient. | **on** |

Wildcards the user can subscribe to:

- `sequence.*` — every sequencer event (current + future).
- `sequence.connection.*` — both `requested` and `accepted` connection events.
- `*` — every event ever (current + future, all groups).

## Verification - Node

```js
import crypto from 'node:crypto'

const PREFIX = 'whsec_'

function keyFromSecret(secret) {
  const body = secret.startsWith(PREFIX) ? secret.slice(PREFIX.length) : secret
  return Buffer.from(body, 'base64')
}

export function verifyOrigamiWebhook({
  rawBody,             // request body as Buffer or string - the bytes the signature was computed over
  webhookId,           // req.headers['webhook-id']
  webhookTimestamp,    // req.headers['webhook-timestamp']
  webhookSignature,    // req.headers['webhook-signature']
  secret,              // ORIGAMI_WEBHOOK_SECRET
}) {
  const ts = Number(webhookTimestamp)
  if (!Number.isFinite(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false

  const body = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8')
  const signed = `${webhookId}.${webhookTimestamp}.${body}`
  const expected = crypto.createHmac('sha256', keyFromSecret(secret))
    .update(signed, 'utf8')
    .digest('base64')

  for (const m of webhookSignature.matchAll(/v1,([^\s,]+)/g)) {
    const provided = m[1]
    if (provided.length !== expected.length) continue
    if (crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected))) return true
  }
  return false
}
```

Critical: capture the **raw bytes** of the body before any JSON
middleware re-serializes. In Express, mount `express.raw({type: '*/*'})`
on the webhook route specifically, not `express.json()`.

## Verification - Python

```python
import base64, hmac, re, time
from hashlib import sha256

PREFIX = 'whsec_'

def key_from_secret(secret: str) -> bytes:
    body = secret[len(PREFIX):] if secret.startswith(PREFIX) else secret
    return base64.b64decode(body)

def verify_origami_webhook(*, raw_body: bytes, webhook_id: str,
                           webhook_timestamp: str, webhook_signature: str,
                           secret: str) -> bool:
    try:
        ts = int(webhook_timestamp)
    except ValueError:
        return False
    if abs(time.time() - ts) > 300:
        return False
    signed = f'{webhook_id}.{webhook_timestamp}.'.encode() + raw_body
    expected = base64.b64encode(
        hmac.new(key_from_secret(secret), signed, sha256).digest()
    ).decode()
    for m in re.finditer(r'v1,([^\s,]+)', webhook_signature):
        candidate = m.group(1)
        # Skip length-mismatched candidates before compare_digest. Python's
        # compare_digest will raise TypeError on non-ASCII string input, and
        # the length pre-check both short-circuits the common case and
        # mirrors the Node sample's `provided.length !== expected.length`
        # guard for parity across the two implementations.
        if len(candidate) != len(expected):
            continue
        if hmac.compare_digest(candidate, expected):
            return True
    return False
```

## One-line option (Node) - Svix SDK

```bash
npm install standardwebhooks
```

```js
import { Webhook } from 'standardwebhooks'
const wh = new Webhook(process.env.ORIGAMI_WEBHOOK_SECRET)
const payload = wh.verify(req.rawBody, req.headers)  // throws on bad signature
```

Byte-for-byte compatible with the snippets above.

## Reference receiver - Express

```js
import express from 'express'
import { verifyOrigamiWebhook } from './verify.js'

const app = express()
const seen = new Set()
const SEEN_TTL_MS = 5 * 60 * 1000

app.post(
  '/webhooks/origami',
  express.raw({ type: '*/*' }),
  (req, res) => {
    const webhookId = String(req.headers['webhook-id'] || '')
    const webhookTimestamp = String(req.headers['webhook-timestamp'] || '')
    const webhookSignature = String(req.headers['webhook-signature'] || '')

    if (!verifyOrigamiWebhook({
      rawBody: req.body,
      webhookId, webhookTimestamp, webhookSignature,
      secret: process.env.ORIGAMI_WEBHOOK_SECRET,
    })) {
      return res.status(401).send('invalid signature')
    }

    if (seen.has(webhookId)) return res.status(200).end()
    seen.add(webhookId)
    setTimeout(() => seen.delete(webhookId), SEEN_TTL_MS)

    const envelope = JSON.parse(req.body.toString('utf8'))
    switch (envelope.type) {
      case 'webhook.test':
        console.log('[origami] test event received')
        break
      case 'sequence.reply.received':
        // Branch on envelope.data.channel for 'email' vs 'linkedin'.
        handleReply(envelope)
        break
      case 'sequence.connection.accepted':
        handleConnectionAccepted(envelope)
        break
      // ...
    }
    res.status(200).end()
  },
)
```

In production replace the in-memory `seen` Set with a Redis SETEX
(5 min TTL), a database table with an idx on `webhook_id` and a TTL
job, or your queue's native dedup. The in-memory pattern is fine for
single-process dev / staging.

## Response codes - what triggers a retry

| Your response | Outcome |
| --- | --- |
| 2xx | Successful delivery. |
| 3xx | Treated as a misconfigured endpoint and dropped. Origami does not follow redirects on webhook POSTs. |
| 4xx (not 408/429) | Dropped. Returning 4xx tells us "the request is bad" and we won't retry. |
| `410 Gone` | **Auto-disables the endpoint** per the Standard Webhooks spec. The user must re-enable it in the dashboard. |
| `408`, `429`, `5xx` | Retried on the spec schedule. |
| Timeout / network error | Same as 5xx. |

A delivery is given up on after ~10 attempts spread over ~75 hours.
An endpoint that fails this way many times in a row (roughly 100
failed attempts across weeks with no success in between)
auto-disables; the user re-enables it in the dashboard.

## Idempotency

Receivers MUST dedupe on `webhook-id`. The reference receiver above
keeps a 5-minute sliding window of seen ids, which covers all
reasonable retry overlap (the first retry slot is +5 s, the longest
slot is +24 h - by then any stateful side effect should already be
durable).

Edge case: two distinct events on related state (a send followed
quickly by a reply) have DIFFERENT `webhook-id`s. Idempotency is per
delivery, not per business action.

## Common pitfalls

- **Re-serializing the JSON body before verification.** Express's
  `express.json()` middleware mutates `req.body` to a parsed object,
  destroying the raw bytes the signature was computed over.
  Verification will silently fail. Use `express.raw({type: '*/*'})`
  on the webhook route specifically.
- **String comparison instead of `timingSafeEqual`.** `===` leaks
  the signature byte-by-byte under timing attack. Always use the
  constant-time comparator from your language's crypto lib.
- **No replay window check.** Without a wall-clock comparison against
  `webhook-timestamp`, a leaked old payload can be replayed forever.
  ±5 minutes is the spec-recommended window.
- **Treating retries as new events.** A retry has the same
  `webhook-id` and `data.id`. If the receiver writes one row per call,
  it'll write duplicates. Dedupe before writing.
- **Returning 5xx on app errors that won't fix themselves.** Anything
  retriable (5xx, 408, 429) will be re-delivered for up to 75 hours
  with backoff. For business-logic failures the receiver can't
  recover from, return 4xx so the delivery stops retrying.

## Setup checklist for the user

If the user hasn't configured an endpoint yet:

1. Have them open Settings → Developers → Webhooks in their Origami
   dashboard.
2. Click **New endpoint**. Enter:
   - **URL** — the receiver URL (must be `https://` in production).
   - **Description** — what this endpoint is for.
   - **Event types** — the events the user cares about. The
     "Everything" and "Sequencer" parent checkboxes are wildcards
     that capture future events too; checking only the leaves
     subscribes to exactly those.
3. Copy the `whsec_...` secret from the reveal modal (shown once).
   Store as `ORIGAMI_WEBHOOK_SECRET` in the receiver's env.
4. Click **Test endpoint**. A `webhook.test` event lands at the
   receiver and the dashboard's deliveries log shows the result.
   The receiver sees `type: "webhook.test"` on the envelope.
5. Trigger a real business action and verify the matching event
   lands.

## Limits the receiver should know about

- **5 active endpoints per organization.** Tell the user to contact
  support if they need more.
- **Receivers should expect short bursts** of up to 50 requests/sec
  during high-activity periods. Plan accordingly (queue inbound work
  rather than handling it synchronously inside the response).
- **Body cap:** the request body is capped around 64 KB. Email and
  LinkedIn message bodies that exceed this are truncated; when that
  happens the data payload sets `body_truncated: true` so the receiver
  can show "(truncated)" to its own user.

## When to escalate to the user

- The endpoint shows **Disabled — 410 Gone** — the receiver is
  returning 410. The user must re-enable after fixing the URL.
- The endpoint shows **Disabled — too many failures** — the receiver
  has been returning 5xx for an extended period. The user must
  re-enable after fixing the receiver.
- The endpoint shows **Disabled — blocked URL** — the URL didn't pass
  Origami's safety checks (private IP, cloud metadata host, etc.).
  Tell the user they need a publicly-routable HTTPS URL.

