# deploy-to-vercel field updates (2026-12-05 run)
Local additions to SKILL.md. Additive; SKILL.md and earlier FIELD-UPDATES files are not edited.

## Platform notes
- **Cache bypass rules from frameworks.** The CDN now accepts `afterCacheBypass` rules in the Build Output config (`.vercel/output/config.json`, version 3): ordered header-matching rules that bypass cache for prerendered pages only (not API routes or SSR pages). Next.js 16.5 emits them for HTML-limited bots; no config beyond upgrading. Debug with the response header `x-vercel-cache: BYPASS`. (source: https://vercel.com/changelog/vercel-cdn-adds-cache-bypass-rules-for-frameworks, 2026-12-03)
- **14 vCPU elastic build machine.** Elastic build machines now offer 14 vCPU alongside 4, 8 and 30 vCPU; consider it for slow or memory-heavy builds. Confirm where it is selected in the dashboard (year inferred, medium confidence). (source: https://vercel.com/changelog, 2026-12-04)

## Pre-launch static security audit (from vibe-security-guard, 2026-12-05)
(source: https://github.com/sickn33/agentic-awesome-skills, plugins/agentic-awesome-skills/skills/vibe-security-guard)
Read-only source review before first public deploy of a Next.js/Supabase/Stripe app; extends the "Pre-deploy / release hygiene" section of SKILL.md. Never print secret values: report file, line and masked key name only.
- **Secrets exposure:** hardcoded keys or DB URLs in tracked files; secrets behind `NEXT_PUBLIC_`/`VITE_`; `SUPABASE_SERVICE_ROLE_KEY` in client components; tracked env files, missing ignore rules.
- **Auth and access:** `"use server"` actions that mutate DB/billing without a session check; Supabase tables without RLS or with `USING (true)`; missing ownership checks (IDOR) on update/delete by client-supplied id; weak/hardcoded JWT keys, unchecked issuer/audience/algorithm.
- **Inputs and sinks:** raw SQL interpolation; `eval`/`new Function`/`shell=True` with user input; open redirects and SSRF fetch targets; unbounded uploads or path traversal in filenames.
- **Edges:** payment webhooks without signature verification (`stripe.webhooks.constructEvent`); wildcard CORS with credentials; no rate limit on auth, OTP or AI-completion endpoints; debug flags or stack traces in production handlers.
- **Report:** severity table (`BLOCK_LAUNCH` vs `WARN`) with `file:line`, rule and a concrete fix. Do not call the project clear while any `BLOCK_LAUNCH` remains. Static review cannot see cloud IAM, firewalls or dashboard settings.
