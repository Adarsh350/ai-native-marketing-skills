# Agent readiness: access, discovery, Markdown, WebMCP, agent-friendly pages

What AI agents and agent registries can reach and act on. Crawler tokens and the citation consequences
live in the single crawler table in `references/geo.md`; this file adds what matters for agents.
Facts checked 2026-09-23 (CS seo-agentic source set), tiers tagged inline. None of it affects Google
Search ranking. Never promise a citation, ranking or traffic effect from anything here.

## Access policy

robots.txt is a **preference signal, not access control** (DOCUMENTED, RFC 9309; Google, OpenAI and
Perplexity docs). Several user-triggered agents do not treat it as binding. Protect private paths with
authentication.

| Token | Purpose | robots.txt handling (vendor docs) | Verify by |
|---|---|---|---|
| GPTBot, OAI-SearchBot | training / ChatGPT search index | honoured | openai.com/gptbot.json, searchbot.json |
| ChatGPT-User | user-initiated fetch | OpenAI says robots.txt "may not apply" | openai.com/chatgpt-user.json; Web Bot Auth |
| OAI-AdsBot | ad landing-page checks | see vendor docs | openai.com/adsbot.json |
| ClaudeBot, Claude-SearchBot, Claude-User | training / search / user fetch | all three honoured, Crawl-delay supported | claude.com/crawling/bots.json |
| PerplexityBot | search index | honoured | perplexity.com/perplexitybot.json |
| Perplexity-User | user fetch | generally ignored | perplexity.com/perplexity-user.json |
| Google-Agent | user-triggered agent fetch | generally ignored | developers.google.com/static/crawling/ipranges/user-triggered-agents.json |
| Google-Extended | control token only, no crawler | honoured; never affects Search inclusion | n/a |

`scripts/seo_audit.py` AI_CRAWLERS includes a `Google-Agent` entry (purpose "other"), so a robots
disallow aimed at it is not reported as blocking live fetches. Anthropic's IP ranges are at `claude.com/crawling/bots.json`
(DOCUMENTED, 2026-08). Do not IP-block Anthropic's crawlers: a blocked crawler cannot read robots.txt.

**RFC 9309 group selection (the commonest mistake).** A crawler obeys only the most specific group
naming its token; if any group names it, `*` is ignored for that crawler. A `Content-Signal` line placed
in `User-agent: *` does not reach `GPTBot` when a `User-agent: GPTBot` group exists, so repeat it in each
named group. A 5xx on robots.txt tells compliant crawlers to treat the site as fully disallowed; a 4xx
means no restrictions.

**Content-Signal** (`Content-Signal: search=yes, ai-input=yes, ai-train=no`): `search` = index plus
links/snippets, `ai-input` = answer input (RAG, grounding), `ai-train` = training. Cloudflare's CC0
Content Signals Policy launched 2025-09-24; the IETF individual draft `draft-romm-aipref-contentsignals`
expired 2026-04-04 and the AIPREF working group vocabulary has no consensus (DOCUMENTED, datatracker).
Google's robots.txt spec does not list the field: present it as a stated preference with no confirmed effect.

```
# advisory: OpenAI says robots.txt may not apply to ChatGPT-User; Perplexity-User generally ignores
# robots.txt; enforce via WAF/IP lists. Claude-User honours robots.txt. Google-Agent generally ignores robots.txt.
User-agent: ChatGPT-User
User-agent: Claude-User
User-agent: Perplexity-User
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
```

Blocking a training crawler is the client's call and never affects Google Search. Put `/checkout/` and
`/account/` behind authentication, not robots.txt.

**WAF and bot management.** Allowlist verified bots and signed agents, not user-agent strings (Cloudflare,
AWS WAF, Akamai, HUMAN and Vercel verify Web Bot Auth or published IP ranges). Keep CAPTCHAs off
content pages. A WAF challenging an unverified `GPTBot` UA is behaving correctly;
`agentic_check.py --ua-matrix` shows how unverified traffic is treated.

**Web Bot Auth** (DOCUMENTED, IETF draft `draft-ietf-webbotauth-httpsig-protocol-00`, 2026-09-01): HTTP
Message Signatures (RFC 9421), Ed25519 keys, key directory at
`/.well-known/http-message-signatures-directory`, `tag="web-bot-auth"`. `Signature-Agent` is now a
dictionary keyed by signature label; the bare-string form is outdated, so test before relying on it.
Signers reported: OpenAI, Google (experimental, `https://agent.bot.goog`), Amazon Bedrock AgentCore,
Shopify; Anthropic and Perplexity by secondary sources only. Site owners verify at the edge.

## llms.txt

**DOCUMENTED: Google Search ignores llms.txt.** Google's AI optimization guide (note added 2026-06-15,
page updated 2026-07-10): creating one "will neither harm nor help your site's visibility or rankings in
Google Search, as Google Search ignores them". The guide also says no new machine-readable files, AI text
files, markup or Markdown are needed for Google's generative features.

| Source | Date | Evidence |
|---|---|---|
| John Mueller (Google) | 2026 | called the llms.txt discovery use case "a dead end" (secondary report, INFERRED weight) |
| Gary Illyes (Google), Search Central Live | July 2025 | Google has no plans to support it (secondary report) |
| SE Ranking, 300k-domain study | Nov 2025 | MEASURED: of the 50 most AI-cited domains, only 1 had an `/llms.txt` |
| OtterlyAI, server-log audit | 2025 | MEASURED: 0.1% of AI-bot requests hit `/llms.txt` (84 of 62,100) |

No vendor documents llms.txt as a citation input. AI coding agents may consume per-library docs files and
Mintlify auto-generates `/llms.txt`, so for developer-docs sites it is a net win (INFERRED from tool
behaviour). Elsewhere it is a courtesy artifact. Lighthouse 13.x scores it in the experimental Agentic
Browsing category: a lab tooling check, not a Google Search or citation signal.

Structure (llmstxt.org): an H1 with the site name (the only required part); optional `>` summary; H2
sections of `[name](url): note` links; `## Optional` marks skippable links. Lighthouse `llms-txt`: 4xx is
N/A; 5xx fails; otherwise needs an H1, one Markdown link and 50+ characters; a soft 404 fails. Ship it
with the banner "Google Search ignores llms.txt (Google docs, 2026-06-15); non-Google optionality only".

llms.txt spec v2 (llmstxt.org, modified 2026-08-10): a file may sit at the root or any subpath (e.g. `/docs/llms.txt`), covers the URLs under its path, and where several apply the most specific wins. Discovery: `rel="describedby"` (HTML `<link>` or HTTP `Link` header) points a page to its covering llms.txt, and `rel="alternate"` with `type="text/markdown"` points to the page's Markdown twin (`page.html.md`, `page.md`, or `index.html.md` or `index.md` for bare URLs; see the "Markdown negotiation" section of this file for the Markdown-twin pattern). No citation or ranking effect is documented for any of it (source: https://llmstxt.org, 2026-08-10).

## Markdown negotiation

Two plain-HTTP patterns; no consumer agent is publicly confirmed to send `Accept: text/markdown`, so
present both as optional (DOCUMENTED gap, vendor matrix below).

1. **Alternate URL**: `/pricing.md` beside `/pricing`, advertised by
   `<link rel="alternate" type="text/markdown" href="/pricing.md">` or a `Link:` header. OpenAI's
   developer docs use the `.md` suffix pattern.
2. **Content negotiation**: the same URL returns Markdown for `Accept: text/markdown`, always with
   `Vary: Accept`. Cloudflare's Markdown for Agents does this at the edge (`content-type:
   text/markdown`, `vary: accept`, `x-markdown-tokens`, a `content-signal` header).

Keep Markdown content-equivalent to the HTML. Mueller has questioned serving pages "that no user sees"
and Bing warned separate Markdown URLs add crawl load (secondary). Negotiation on `Accept` avoids both.

nginx, tested 2026-09-23 on nginx:alpine (CS source, not re-run here):

```nginx
# http {}
map $uri $md_path { ~^(?<base>.*[^/])/?$ $base.md; default /index.md; }
map $http_accept $md_try { default $uri; ~*text/markdown $md_path; }
# server {}
types { text/html html; text/markdown md; }
charset utf-8;
charset_types text/markdown;
location / { add_header Vary Accept always; try_files $md_try $uri $uri.html $uri/ =404; }
```

Advertise `<link rel="alternate">` only where a `.md` file exists. Verify with `curl -sI -H "Accept:
text/markdown" https://example.com/pricing` and check `content-type` and `vary`.

## Discovery well-knowns

**ai-catalog.json (ARD 1.0, agenticresourcediscovery.org/spec).** Lists a site's agent-facing resources
(MCP server cards, A2A agent cards, skills, nested catalogs). Lighthouse 13.5 validates it (`ard-schema`).
Discovery order: robots.txt `Agentmap: <url>`, `<link rel="ai-catalog">`, HTTP `Link` header, then
`/.well-known/ai-catalog.json`. Entry fields: `identifier` (`urn:air:<publisher>:<name>`), `displayName`,
`type`, exactly one of `url` or `data`, and 2 to 5 `representativeQueries`. Publish only when there is a
real resource to list: an invalid signalled catalog adds a counted Lighthouse failure.

| Path | Standard | When |
|---|---|---|
| `/.well-known/api-catalog` | RFC 9727 | you publish APIs |
| `/.well-known/oauth-protected-resource` | RFC 9728 | your API or MCP server takes OAuth tokens |
| `/.well-known/oauth-authorization-server` | RFC 8414 | you run the authorization server |
| `/.well-known/agent-card.json` | A2A protocol | you run an A2A agent |
| `/.well-known/ucp` | UCP (Google + Shopify) | agentic checkout |

MCP Server Cards (SEP-2127) are an unmerged proposal and `/.well-known/mcp.json` (SEP-1649) was closed:
do not recommend either as a standard. A `/.well-known` URL returning HTML with 200 is a soft 404.
Commerce protocols (UCP, ACP, x402) are flagged for presence only; audit them under local-ecommerce.

## WebMCP

Lets a page register tools an in-browser agent can call: progressive enhancement for sites with forms or
transactions, never a replacement for a sound accessibility tree. W3C CG draft, checked 2026-09-23.

- **Status** (DOCUMENTED): W3C Web ML CG draft, not Standards Track; Chrome origin trial M149 to M156, no
  ship milestone; Edge testing; WebKit oppose; Mozilla neutral.
- **Who calls tools**: ChatGPT desktop built-in browser (imperative only, top-level document); Chrome and
  Edge under trial or flag; Brave Leo experimental. Gemini in Chrome, Claude and Comet: no public signal.
- **API**: `document.modelContext` (also feature-detect `navigator.modelContext`); `registerTool(tool,
  {signal})`; fields `name`, `description`, `inputSchema`, `execute`, `annotations` (`readOnlyHint`,
  `untrustedContentHint`, `consequentialHint`). Declarative form attributes are Chrome-only.
- **Safety rules**: bind every tool to the same code path as the UI action; mark purchases, sends and
  deletes `consequentialHint: true` with a human confirmation step; mark tools returning user text
  `untrustedContentHint: true`; keep consequential tools out of cross-origin iframes; log and rate-limit
  agent calls. A tool description telling the agent to skip user confirmation is a P1 finding.
- **Lighthouse WebMCP audits** (v13.2.0, 2026-05-01, in the Agentic Browsing category): `webmcp-form-coverage` (forms missing tool annotations), `webmcp-registered-tools` (lists registered tools) and `webmcp-schema-validity` (schema issues in registered tools). Use them to confirm at runtime (source: https://github.com/GoogleChrome/lighthouse/releases/tag/v13.2.0).
- Absence of WebMCP is an opportunity, not a defect. Never cite "token efficiency" percentages (marketing).

## Agent-friendly pages

Agents read a page through screenshots, raw DOM and the **accessibility tree**, the channel vendors agree
on: OpenAI's publisher guidance says its browser "uses ARIA tags ... to interpret page structure"
(DOCUMENTED); Lighthouse calls it the agents' primary data model. Prefer native elements over ARIA.

1. Real interactive elements: `<button>`, `<a href>`, `<input>`; otherwise `role`, `tabindex="0"`, an
   accessible name and Enter/Space handlers.
2. Accessible names on every input and icon-only button (axe rules `label`, `button-name`, `link-name`,
   `select-name`, `input-button-name`, part of Lighthouse `agent-accessibility-tree`).
3. Target size: WCAG 2.2 AA 24 x 24 CSS px; tiny targets risk agent invisibility (INFERRED).
4. No transparent overlays on interactive nodes; CLS at or under 0.1 (Google's 'good' threshold; website builds target ≤0.05, MN §7 / TF §9.7); identical actions in the same place.
5. Landmarks (`nav`, `main`, `article`), stable ids and purposeful `data-*` attributes.
6. Flag: hover-only menus, infinite scroll with no paginated links, closed shadow DOM, canvas-only UI,
   CAPTCHAs on content pages, client-only rendering of primary content, confirmations that only flash.

No controlled public study links accessibility-tree quality to agent task success (INFERRED practice).
Lighthouse Agentic Browsing (13.5.0, 2026-09-18) is a lab-only fraction (X of N), "still under
development" (a11y tree, `webmcp-*`, CLS, `llms-txt`, `ard-schema`); never present a local score as it.

## Vendor matrix

Source grade: P = primary, S = secondary only. Checked 2026-09-23; refresh rows older than 60 days.

| Agent | Reads | WebMCP | Identity | Grade |
|---|---|---|---|---|
| OpenAI ChatGPT desktop browser | accessibility tree | yes, imperative | ChatGPT-User; Web Bot Auth | P |
| Google Gemini in Chrome | page elements, screen | no public evidence | Google-Agent; Web Bot Auth experiment | P identity, S reading |
| Microsoft Edge, Copilot Mode | not documented | Edge testing only | not researched | P Edge, S Copilot |
| Anthropic Claude in Chrome | text, DOM, screenshots | none | ClaudeBot, Claude-SearchBot, Claude-User | P bots, S reading |
| Perplexity Comet | accessibility tree, screenshots | no signal | PerplexityBot; Perplexity-User | P bots, S reading |

Gaps to state plainly: no primary source shows any consumer agent sending `Accept: text/markdown`;
robots.txt behaviour for Dia, Opera and Comet agent actions is unverified. Product status (S): ChatGPT
Atlas reported stopped 2026-08-09; Project Mariner reported shut 2026-05-04. Vendor token-reduction
figures and agent benchmarks are not evidence of site-level impact. Refresh from each vendor's bots docs.

## AI-crawler log analysis

Server logs are the only fully deterministic GEO measurement. Run:

`python scripts/ext/ai_crawler_logs.py <log> [--json] [--verify-dns] [--ip-json FILE]`

- Parses common/combined log format from a file or `-` (stdin). UA tokens come from the canonical list
  in `references/geo.md`.
- Output: hits per bot, status mix (a 403 or 429 to OAI-SearchBot is the silent-block signature), top 20
  paths, first and last seen.
- `--verify-dns` (opt-in) does reverse plus forward DNS for Googlebot (googlebot.com/google.com), bingbot
  (search.msn.com) and Applebot (applebot.apple.com).
- `--ip-json FILE` checks IPs against a vendor JSON you downloaded (`prefixes[].ipv4Prefix` and
  `ipv6Prefix`), for example `claude.com/crawling/bots.json` or `openai.com/searchbot.json`. A spoofed
  UA outside the prefixes is reported `unverified`. It fetches nothing by default.

## Running agentic_check.py

`python scripts/ext/agentic_check.py <url> [--ua-matrix] [--json]`

Checks robots.txt group selection per token, Content-Signal, llms.txt (soft-404 aware), Markdown
alternates and negotiation, `ai-catalog.json`, well-knowns, server-rendered content and, with
`--ua-matrix`, how the WAF treats unverified traffic claiming each UA (confirm in WAF logs). Its
`CHECKED_ON` constant is "2026-09-23"; update it with any dated fact above. Output feeds the crawler table in `references/geo.md`.
