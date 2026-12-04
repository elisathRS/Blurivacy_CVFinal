---
name: agent-design
description: "Design, review and improve the Blurivacy agent team \u2014 subagent files in .claude/agents, skills in .claude/skills, tool scopes, the skills: wiring, and the roster. Use when adding/changing an agent or skill, or after a wave to tune the team."
---

# Agent design (Claude Code subagents and skills)

File formats (Claude Code docs):
- **Subagent**: `.claude/agents/<name>.md`. YAML frontmatter (`name` and `description` required; optional `tools`, `disallowedTools`, `model`, `skills`, `memory`, `color`, `maxTurns`, `effort`, …), then a Markdown system prompt. Field names are camelCase. An unknown field is ignored silently.
- **Skill**: `.claude/skills/<skill-name>/SKILL.md`. Frontmatter `name` and `description` (put the key use case first; truncated at 1,536 characters), then concise instructions. The content stays in context once loaded, so keep it short.
- `skills:` in an agent **preloads the full skill content** at startup (up to 32 skills). Skills with `disable-model-invocation: true` can't be preloaded.
- Subagents don't inherit the conversation. Everything they need comes from their prompt, their preloaded skills, CLAUDE.md, and the delegation prompt.

Team rules:
1. One owner per skill. The `skills:` list of each agent **must match** the matrix in `docs/expert-roster.md` §3.
2. Only `orchestrator` has the `Agent` tool. Experts leave `Agent` out of `tools`, which enforces hand-offs through the orchestrator.
3. Use the least tools each role needs (for example, the reviewer has no Edit).
4. Every agent prompt ends with the hand-off report format (skill `task-planning-and-integration`).
5. Descriptions say **when to delegate**, in concrete trigger terms.

Review after each wave:
- Did agents stay in scope? Did they repeat work? Were hand-offs complete?
- Update the prompts, skills and roster together. Record the changes in `docs/team-changelog.md`.
- Validate: `node knowledge/meta-agent/examples/ex01-team-validator/validate-team.mjs` checks every rule above against `.claude/` and the roster. Reference notes with source links: `knowledge/meta-agent/docs/`.
