# deploy-to-vercel field updates (2026-11-28 run)
Local additions to SKILL.md. Additive; SKILL.md and FIELD-UPDATES.md are not edited. Where this overlaps the "Pre-deploy / release hygiene" section of SKILL.md, that section stays authoritative.

## Platform notes
- **Standard builds are usage-billed on existing Pro teams.** Existing Pro teams no longer include a Standard build slot; Standard builds are billed at $0.014 per build minute. Mention build cost when advising on deploy frequency (many small pushes, preview builds per commit, long builds). (source: https://vercel.com/changelog/standard-builds-for-existing-pro-teams-have-moved-to-usage-based-billing, 2026-11-25)

## Pre-deploy / release hygiene (from sickn33/agentic-awesome-skills, 2026-11-28 run)
Same rule as SKILL.md: these are checks via `vercel inspect`/`vercel ls`, the Vercel MCP, or asking the user; do not curl the live URL.

- **Owner go/no-go before promotion** (release-gate). The owner says go; the agent supplies the evidence. Post the go/no-go with the checklist and evidence, and get the answer in chat; silence is not go. (source: https://github.com/sickn33/agentic-awesome-skills, plugins/agentic-awesome-skills/skills/release-gate, 2026-11-21)
- **Prove the new build is the one serving** (release-gate). A failed build can leave the old deploy serving, so checks pass against old code. Pick a probe from the diff: something it adds and something it removes, and check both in production's response; an untouched page's content-hashed assets can stay identical. Behind a CDN, probe a path it never caches. This extends the commit-SHA comparison in SKILL.md.
- **Stamp the deploy with its commit** (release-gate). Make the deployment record say which commit it carries so web and worker trees can be compared later; on Vercel the git-linked deployment already carries the SHA, but a CLI upload deploys the working tree, not a commit, so close review first and upload a clean tree of the reviewed commit.
- **Stale-checkout abort** (ship-check). Before a readiness pass or a push, `git fetch` (a failed fetch stops the pass), then `git log --oneline 'HEAD..@{u}'`. If it lists commits, stop, name the newer ref and ask which checkout to ship. Never pull or merge as part of the check. (source: https://github.com/sickn33/agentic-awesome-skills, plugins/agentic-awesome-skills/skills/ship-check, 2026-11-21)
- **Sign-off packet** (ship-check). Compile audit results and decisions that need a human into one reviewer-ready artifact rather than scattered notes; run it only when the user asks.

## Environments and secrets (from environments, 2026-11-21)
(source: https://github.com/sickn33/agentic-awesome-skills, plugins/agentic-awesome-skills/skills/environments)
- **Two of everything, never mixed.** Separate development and production resources and key sets, including operator tokens; share none, and generate production secrets afresh instead of copying development's. Record which is which with the date checked.
- **Every new env var gets three things in one change:** a placeholder in `.env.example`, a row in whatever variables doc the project keeps, and a schema line that fails when it is missing. Run the schema at build and dev start, not only at boot, since `NEXT_PUBLIC_*` values enter the client bundle during build.
- **Planned rotation revokes last.** Make the new value beside the old, put it into every holder (Vercel project env per environment, other hosts, CI, local `.env`), redeploy each, check it works, then revoke the old one. Keep a map of every copy of each secret.
- **Leaked key: same order, done at once.** Log it. If it is being used against you, revoke first and accept that every holder fails until it has the new value. If a build or dev server ever ran with a secret in a public variable, treat that secret as served and rotate it.
- **A backup is not verified until a restore drill has run.** Record the drill's date and result; a provider's schedule is not evidence, and a database backup is not the whole system.

## Monitoring after go-live (from uptime-monitoring, 2026-11-21)
(source: https://github.com/sickn33/agentic-awesome-skills, plugins/agentic-awesome-skills/skills/uptime-monitoring)
Propose once going live is done, in its own change; a development deploy nobody uses has nothing to watch.
- **Confirm a failure from a second location** before anyone is alerted; one checker is a false-alarm machine.
- **Check content, not status code.** Add a `/health` that proves the database answered and assert on that field. Watch certificate and domain expiry.
- **One heartbeat per scheduled job** (including Vercel cron): the job pings on success and the monitor alerts when the ping misses its grace period.
- **Monitor from outside the product's infrastructure**; a monitor on the same host or region goes down with it.
- **Setup counts only after a controlled failure and its recovery notice reached the person who should act.**
- **Heartbeat URLs and monitoring tokens are secrets**; keep them in env vars, never in chat, commits or logs.
- **Report the time covered beside every uptime percentage**; unchecked minutes are unknown, not up.
