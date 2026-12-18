# Field updates

Dated additions from upstream research. SKILL.md has pre-existing local edits, so updates live here.

## 2026-12-05 - Stitch MCP V2 tool API
- google-labs-code/stitch-skills migrated the Stitch MCP skills to the V2 tool API, with dual-mode V1/V2 support and legacy V1 upgrade guidance (commit ec113fb, merge e807322).
- Stitch MCP calls (the optional MCP integration noted in SKILL.md) now target V2. This skill is instructions only (no MCP calls of its own), so it runs unchanged in either mode.
- Legacy V1 projects: follow the V1-to-V2 upgrade guidance in the upstream repo before reusing old tool calls.
- Source: https://github.com/google-labs-code/stitch-skills/commits/main
