# Meta-agent — reference notes

| Note | Covers | Official source |
|---|---|---|
| [01-subagent-file-format.md](01-subagent-file-format.md) | Where agent files live, every frontmatter field, and the files Claude Code skips | Claude Code docs: Subagents |
| [02-tools-and-spawning.md](02-tools-and-spawning.md) | `tools`, `disallowedTools`, `Agent(agent_type)`, depth limit | Claude Code docs: Subagents |
| [03-skills-and-preloading.md](03-skills-and-preloading.md) | `SKILL.md`, skill frontmatter, the 1,536-character listing cap, supporting files, `skills:` preload | Claude Code docs: Skills, Subagents |
| [04-roster-sync.md](04-roster-sync.md) | The Blurivacy rules that keep `.claude/` and `docs/expert-roster.md` in step | Project decision |

Examples (`../examples/`) are runnable: `node <file>.check.mjs`. `ex01-team-validator` checks the real
`.claude/agents` and `.claude/skills` of this repository.
