# Slack field updates (2026-12-12 run)

Additive notes from the weekly currency run. They do not replace anything in SKILL.md. Earlier runs: FIELD-UPDATES-2026-11-28.md, FIELD-UPDATES-2026-12-05.md.

## Platform

- **To-dos API (2026-12-07).** New `todos.create`, `todos.update` and `todos.list` Web API methods manage a user's to-dos, including free-text, message-based and Salesforce task to-dos. `todos.update` actions: complete, reschedule, snooze, retitle. Source: https://docs.slack.dev/changelog
- **Add to Slack for agent platforms (2026-12-11).** Companies running their own agent platforms can provision agents into Slack through Add to Slack. A manager app creates, installs and manages one Slack app per agent, so it scales to many agents. Source: https://docs.slack.dev/changelog
- **Channel analytics API (2026-12-11).** New `admin.analytics.channels.activity` and `admin.analytics.channels.metadata` Web API methods return the channel analytics dashboard data as JSON. Scope: `admin.analytics:read`. Join the two on `channel_id`; page through `channel_ids`. Source: https://docs.slack.dev/changelog
- **Already covered, now in the API reference sense (2026-12-04).** Bookmark folders (`bookmarks.add` with `local_folder`, `parent_id`, `bookmarks.edit`, `bookmarks.remove`) are in FIELD-UPDATES-2026-12-05.md; removing a folder deletes its links and tab.
