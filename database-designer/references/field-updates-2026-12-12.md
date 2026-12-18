# Field updates 2026-12-12

Additive notes from the weekly currency run. They do not replace anything in SKILL.md. Earlier notes: ../FIELD-UPDATES.md and ../FIELD-UPDATES-2026-12-05.md.

## Neon / Supabase

- **Neon Postgres 19 (2026-11-20).** Name PG19 as a Neon target and `pg_stash_advice` as a no-SQL-change fix for slow plans. Keep PG17 as the default for new work until PG19 is validated. Source: https://neon.com/docs/changelog
- **Neon post-quantum TLS (2026-12-11).** Every Neon endpoint now negotiates post-quantum key exchange. No client change is needed; when auditing connections, check client TLS versions and driver support. Source: https://neon.com/docs/changelog
- **Supabase trusted-partner DB tokens (2026-12-09, private alpha, invite only).** Partner OAuth integrations connect with their own role and a short-lived token instead of the database password. Do not recommend as a default. Source: https://supabase.com/changelog/database-token-access-trusted-partners
- **Supabase production rules.** Condensed from sickn33/agentic-awesome-skills `supabase-production`: only the app server holds the secret key (never the browser); give each other runtime (worker, job, other host) its own Postgres login via a group role holding EXECUTE on that component's functions only; where no browser key or client-side Supabase SDK is used, keep RLS on with zero policies (deny-all) and revoke PUBLIC/anon/authenticated grants including the default EXECUTE-to-PUBLIC on new functions; make views `security_invoker = true`; apply schema as migration files through the CLI against an explicitly stated target, not a remembered `supabase link`.

## Query review

- **N+1 and over-fetch audit.** Condensed from `performance-audit-static`. Check list and dashboard paths for: a query or fetch repeated per row (replace with a join or batched `IN` query); sequential `await` chains of independent calls (parallelize or batch); `SELECT *` on wide tables and fields the view never renders; unbounded reads with no `LIMIT`/pagination; missing indexes for the filters in use. Report findings with cited file and query, ranked by effort and impact.
- **Running totals.** Condensed from `sql-running-totals-tied-order`. For per-event balances use `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` with an `ORDER BY` that is unique inside the partition (add a sequence tie-break). The default `RANGE` frame is peer-inclusive, so rows sharing a timestamp all show the group total. An outer `ORDER BY` does not affect window order. A `WHERE` date cutoff drops history from the window: compute the total in a CTE or subquery, then filter its output, or start from an opening-balance row. Test with two events at the same timestamp, a second partition and a pre-cutoff event.

## SQLAlchemy / Alembic

- Condensed from `sqlalchemy-alembic`. Set `MetaData(naming_convention=...)` before the first migration so constraint names are deterministic. On `AsyncSession` use `async_sessionmaker(expire_on_commit=False)`, load relations with `selectinload`/`joinedload` (never implicit lazy loads, which raise `MissingGreenlet`), and consider `lazy="raise"`. Treat `alembic revision --autogenerate` as a draft: it misses renames (emits drop + add), custom CHECKs, partial indexes and backfills. For SQLite set `render_as_batch=True` and use `batch_alter_table`. Test `upgrade head`, `downgrade` and re-`upgrade` on a scratch database, or raise `NotImplementedError` for irreversible steps.
