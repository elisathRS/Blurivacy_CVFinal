# Orchestrator — reference notes

| Note | Covers | Official source |
|---|---|---|
| [01-subagents-basics.md](01-subagents-basics.md) | What a subagent is, its fresh context, when to use one instead of the main conversation | Claude Code docs: Subagents |
| [02-parallel-chain-and-nesting.md](02-parallel-chain-and-nesting.md) | Parallel research, chaining, nesting depth, foreground and background | Claude Code docs: Subagents |
| [03-running-as-main-thread.md](03-running-as-main-thread.md) | `claude --agent orchestrator` and the `Agent(agent_type)` allowlist | Claude Code docs: Subagents |
| [04-blurivacy-waves-and-handoffs.md](04-blurivacy-waves-and-handoffs.md) | The team's waves, the delegation prompt and the hand-off report | Project decision + `task-planning-and-integration` skill |

Examples (`../examples/`) are runnable: `node <file>.check.mjs`.
