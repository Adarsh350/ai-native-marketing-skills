# claudeception field updates, 2026-12-12 run

Additive notes. SKILL.md has uncommitted edits, so this file is linked from README.md instead.

## Skill size limit when saving extracted skills

- Skills, commands and agents from a project or plugin no longer load when their frontmatter exceeds 64 KB (Claude Code 2.1.340, 2026-12-08). `/status` names the offending file. Keep extracted skill frontmatter small and check `/status` after saving a new skill. Source: https://code.claude.com/docs/en/changelog

See also `FIELD-UPDATES-2026-11-28.md` (Environment Audit additions).
