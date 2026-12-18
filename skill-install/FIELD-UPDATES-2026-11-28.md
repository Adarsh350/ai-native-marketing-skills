# Field updates 2026-11-28 (Claude Code platform, relevant to installing skills and plugins)
Additive notes from the 2026-11-28 currency run. Source for all entries: https://code.claude.com/docs/en/changelog

## audit (Step 2.F Security Scan) and install
- 2026-11-25 `PreSkillShellCommand` is a new hook event that can refuse a skill or command's inline shell commands as it loads. When auditing a skill that uses inline shell, check whether the user has such a hook. Claude Code 2.1.331 and older show a dialog when a settings file names this event, so do not add it to settings on those versions.
- 2026-11-23 A `PermissionDenied` hook returning `retry:true` now re-runs the refused call only if the user asked for that exact call (previously it told Claude to retry generally). Do not rely on it for automatic retry of a skill's denied shell step.
- 2026-11-23 Plugin manifests accept `optionalDependencies`. Dependencies listed there install with the plugin but can be disabled or uninstalled on their own, so do not assume a listed dependency is fixed when auditing a plugin.
