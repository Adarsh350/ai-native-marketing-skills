# Slack field updates (2026-12-05 run)

Additive notes from the weekly currency run. They do not replace anything in SKILL.md.

## Platform

- **Bookmark folders (2026-12-04).** Apps can now create, rename and remove bookmark folders in channels. Use `bookmarks.add` with `type: local_folder`, pass `parent_id` to put links inside a folder, `bookmarks.edit` to rename a folder, and `bookmarks.remove` to delete it. Removing a folder deletes its links and its tab. No new scope. Source: https://docs.slack.dev/changelog
- **Pull request tab in code channels (2026-11-30).** `agents.conversations.setView` accepts `type: pull_request` with `view_key` and `pr_url`, showing a live GitHub pull request tab with per-viewer state. The same changelog entry lists related breaking changes, so check it before updating existing `setView` calls. Source: https://docs.slack.dev/changelog
- **User connections (2026-11-30).** New `features.user_connections` manifest setting and `apps.user.connection.requestAuth` method give apps and third-party agents a standard way to link user accounts and check connection status. `requestAuth` opens and updates Slack's connect modal. Source: https://docs.slack.dev/changelog
- **Slackbot skill sets (2026-11-30).** New `slackbot.skillSets.*` Web API methods group Slackbot skills into skill sets that users add to their libraries. Skills added to a set later appear for users automatically. Source: https://docs.slack.dev/changelog

## Distribution and tooling

- **Marketplace update notifications (2026-12-01).** A Marketplace release that requests more permissions can send an Update Notification from Published App Settings ("Send Update Notification"). Each approving workspace admin gets an app request and must approve it and reinstall the app. Source: https://docs.slack.dev/changelog
- **Developer sandbox seats (2026-12-01).** Sandboxes created after 2026-11-26 allow up to two frontline members, on top of eight full members and two guests. Existing sandboxes and basic sandboxes do not support frontline members. Source: https://docs.slack.dev/changelog
- **Slack Skills Plugin v1.9.0 (2026-11-27).** Adds Antigravity CLI install via `agy plugin install` (skills only, no commands or MCP server). `test-slack-app` now also tests Deno Slack SDK apps through `deno task test` and trigger setup. Source: https://docs.slack.dev/changelog
