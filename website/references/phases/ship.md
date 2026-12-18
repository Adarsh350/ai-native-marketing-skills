# Ship steps (P13-P15)

Floor sections: MN §9 (live check), MD §8 and §11, IX §4 and §8. The dependency patch and `npm audit` live in P11 (`build.md`), not here.

---

## P13 Deploy

**Order.** Each step must pass before the next.
1. **Preview.** Deploy a preview on the site's own host and get a preview URL (on Vercel: `vercel deploy --target preview`, because a new project's first CLI deploy otherwise lands on production), then `gate.mjs --url <preview-url> --preview`: the deterministic layer against the live preview with the noindex check inverted (previews must not be indexable); on Vercel it sends `x-vercel-protection-bypass` from `VERCEL_AUTOMATION_BYPASS_SECRET`, and it writes `.website/GATE-url.json`. On failure the P11 applier fixes, then the full P12 gate runs again.
2. **Sign-offs** (Next path). Every GATE.json `manual` key is signed with `gate.mjs --sign-off <key> --by <name>`, or closed with `--na "<reason>"` when it does not apply (see `gate.md` §6), except `signature-prod-diff`, which can only be judged after step 5. The gate does not check `[REPLACE:` placeholder labels (`build.md` P9), so grep the source and the built output for them here; any hit blocks the production deploy.
3. **Freeze.** On the non-Next path there is no GATE.json and no FREEZE: skip steps 2 and 3, and ship when `.website/GATE-url.json` has no findings new against `.website/baseline-checks.md` (`edit.md`). Otherwise run `node scripts/website/gate.mjs --check-freeze` locally, immediately before the prod deploy. Exit 3 means the tree changed since P12: run the full P12 gate again. It never runs in the site's prebuild.
4. **Hosting and deploy.** Keep the client's host, as recorded in BRIEF (`hosting:`); Vercel is one option, not the default for a site that already lives elsewhere. The generic steps are the same on any host: a preview URL, a production promote, and a rollback to the previous build. Vercel Hobby is for non-commercial personal use; client and business sites need Pro or the client's own account. Confirm the plan with the operator before deploying (no spend without their OK). On Vercel use `deploy-to-vercel` and set every env var through `vercel env`; on any host, never put a secret on the command line.
5. **Production gate.** `gate.mjs --url <prod-url>`: deterministic layer and a fresh capture. On failure, roll back to the previous build (on Vercel: `vercel rollback`), then fix and re-gate. Then sign `signature-prod-diff`: compare the prod capture with the P12 `--capture` screenshots by eye; a visible change in the signature region rolls back and returns to P11.
6. IndexNow ping, production only (IX §4).
7. Search Console and Bing Webmaster: submit the sitemap and inspect the home URL. The operator owns those logins on its own sites; on a client site the client owns the property and grants access (or runs the steps). Ask before touching DNS.
8. Confirm the OG preview, the custom domain and the analytics beacon on the live site.

**Freeze enforcement.** The freeze binds only when the session runs `--check-freeze` before the production deploy or promote (on Vercel, `vercel deploy --prod`). With Git-integrated auto prod deploys (the usual setup on Vercel and most hosts) it is advisory, and the handoff must say so in plain words, on its own line: `FREEZE ADVISORY: this site auto-deploys from Git, so any push to the production branch ships, whether or not it passed the gate. Run the gate before you push.`

**Analytics.** A new build's default is Vercel Web Analytics; an edit or rebuild keeps the client's existing analytics. PostHog runs only when BRIEF opted in, on its free tier. Plausible is not used. Plans and free-tier limits change: verify the current terms at the moment of use, not from memory.

**After traffic arrives.** Metrics first, code second. On Vercel, pull the project's own numbers with `vercel metrics` and `vercel usage` (Vercel CLI v53 or newer, run from the linked directory, under the right team scope; never put a token on the command line): function invocations, build minutes, fast data transfer, Core Web Vitals. Touch only what the numbers flag, ranked by measured impact (cache candidates, oversized images, needless dynamic rendering, bot traffic).

---

## P14 Harvest and handoff

The harvest is the loop that makes the next build better. It runs on every build, light tier included.

1. **LEDGER.** Append one row per tree to `templates/visuals/LEDGER.md` in its own columns (actual geometry, trigger, timing, colour token and mask values, plus the TF §9 score); token names and values only, no client copy.
2. **MANIFEST.** If a bespoke signature meets the entry contract in `templates/visuals/MANIFEST.md`, generalise it into `templates/visuals/<name>/`: strip every piece of client content, make the brand props required, add the MANIFEST row, and type-check it with a scratch tsconfig outside the skill folder. Then apply the MANIFEST retirement rule to old entries.
3. **Inbox.** Fold every entry in the skill's `FIELD-UPDATES.md` into the file that owns it (a phase file, a technique recipe, an archetype, a floor), in that file's own words, then clear the entry. Add any new lesson from this build the same way.
4. **Mirror.** After any edit to skill files, confirm the Stop hook mirrored it to Codex; if not, run `node ~/.claude/scripts/sync-skills.mjs` with no arguments.
5. **Client IP check.** On a client site, confirm the client owns or licenses everything shipped: the domain and hosting accounts, and the licences for fonts, images and video. Record the credits and licences per `media.md` §9 in ASSETS.md; anything unlicensed is replaced or flagged in the handoff before launch.
6. **Commit.** Never commit without asking. Commit messages and PR bodies carry no AI attribution.

**Handoff summary** (paste into the reply, filled in):

```
Build: [greenfield / rebuild of <url>]   Tier: [light / standard / award]   Archetypes: [...]
Build + types + lint: [pass]   Gate: [GATE.json pass, round N]   FREEZE: [hash, committed y/n, enforced / advisory]
Trees: mobile verified at 360/390/430 touch; desktop at 1440; parity diff [clean]
Real device: [yes / emulation only]   Manual keys: [signed off / pending: ...]
Signature: desktop [entry or bespoke] TF §9 [score] / mobile [entry or bespoke] TF §9 [score]
MN §10 rows: [the critic's mn10 results]   Critic: [category scores]
Media: home desktop [KB] / mobile [KB]; [MB] per visit; reduced-motion + JS-off [verified]
Degradations: [MD §10 items, or none]   Placeholders pending: [from ASSETS.md]
Indexability: check-indexability [pass]; sitemap submitted [y/n]; IndexNow [sent]
Analytics: [Vercel Web Analytics / PostHog free]   Security: npm audit [0 high/critical, from P11]
Live: [url]   Preview: [url]
Docs committed: BRIEF, PRODUCT, RESEARCH, IA, COPY, PROOF, DESIGN, ASSETS
slop-ok suppressions: [inline count plus .website/slop-allow.json file-level entries, each with reason]
CMS risk: [none / runtime CMS edits deploy with prebuild slop-scan only, no critic]
Next step: [one line]
```

---

## P15 Client onboarding (agency deliveries only)

Post-launch client onboarding: follow the operator's agency skill, if one applies . Skip it for internal builds. Confirm everything with the operator before anything reaches the client.
