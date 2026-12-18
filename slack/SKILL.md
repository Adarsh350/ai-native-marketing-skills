---
name: slack
description: Interact with Slack workspaces — read messages, send messages, search conversations, check unreads, find users/channels, or automate any Slack task. Triggers include "check my Slack", "what channels have unreads", "send a message to", "search Slack for", "extract from Slack", "find who said", or any task requiring Slack interaction.
allowed-tools: mcp__claude_ai_Slack__*, mcp__playwright__*
metadata:
  priority: 68
  promptSignals:
    phrases:
      - check my Slack
      - unread channels
      - send a message to Slack
      - search Slack
      - extract from Slack
      - Slack workspace
      - Slack automation
      - check Slack
    minScore: 4
---

# Slack Automation

Interact with Slack using the Slack MCP (`mcp__claude_ai_Slack__*` tools). Playwright MCP is a fallback only for UI automation tasks the Slack MCP cannot handle.

## Tool Selection

**Use Slack MCP for:**
- Reading channels and threads
- Sending messages (or drafts)
- Searching messages and users
- Finding channel members
- Reading/writing canvases
- Adding reactions

**Fall back to Playwright MCP (`mcp__playwright__` tools) only for:**
- Tasks the Slack MCP tools don't cover (e.g. clicking UI elements only visible in the Slack web app, reading specific UI states)

## Core Workflow

1. **Identify the task** — read, send, search, or manage
2. **Select the right MCP tool** (see reference below)
3. **Execute** — pass exact channel names, user IDs, or search queries
4. **Report back** — summarize findings or confirm actions taken

## Common Tasks

### Check Unread Messages

Search for recent messages you haven't seen:

```
mcp__claude_ai_Slack__slack_read_channel  →  channelId, limit
mcp__claude_ai_Slack__slack_search_public_and_private  →  query: "after:yesterday"
```

### Send a Message

```
mcp__claude_ai_Slack__slack_send_message  →  channelId, text
mcp__claude_ai_Slack__slack_send_message_draft  →  channelId, text (for review before sending)
```

### Search Channels and Threads

```
mcp__claude_ai_Slack__slack_search_channels  →  query
mcp__claude_ai_Slack__slack_read_thread  →  channelId, threadTs
mcp__claude_ai_Slack__slack_search_public  →  query (public channels only)
mcp__claude_ai_Slack__slack_search_public_and_private  →  query (all accessible)
```

### Find Users

```
mcp__claude_ai_Slack__slack_search_users  →  query
mcp__claude_ai_Slack__slack_read_user_profile  →  userId
mcp__claude_ai_Slack__slack_list_channel_members  →  channelId
```

### React to Messages

```
mcp__claude_ai_Slack__slack_add_reaction  →  channelId, timestamp, reaction (emoji name without colons)
mcp__claude_ai_Slack__slack_get_reactions  →  channelId, timestamp
```

### Canvases

```
mcp__claude_ai_Slack__slack_read_canvas  →  canvasId
mcp__claude_ai_Slack__slack_create_canvas  →  channelId, title, content
mcp__claude_ai_Slack__slack_update_canvas  →  canvasId, content
```

### Schedule Messages

```
mcp__claude_ai_Slack__slack_schedule_message  →  channelId, text, postAt (Unix timestamp)
```

### Create a Conversation

```
mcp__claude_ai_Slack__slack_create_conversation  →  creates a channel, group DM, or IM as the authenticated user (check the tool schema for arguments)
```

(source: https://docs.slack.dev/changelog, 2026-05-13)

## Best Practices

- **Prefer `send_message_draft` first** — show user the message before sending, then confirm
- **Search before navigating** — `slack_search_channels` to find channel IDs rather than guessing
- **Use timestamps for threads** — thread replies need the parent message's `ts` field
- **Reactions**: emoji name without `:` (e.g. `thumbsup`, not `:thumbsup:`)
- **Write-safety gate for sends** (technique from sickn33/agentic-awesome-skills `slack-automation`, 2026-10-31): before any send, preview mass mentions (`@channel`, `@here`, user groups) and shared/Slack Connect channel exposure; after an uncertain send (timeout, no ack), reconcile by reading the channel before retrying so you do not double-post; keep the `channel` ID and `ts` of every message you send so edits and thread replies can target it.
- **System notifications**: channel-membership, user-group, Slack Connect and retention notices now come from the system user USLACK ("Slack"), not Slackbot; user-typed Slackbot messages are unchanged (source: https://docs.slack.dev/changelog, 2026-06-17)

## Playwright MCP Fallback

For UI-only tasks (clicking interface elements, capturing screenshots of Slack state):

```
mcp__playwright__browser_navigate  →  https://app.slack.com
mcp__playwright__browser_snapshot  →  get interactive elements
mcp__playwright__browser_click  →  @ref
mcp__playwright__browser_take_screenshot  →  capture state
```

## Platform Notes (for building or advising on Slack apps)

- **Agent messaging (`agent_view`)**: agent conversations look like ordinary DMs with threaded replies; new agent apps can only use `agent_view`, so recommend it for any new agent app (source: https://docs.slack.dev/changelog, 2026-06-30).
- **`assistant_view` is deprecated in February 2027.** The Agent Sessions API replaces the assistant methods: `agents.sessions.setStatus` replaces `assistant.threads.setStatus`, `agents.sessions.rename` replaces `assistant.threads.setTitle`; existing calls work via a compatibility bridge. (source: https://docs.slack.dev/changelog, 2026-08-20).
- **Slack Code**: an agent can create an ephemeral channel from an existing conversation for multi-step work, add bookmarks and artifacts, post status updates, and archive the channel when done (`agents.conversations.create` / `archive` / `setProperties` / `setView`) (source: https://docs.slack.dev/changelog, 2026-10-07).
- **Slackbot MCP Client**: developers can connect their own MCP servers; Slackbot discovers and invokes their tools from user prompts, with four auth methods including Slack identity auth (source: https://docs.slack.dev/changelog, 2026-06-18).
- **Slack MCP and Skills Plugin** for Claude Code and Cursor: an official plugin exists that connects the Slack MCP Server plus platform skills (Block Kit, app scaffolding, Web API, CLI, messaging, search) (source: https://docs.slack.dev/changelog, 2026-07-31).
- **Marketplace submission** requires at least 10 installs on active workspaces, kept for the whole review (source: https://docs.slack.dev/changelog, 2026-09-01).
- **Slack CLI v4.12.0** adds `slack skill` and a `--skill` flag that print an Agent Skills-format markdown file teaching coding agents the CLI, so load CLI usage from it instead of memorized commands; also fixes app install, deploy and API request bugs (source: https://docs.slack.dev/changelog, 2026-10-30).

## References

- **Slack help**: https://slack.com/help
- **Keyboard shortcuts**: Type `?` in Slack for shortcut list
