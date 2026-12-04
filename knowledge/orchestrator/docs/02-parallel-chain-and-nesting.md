# 02 — Parallel, chained and nested subagents

Source: Claude Code docs, *Create custom subagents*, https://code.claude.com/docs/en/sub-agents (fetched 2026-12).

## Parallel
> "For independent investigations, spawn multiple subagents to work simultaneously … Each subagent
> explores its area independently, then Claude synthesizes the findings."

> **Warning (docs):** "When subagents complete, their results return to your main conversation. Running
> many subagents that each return detailed results can consume significant context, and each subagent
> spends tokens of its own while it runs."

**Rule:** launch every task whose inputs are ready **in the same turn** as separate Agent calls. Ask
for short hand-off reports, not transcripts, to protect your context.

## Chain
> "For multi-step workflows, ask Claude to use subagents in sequence. Each subagent completes its task
> and returns results to Claude, which then passes relevant context to the next subagent."

That is the hub and spoke: an expert's "Needs from others" goes back to you, and you paste the relevant
part into the next expert's prompt.

## Nesting depth
> "By default, a subagent can spawn subagents of its own, up to three layers below the main
> conversation. At the depth limit, Claude Code withholds the `Agent` tool from every subagent except a
> fork, so a subagent at the limit does its delegated work itself and returns one summary."

> "There's no limit on the total number of subagents Claude can spawn over a session."

Main conversation → orchestrator (layer 1) → expert (layer 2) is well inside the limit. Experts have no
`Agent` tool, so they never nest further.

## Foreground and background
> "**Foreground subagents** block the main conversation until complete. Permission prompts are passed
> through to you as they come up."
> "**Background subagents** run concurrently while you continue working."
> "With nothing configured, a subagent other than `web-fetch` that Claude spawns from your main
> conversation starts in the background."

> "Background subagents run with a smaller built-in tool set than foreground subagents."

A background subagent's report "arrives inside a completion notification". Wait for every report of a
wave before you start the next wave that depends on it.
