# claudeception field updates, 2026-11-28 run

Additive notes folded in from upstream. Router pointer from SKILL.md (Environment Audit) is not yet added because SKILL.md has uncommitted edits.

## Environment Audit: turn memory-dependent rules into code paths

Technique from sickn33/agentic-awesome-skills `agent-instructions` (https://github.com/sickn33/agentic-awesome-skills/tree/main/plugins/agentic-awesome-skills/skills/agent-instructions, adapted from phuryn/product-engineering; upstream date_added 2026-11-21, checked 2026-11-28).

Extends the "Coding standards" and "No-ops" bullets of the Environment Audit and the steering-file review:

- **Prose vs. code test.** For every rule found or about to be written into CLAUDE.md/AGENTS.md, ask: does compliance depend on the agent remembering it at the decisive moment? If yes, prose will lose. Turn it into a code path: a test, a script, or a required argument/validation that runs. Writing the rule down feels like the fix, which makes the reflex invisible from inside. Keep prose only for taste and judgement, short.
- **Reachability check.** Every instruction or doc file must be reachable from the entry file (CLAUDE.md/AGENTS.md) the day it is created, by a chain of pointers. A file no chain reaches does not exist for the agent. Flag orphaned docs as findings; the upstream skill ships a stdlib-only `check_reachable.py` for this, and a repo can wire an equivalent into its test gate.
- **File the rule at the fire point.** Put a rule where it must change a decision (the task's own doc or the file the agent is already editing); leave a pointer at the topical home. Reachable in the wrong task is unreachable.
- **Receipt per added rule.** Date plus what went wrong, so a later reader can check the reason.
