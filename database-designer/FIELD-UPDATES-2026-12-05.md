# Database-designer field updates (2026-12-05 run)

Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Concurrency

- **Serverless race conditions.** Double bookings, oversold stock and lost updates come from check-then-write logic in app code. Use one of four Postgres fixes: an atomic `UPDATE ... SET qty = qty - 1 WHERE qty > 0`, `SELECT ... FOR UPDATE` inside a transaction, a version column for optimistic locking (`UPDATE ... WHERE id = $1 AND version = $2`, retry on zero rows), or a DB constraint (unique index, exclusion constraint, `CHECK (qty >= 0)`) that makes the bad state impossible. Do not rely on app-level checks alone. Source: https://prisma.io/blog/race-conditions-in-serverless-apps (2026-11-30)

## Neon

- **pg_mooncake is deprecated.** It can no longer be installed on Neon. Do not use it in new migrations. Existing databases keep working, so plan a move off it. Source: https://neon.com/docs/changelog (2026-12-04)
- **Egress price drop.** Paid-plan egress is $0.09/GB (was $0.10/GB) above the included 500 GB, effective 2026-12-01. Use the new figure in cost estimates and keep them tied to the provider pricing page. Source: https://neon.com/docs/changelog (2026-12-04)

## SQLite

- **Production SQLite rules.** Condensed from sickn33/agentic-awesome-skills, `plugins/agentic-awesome-skills/skills/sqlite-development`.
  - Set `PRAGMA foreign_keys = ON` on every new connection; it defaults to OFF per connection. Run `PRAGMA foreign_key_check` after bulk loads.
  - Use `journal_mode = WAL` with a `busy_timeout`. `synchronous = NORMAL` can lose recent commits on power loss, so use `FULL` when they must survive. Keep WAL databases off network filesystems.
  - Start write transactions with `BEGIN IMMEDIATE`. A deferred transaction that reads then upgrades fails at once with `SQLITE_BUSY`, ignoring `busy_timeout`.
  - Declare new tables `STRICT` (SQLite 3.37+) and enforce invariants with `CHECK`; store money as integer minor units.
  - FTS5 external-content tables need `AFTER INSERT/UPDATE/DELETE` sync triggers, plus a `'rebuild'` backfill when attached to a populated table.
  - Changing column types, nullability, CHECKs or foreign keys needs the 12-step table rebuild: set `foreign_keys = OFF` before `BEGIN`, drop dependent views first, copy by explicit column list, run `foreign_key_check` before `COMMIT`. Back up with `VACUUM INTO` or the online backup API, not a raw file copy of a live WAL database.
