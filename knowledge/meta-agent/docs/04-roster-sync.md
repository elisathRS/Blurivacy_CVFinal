# 04 — Keeping the team in sync with the roster

Source: project rules in `CLAUDE.md` and `docs/expert-roster.md` (the skills matrix). The mechanics
behind them are in notes 01–03.

| Rule | Why | Checked by |
|---|---|---|
| 12 agents in `.claude/agents/`, one per roster row | The roster is the contract the orchestrator routes by | ex01 |
| Each agent's `skills:` equals its ● and ○ cells in the roster matrix | "the agents' `skills:` lists match that matrix exactly" (CLAUDE.md) | ex01 |
| Every skill is used by at least one agent, and every listed skill exists | A missing skill is silently not preloaded | ex01 |
| Only `orchestrator` has `Agent`, and its allowlist is the other 11 | Hub and spoke | ex01 |
| `name` valid, `description` present, `color` from the allowed eight | Otherwise Claude Code skips the file or ignores the field | ex01 |
| Skill `description` (+ `when_to_use`) ≤ 1,536 characters | Truncated in the listing | ex01 |
| Each agent body has a "Before you answer" section pointing at `knowledge/<name>/` | The knowledge folder only helps if it is read first | ex01 |

After every change to `.claude/` run:

```bash
node knowledge/meta-agent/examples/ex01-team-validator/validate-team.check.mjs
```
