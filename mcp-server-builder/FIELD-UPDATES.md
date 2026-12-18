# Field updates

Dated additions from upstream sibling skills. Additive; SKILL.md and the vendored files are unchanged.

## 2026-11-28 run

### Tool-surface checks before listing a server
Source: https://github.com/sickn33/agentic-awesome-skills/tree/main/plugins/agentic-awesome-skills/skills/mcp-server (adapted from phuryn/product-engineering, upstream commit 8ebb50bb, date_added 2026-11-21; directory observations "observed 2026-10").
- Every tool carries a `title` and `readOnlyHint` or `destructiveHint`. Claude's directory flags tools lacking them (observed 2026-10). An action stays destructive even when another tool can undo it (OpenAI guidelines, read 2026-10-26).
- Every argument has a description and every tool an `outputSchema`; a test holds both against the real handlers. Smithery scores each out of 10 (observed 2026-10).
- `tools/list` has a size budget. Pin it in a test: every client loads it into the model's context, so per-field descriptions can expand it.
- Log every call, refused ones included, before the server is listed anywhere. It is the only way to learn which clients and directories call you.
- Tool descriptions, titles and server instructions are product copy and each sentence is a claim; review them like code.
- A client counts as supported only once a happy path with it is recorded (date, client, what was called).
- After promoting any tool-surface change (description or schema included), update every published package and listing.
- Let each directory's current page override this list; reread it before every submission and record the date.

### ChatGPT / Apps SDK directory submission checklist
Source: https://github.com/sickn33/agentic-awesome-skills/tree/main/plugins/agentic-awesome-skills/skills/chatgpt-plugin (adapted from phuryn/product-engineering, upstream commit 8ebb50bb; OpenAI pages read 2026-10-26).
- Declare authentication per server in `mcp.json` before the first upload. For a server with no sign-in, never complete an OAuth sign-in in the portal: the connection it makes is kept.
- Set `readOnlyHint`, `destructiveHint` and `openWorldHint` explicitly on every tool. Keep one justification sentence per hint per tool ready (the submission-errors page still lists `justification_required`).
- Accept `_meta` on every request's `params`; ChatGPT sends user, session, location, trace and call ids on every tool call (observed 2026-10-27). A parser refusing unknown keys would refuse them all.
- Gate tool calls, not `initialize` and `tools/list`; the portal scanner calls from outside ChatGPT's published address ranges (observed 2026-10-23).
- No tool asks for a secret and no reply contains one. The privacy policy names every field a reply returns, nested and error replies included; a test holds policy and replies equal both ways.
- Package ZIP: check it before every upload and pin it to the package by test. Review materials (five positive cases, three negative, video link, release notes) travel in the ZIP; the reviewer's account goes in the portal, never in the ZIP.
- Prepare a reviewer account when the server has sign-in: sample data, no emailed or texted code, a plan on which every case succeeds.
- Prove production as a custom connector in ChatGPT first and record the review video that way. Projects with EU data residency cannot submit plugins with MCP servers. The MCP origin can never change after submission.
- Listing copy sells nothing: no pricing, trials or promotions, and no "MCP" or "Plugin" after the name.
- OpenAI's pages win over this list where they disagree; reread before each submission.
