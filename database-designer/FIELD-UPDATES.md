# Field Updates

Dated additions from currency runs. Newest run last. Nothing here replaces the guidance in SKILL.md.

## 2026-11-28 run

### Neon
- 2026-11-20: Postgres 19 is supported on Neon from its release day, with 64 supported extensions. Check the extension catalogue when choosing extensions. Source: https://neon.com/docs/changelog
- 2026-11-20: `pg_stash_advice` is available on Postgres 19 and pins slow query plans without changing application SQL. Check for it before rewriting queries. Source: https://neon.com/docs/changelog
- 2026-11-20: The official Neon Terraform provider is in beta and replaces the community provider. Prefer it for infrastructure-as-code setups (beta, so confidence is medium). Source: https://neon.com/docs/changelog

### Supabase
- 2026-11-23: `supabase init` now creates `config.jsonc` for new projects, with editor validation and autocomplete. Existing projects keep `config.toml`. Source: https://supabase.com/changelog/supabase-cli-config-jsonc-default

### Prisma Postgres
- 2026-11-24: n8n workflows can provision Prisma Postgres databases through the Prisma-built, n8n-verified community node. An option for no-code backends. Source: https://prisma.io/blog/prisma-postgres-is-now-available-in-n8n

### Drizzle ORM
- 2026-11-20: Drizzle v1.0.0-rc.6 ships breaking changes to codecs and migrations (plus PostgreSQL driver and Drizzle Pulse updates). Verify drizzle-kit config and generated migrations before upgrading past rc.5. Source: https://orm.drizzle.team/docs/latest-releases
