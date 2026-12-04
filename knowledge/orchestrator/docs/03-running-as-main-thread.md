# 03 — Running as the main thread

Source: Claude Code docs, *Create custom subagents*, https://code.claude.com/docs/en/sub-agents (fetched 2026-12).

> "When an agent runs as the main thread with `claude --agent`, it can spawn subagents using the
> Agent tool. To restrict which subagent types it can spawn, use `Agent(agent_type)` syntax in the
> `tools` field."

> "If you omit `Agent` from the `tools` list entirely, the agent can't spawn any subagents with the
> Agent tool."

> "The `Agent(agent_type)` allowlist syntax applies only to an agent running as the main thread with
> `claude --agent`. In a subagent definition, listing `Agent` in `tools` lets that subagent spawn
> subagents of its own while the depth limit allows it, but any type list inside the parentheses is
> ignored."

## What this means for Blurivacy
| How the orchestrator runs | Can spawn experts? | Allowlist enforced? |
|---|---|---|
| `claude --agent orchestrator` (main thread) | yes | yes: only the 11 listed types |
| As a subagent ("Use the orchestrator subagent to …") | yes, within the depth limit | no: the list in parentheses is ignored, so keep to the roster yourself |

```bash
claude --agent orchestrator
```
