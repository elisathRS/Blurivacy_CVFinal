# 01 — What a subagent is, and when to use one

Source: Claude Code docs, *Create custom subagents*, https://code.claude.com/docs/en/sub-agents (fetched 2026-12).

## A fresh, isolated context
> "Each subagent starts with a fresh, isolated context window. It doesn't see your conversation
> history, the skills you've already invoked, or the files Claude has already read. Claude composes a
> delegation message that summarizes the task, and the subagent works from there. The exception is a
> fork, which inherits the parent conversation instead of starting fresh."

**For Blurivacy:** every delegation prompt must carry everything the expert needs: the task, the paths,
the pasted excerpts of earlier hand-off reports, and the acceptance checks. Nothing is "already known".

## Subagents or the main conversation
The docs say to use the **main conversation** when:
> "The task needs frequent back-and-forth or iterative refinement" · "Multiple phases share significant
> context, such as planning, implementation, and testing" · "You're making a quick, targeted change" ·
> "Latency matters."

and **subagents** when:
> "The task produces verbose output you don't need in your main context" · "You want to enforce
> specific tool restrictions or permissions" · "The work is self-contained and can return a summary"

**For Blurivacy:** a one-line fix in a file you already have open is quicker done directly. A self-contained
expert task (for example "write the v2 migration and its test") goes to the owner.

## Isolate high-volume work
> "One of the most effective uses for subagents is isolating operations that produce large amounts of
> output. … the verbose output stays in the subagent's context while only the relevant summary returns
> to your main conversation."

So ask QA for "the failing tests with their error messages", not the full log.
