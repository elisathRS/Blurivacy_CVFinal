# 04 — Blurivacy waves, delegation prompts and hand-off reports

Source: the project decision in `CLAUDE.md`, the skill `.claude/skills/task-planning-and-integration/SKILL.md`
and `docs/expert-roster.md`. The general mechanics behind them are in notes 01–03.

## Default waves
| Wave | In parallel | Needs |
|---|---|---|
| W1 | Wren (flows) ∥ opencvjs-expert + webassembly-expert (worker and pipeline) ∥ indexeddb-expert | the project decision |
| W2 | Sable (visual spec) ∥ frontend-engineer | Wren's flows; W1 modules |
| W3 | qa-test-engineer ∥ privacy-security-reviewer ∥ netlify-deployment-engineer | the integrated app |
| W4 | fixes routed to owners, then technical-writer | W3 findings |

The meta-agent reviews the team after each wave. `examples/ex01-wave-planner` computes these waves from
a task graph, so a changed graph gives the right waves automatically.

## Delegation prompt (every field required)
```text
Task: <one sentence>        Owner skill: <skill>
Inputs: <paths + pasted hand-off excerpts>
Allowed files: <paths>      Do not touch: <paths>
Acceptance: <checks>        Return: a hand-off report (format below)
```

## Hand-off report
```text
## Hand-off: <agent> → orchestrator
Status: done | blocked | partial
Changed files: <list>
Decisions made: <list, with reasons>
Needs from others: <agent: what>
Risks / open questions: <list>
How to verify: <commands or steps>
```

`examples/ex02-delegation-and-handoff` validates both formats and routes "Needs from others" items to
their owners.

## Done means
QA passes, the privacy review has no blockers, and the deploy checks pass on a deploy preview.
