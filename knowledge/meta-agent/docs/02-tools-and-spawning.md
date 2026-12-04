# 02 — Tools and who can spawn whom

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

> "By default, a subagent can spawn subagents of its own, up to three layers below the main conversation."

> `disallowedTools`: "An entry with a specifier, such as `Bash(git push *)`, still removes the whole tool".

> "If no entry in the list resolves to a tool, the subagent usually fails to launch with an error naming
> the entries."

## Blurivacy rules that follow
- Only `orchestrator` lists `Agent`, and its allowlist names exactly the other 11 agents. That is the hub and spoke.
- An expert that must not edit files (`privacy-security-reviewer`) gets no `Edit`/`Write` in `tools`.
- Give every agent an explicit `tools` list. Omitting it inherits everything, `Agent` included.
