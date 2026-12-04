# 01 — The subagent file format

Source: Claude Code docs, *Create custom subagents*, https://code.claude.com/docs/en/sub-agents (fetched 2026-12).

A subagent is a Markdown file with YAML frontmatter, and its body is the system prompt. Project agents
live in `.claude/agents/`.

> "Multi-word field names use camelCase, such as `maxTurns` and `disallowedTools`, and must match the
> table exactly: Claude Code ignores a field it doesn't recognize without reporting an error."

## Fields (from the docs' table)
| Field | Required | Notes from the docs |
|---|---|---|
| `name` | Yes | "Unique identifier of at most 256 characters … The filename doesn't have to match. Names can't contain `:`" |
| `description` | Yes | "When Claude should delegate to this subagent" |
| `tools` | No | Comma-separated string or YAML list. "Inherits every tool available to subagents if omitted." |
| `disallowedTools` | No | "Tools to deny, removed from inherited or specified list." |
| `model` | No | `sonnet`, `opus`, `haiku`, `fable`, a full model ID, or `inherit` |
| `permissionMode` | No | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan` (`manual` = `default`) |
| `maxTurns` | No | Maximum agentic turns before the subagent stops |
| `autoCompactWindow` | No | A token count of `100000` or more |
| `skills` | No | "The full skill content is injected, not only the description." |
| `mcpServers` | No | Extra MCP servers |
| `hooks` | No | Lifecycle hooks scoped to this subagent |
| `memory` | No | `user`, `project` or `local` |
| `background` | No | `true` keeps it in the background even when Claude asks to wait |
| `omitClaudeMd` | No | Start without the CLAUDE.md files |
| `effort` | No | `low`, `medium`, `high`, `xhigh`, `max` |
| `isolation` | No | `worktree` |
| `color` | No | "`red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, or `cyan`" |
| `initialPrompt` | No | First user turn when run with `--agent` |
| `experimental` | No | Map; its `cacheTtl` key takes `5m` or `1h` |

## Files Claude Code skips
> - "**No `name`**: Claude Code treats the file as documentation kept beside your agents."
> - "**An opening `---` that isn't the file's first line**: Claude Code reads the file as having no frontmatter and treats it as documentation."
> - "**A `name` that starts with `-`, contains `:`, or is longer than 256 characters**: Claude Code skips the file and writes an error to the debug log."
> - "**A `name` but no `description`**: Claude Code skips the file and writes the reason to the debug log."
> - "**YAML that doesn't parse**: Claude Code reads no fields from the file, skips it, and writes the parse error to the debug log."

A skipped file fails silently in the session, so `examples/ex01-team-validator` checks all five.
