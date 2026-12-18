# Social field updates (2026-12-05 run)

Dated additions that sit beside the router (SKILL.md and both earlier FIELD-UPDATES files were dirty at integration time, so no pointer line was added). Apply on top of the `post` chain and the `repurpose` mode; Adarsh/Iyara voice rules and the Phase 4 compliance pass still win.

## Field updates (2026-12-05)

### post (X API, only when a post task touches the API)
- **Machine-readable errors:** 402, 403 and usage-cap 429 responses now carry machine-readable error fields. Parse them, not just the status code (the DM 403 note is the precedent). (source: https://docs.x.com/x-api/fundamentals/response-codes-and-errors.md#error-types, 2026-12-02)
- **429 handling:** v2 now sends `retry-after` on 429s, `x-request-id` on responses, and more detailed 429 error details. Honor `retry-after`, log `x-request-id`, and check the rate-limits page before recommending any batch posting or monitoring job. (source: https://docs.x.com/x-api/fundamentals/rate-limits.md#checking-your-limits, 2026-12-01)
- **Credential rotation:** the Developer Console supports grace-period rotation of long-lived OAuth 2.0 credentials, so posting automations do not break mid-rotation. (source: https://docs.x.com/fundamentals/security.md#rotating-oauth-20-credentials-with-a-grace-period, 2026-12-01)
- **Trend-driven posting:** the Activity API adds `trends.new` events for new trends in a location. Use it as the push source instead of polling trends endpoints. (source: https://docs.x.com/x-api/activity/introduction.md, 2026-11-30)
- **Minor-version header:** a malformed or unsupported `x-api-minor-version` now returns 400 instead of falling back to the default version. Send only valid values. (source: https://docs.x.com/x-api/fundamentals/versioning.md#minor-version-headers-api-version-and-x-api-minor-version, 2026-12-04)
- **Official XDKs:** all five add structured error properties, `x-request-id` and retry metadata, and client-level minor-version pinning. Prefer them when recommending an X SDK. (source: https://docs.x.com/x-api/fundamentals/versioning.md#pinning-in-official-xdks, 2026-12-04)

### repurpose (commits to devlog) - technique from sickn33/agentic-awesome-skills `devlog-poster`, 2026-12-05
- Source is git history (`git log` over one repo or several, or a `--since` window), not memory. Outputs: build-in-public devlog post, a 4-slide visual card, or a daily/weekly work report. Same rule as the release flow above: every claim ties to a commit.

### research (subreddit, before posting) - technique from sickn33/agentic-awesome-skills `groundsocial-subreddit-research`, 2026-12-05
- Before posting to Reddit: profile candidate subreddits (rules, size), mine top posts for what does well, and list recurring questions. The upstream skill uses a paid API; flag credits to Adarsh before any call. Without it, do the same by hand from the subreddit rules page and top-of-month posts.
