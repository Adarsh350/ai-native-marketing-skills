# Content Desk change proposal (text only, not applied)

Gate G3. Nothing in `Documents/Codex/content-dashboard` has been edited. This describes what would need to change so the Content Desk can show scheduled Instagram posts. Apply only on Adarsh's explicit yes. Source: PLAN.md Section 8, M13.

## Finding

The Content Desk reads Publora with the LinkedIn account's key (`PUBLORA_API_KEY`). Instagram runs on a separate Publora account with its own key (`PUBLORA_IG_API_KEY`) and its own platform id, so the existing reads cannot see Instagram posts. The two keys stay separate: the dashboard must not borrow one for the other.

The dashboard runs on Vercel, which has no local filesystem. It cannot read the runner's `drafts.md` or `drip_state.json`, so Publora is the only data source.

## Proposed change

1. Add `PUBLORA_IG_API_KEY` as a Vercel environment variable on the dashboard project. Server side only, never exposed to the browser, never committed.
2. `lib/core.ts` (line 7): add `publora-ig` to the `Source` type, next to `zernio`, `publora` and `plan`.
3. `lib/data.ts`, `call()`: route by source. A `publora-ig` call sends `x-publora-key` with `PUBLORA_IG_API_KEY`; the existing `publora` source keeps `PUBLORA_API_KEY` for LinkedIn. A missing key fails only its own source.
4. `lib/data.ts`, `PUBLORA_ACCOUNTS`: add the Instagram platform id (the value of `INSTAGRAM_PLATFORM_ID`, an `instagram-` prefixed id) with the label Iyara Labs Instagram, so `fromPublora` maps those posts to the `instagram` platform.
5. `lib/core.check.ts`: extend the self-check with an Instagram post shape and the key routing, so the check fails if an IG call would use the LinkedIn key.
6. Edit and delete are disabled for the `publora-ig` source (read-only view). This is not optional: the dashboard must not be able to alter or cancel approved Instagram posts, whose captions and media are hash-locked by the runner.

## Open point to confirm before building

- The Publora list-posts response shape for Instagram. Verify against docs.publora.com once the account exists (the first-live checklist covers this).

## Risk

Putting the IG key in Vercel widens its exposure. Use a Vercel secret, restrict the route to the signed-in dashboard user, and rotate the key if the project is ever shared.
