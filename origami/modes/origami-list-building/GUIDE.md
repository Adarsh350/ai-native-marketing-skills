---
name: origami-list-building
description: Read and write Origami workspace data via the v2 API - list/read tables, columns, rows and cells; upsert rows (v2 is upsert-only); track write batches; upload files; manage workspace documents. Triggers - "read rows from my table", "insert/upsert leads into Origami", "upload this CSV", "export a table", "check my batch status", or any direct Origami data read/write (not an agent prompt). For prompt-driven list building use the origami-api skill; for the sequencer use origami-sequencer.
---

# Origami List-Building & Data API (v2)

Direct read/write access to workspace data under `/api/v2`. Auth: `Authorization: Bearer og_live_...`.
All errors use `{ error, code, details?, handoff? }`; a `handoff.url` is a forwardable in-app link.

For agent-driven list building from a natural-language prompt, use the `origami` (origami-api mode) skill instead — this
skill is for deterministic data operations against tables you already have.

## Workspaces

```bash
# Bootstrap a workspace (needed before uploading files / first run)
curl -X POST https://origami.chat/api/v2/workspaces \
  -H "Authorization: Bearer $ORIGAMI_API_KEY" -H 'content-type: application/json' \
  -d '{"name":"Q3 prospecting"}'
# → 201 { id, name, url }   (403 WORKSPACE_LIMIT_REACHED + upgrade-plan handoff)

curl "https://origami.chat/api/v2/workspaces?limit=50" -H "Authorization: Bearer $ORIGAMI_API_KEY"
# → { workspaces: [...], nextCursor }
```

## Tables, columns

```bash
curl "https://origami.chat/api/v2/tables" -H "Authorization: Bearer $ORIGAMI_API_KEY"
curl "https://origami.chat/api/v2/tables/$TABLE_ID" -H "Authorization: Bearer $ORIGAMI_API_KEY"
curl "https://origami.chat/api/v2/tables/$TABLE_ID/columns" -H "Authorization: Bearer $ORIGAMI_API_KEY"
# columns: [{ id, name, slug, kind: input|enrichment|score|sequence, autoTrigger }]
```

## Reading rows + cells

Rows return **polymorphic typed cells** keyed by column slug:
- `{ type: "scalar", value }` — input columns
- `{ type: "value", value, run? }` — enrichment/score columns (`run` carries status + error when relevant)
- `{ type: "sequence", sequence }` — sequencer columns (links into the Sequence API + the app)

```bash
# Typed cells (default), with filters/sort/cursor pagination
curl "https://origami.chat/api/v2/tables/$TABLE_ID/rows?limit=100" -H "Authorization: Bearer $ORIGAMI_API_KEY"
# Legacy flat shape (v1-compatible): { slug: value }
curl "https://origami.chat/api/v2/tables/$TABLE_ID/rows?cells=flat" -H "Authorization: Bearer $ORIGAMI_API_KEY"
# CSV export
curl "https://origami.chat/api/v2/tables/$TABLE_ID/rows?format=csv" -H "Authorization: Bearer $ORIGAMI_API_KEY"
# Single row / single cell
curl ".../tables/$TABLE_ID/rows/$ROW_ID"            -H "Authorization: Bearer $ORIGAMI_API_KEY"
curl ".../tables/$TABLE_ID/rows/$ROW_ID/cells/$COL" -H "Authorization: Bearer $ORIGAMI_API_KEY"
```

`filters` (JSON array, slug-keyed) and `sort` (`{column,direction}`) are query params; unknown columns →
`400 UNKNOWN_COLUMN`.

## Writing rows — upsert (the one batch write primitive, async)

v2 has a **single** row-write endpoint: upsert. There's no bare insert — an insert-only call is just an
upsert whose rows match nothing (and requiring `matchColumns` stops you from accidentally duplicating rows).
Only **input** columns can be set; enrichment/score columns populate automatically. Returns a `batchId`
immediately — poll the batch for progress. Pass your own `batchId` for **idempotent retries**.

```bash
# Upsert on match columns (case/whitespace-insensitive match)
curl -X POST .../tables/$TABLE_ID/rows/upsert -H "Authorization: Bearer $ORIGAMI_API_KEY" -H 'content-type: application/json' \
  -d '{"rows":[{"email":"x@acme.com","title":"VP Eng"}],"matchColumns":["email"],"enrich":true}'
# → 201 { batchId, counts: { inserted, updated, skipped } }
```

- `matchColumns` (required): real input column slugs; every match value must be present + non-empty on every row.
- `enrich` (default true): enriches freshly **inserted** rows. `reenrichUpdated` (default false): also re-run
  enrichment on rows the upsert **updated** (re-spends credits) — off by default.
- Errors: `UNKNOWN_COLUMN` (matchColumns not input columns), `MISSING_MATCH_VALUE` (null/empty match value),
  `DUPLICATE_MATCH_KEY` (same key twice in one request), `AMBIGUOUS_MATCH` (multiple existing rows match one
  key, 409). Caps: 100 rows/request. To insert-only with no match, target a unique key column (e.g. an
  external id) as `matchColumns`.

## Tracking batches

```bash
curl ".../batches/$BATCH_ID" -H "Authorization: Bearer $ORIGAMI_API_KEY"
# → { status, rowCount, enrichments, creditsUsed, ... }; upsert batches also carry
#   outcomes[] + outcomeCounts{inserted,updated,skipped}
curl ".../batches?tableId=$TABLE_ID" -H "Authorization: Bearer $ORIGAMI_API_KEY"
```

## Uploads & documents

```bash
# Upload (base64-JSON; CSV -> new table, others -> document). Preflight is all-or-nothing.
curl -X POST .../workspaces/$WS_ID/uploads -H "Authorization: Bearer $ORIGAMI_API_KEY" -H 'content-type: application/json' \
  -d '{"files":[{"filename":"leads.csv","content":"<base64>","mode":"table"}]}'
# Append CSV rows to an existing table:
#   {"files":[{"filename":"more.csv","content":"<base64>","mode":"append","tableId":"<uuid>"}]}
# mode: table (CSV only) | append (CSV + tableId) | document. Too many files -> 413 TOO_MANY_FILES; bad mode -> 400 INVALID_UPLOAD_MODE.

# Documents
curl ".../workspaces/$WS_ID/documents"               -H "Authorization: Bearer $ORIGAMI_API_KEY"
curl ".../workspaces/$WS_ID/documents/$DOC_ID"       -H "Authorization: Bearer $ORIGAMI_API_KEY"   # metadata + content
curl -X POST ".../workspaces/$WS_ID/documents/$DOC_ID/rename" -d '{"name":"Renamed"}' -H "Authorization: Bearer $ORIGAMI_API_KEY" -H 'content-type: application/json'
curl -X DELETE ".../workspaces/$WS_ID/documents/$DOC_ID" -H "Authorization: Bearer $ORIGAMI_API_KEY"
```

## See also
- `origami` (origami-api mode) — prompt-driven agent runs (incl. attaching a document/table to a run).
- Full schemas: `docs/openapi-v2.yaml`. v1→v2 route map: `docs/api-v1-to-v2-migration.md`.

