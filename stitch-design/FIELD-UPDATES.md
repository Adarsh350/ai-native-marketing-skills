# Field updates

Dated additions from upstream (google-labs-code/stitch-skills). Newest first. Source: https://github.com/google-labs-code/stitch-skills/commits/main

## 2026-12-10 - camelCase V2 argument names
- Upstream skills now pass Stitch MCP V2 arguments in camelCase (`projectId`, `screenId`, not `project_id`, `screen_id`). Treat snake_case call examples in this skill (references/tool-schemas.md, workflows/) as legacy V1 style; use camelCase against a V2 server. (commit e7272b8, PR #147)

## 2026-12-05 - Stitch MCP V2 tool API
- Upstream migrated the Stitch skills to the V2 MCP tool API, with dual-mode V1/V2 support and upgrade guidance for legacy V1 projects. Calls here target whichever API the connected Stitch server exposes; if tool lookups fail on a V2 server, re-list the server's tools and use its schema rather than the names in this skill. (commit ec113fb, merge e807322)
- Legacy V1 projects: the upstream commit carries upgrade guidance; read it before migrating (unverified here, so no steps are copied).

## 2026-12-04 - Hex colors with alpha
- Upstream `extract-design-md` now normalizes hex colors that carry an alpha channel (8-digit `#RRGGBBAA`). When extracting or writing a DESIGN.md palette, normalize alpha hex to one consistent form and state the opacity in the role text. (commit 8e41167, PR #135)
