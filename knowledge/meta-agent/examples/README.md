# Meta-agent — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-team-validator/` | `validate-team.mjs`: every rule from the Claude Code docs that makes an agent file skipped or a field ignored, plus the Blurivacy rules (roster matrix, hub and spoke, "Before you answer") | 13 planted mistakes are all reported; the real `.claude/` (12 agents, 27 skills) has zero problems |
| `ex02-good-agent-and-skill/` | A read-only reviewer agent and a short skill, written the way this team writes them | Both pass the validator; the reviewer has no Edit, Write or Agent; the skill's listing is under 1,536 characters and its cited paths exist |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs meta-agent
```

Check the team after any change to `.claude/`:

```bash
node knowledge/meta-agent/examples/ex01-team-validator/validate-team.mjs
```
