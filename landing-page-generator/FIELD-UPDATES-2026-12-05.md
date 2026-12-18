# Landing Page Generator field updates (2026-12-05 run)

Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Next.js 16.5 (2026-12-02)

- **Per-link `prefetch="navigation"`.** `next/link` accepts `prefetch="navigation"`, which prefetches content that `navigation()` would otherwise defer until click. Use it on the one likely next step (the hero CTA's target page), not on every card. Blanket `prefetch={true}` stays off long lists, as SKILL.md already says. Source: https://nextjs.org/blog/next-16-5 (2026-12-02)
- **`'use cache: remote'` survives deployments.** Entries are reused across deployments when the cached function, its transitive imports and the env values it reads are unchanged. A dynamic `process.env[key]` read forces a deployment-specific key and kills reuse, so avoid it inside cached functions. Source: https://nextjs.org/blog/next-16-5 (2026-12-02)
- **`experimental.imgOptSafeMode`.** Alternative `next/image` optimizer that decodes untrusted images in sandboxed, memory-safe processes. Relevant only for self-hosted apps that optimize user-uploaded images (for example a landing page with a logo-upload form). Managed platforms such as Vercel may ignore the flag and apply their own protections. Source: https://nextjs.org/blog/next-16-5 (2026-12-02)

## Skipped

- NN/g synthesized-vs-raw research finding: already in FIELD-UPDATES-2026-11-28.md.
