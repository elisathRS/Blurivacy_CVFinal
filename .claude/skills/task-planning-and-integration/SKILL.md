---
name: task-planning-and-integration
description: "How the Blurivacy orchestrator plans work, runs expert subagents in parallel, routes hand-offs between them, and integrates results against the project decision. Use when planning, delegating, sequencing, or merging the team's work."
---

# Task planning and integration

**Hub and spoke.** Only the orchestrator spawns experts. Experts never call each other: each one returns a **hand-off report** to the orchestrator, which forwards the relevant parts to the next expert.

Planning loop:
1. Split the goal into tasks. Each task has one **owner** (the agent that owns the skill), its inputs, the files it may touch, and its acceptance checks.
2. Build the dependency graph. **Launch every task whose inputs are ready in parallel**, as multiple Agent calls in the same turn.
3. Collect the hand-off reports. Check them against the acceptance checks and the project decision. Then launch the next wave with the reports' relevant parts pasted into the prompts: subagents don't see this conversation.
4. Resolve conflicts between experts by sending the conflict back to the skill owner, or by deciding and recording it in `docs/decisions.md`.
5. Integrate: run the QA suite, the SEC review and the OPS deploy checks before calling anything done.

Default waves:
- W1: WREN (flows) ∥ CV + WASM (worker and pipeline spike) ∥ IDB (db.js + model cache).
- W2: SABLE (visual spec, from WREN's flows) ∥ FE (app shell wiring W1 outputs).
- W3: QA ∥ SEC ∥ OPS (deploy preview).
- W4: fixes routed to owners, then DOC (help + report).
- META reviews after each wave.

Delegation prompt template:
```
Task: <one sentence>        Owner skill: <skill>
Inputs: <paths + pasted hand-off excerpts>
Allowed files: <paths>      Do not touch: <paths>
Acceptance: <checks>        Return: a hand-off report (format below)
```

Hand-off report every expert returns:
```
## Hand-off: <agent> → orchestrator
Status: done | blocked | partial
Changed files: <list>
Decisions made: <list, with reasons>
Needs from others: <agent: what>       ← the orchestrator routes these
Risks / open questions: <list>
How to verify: <commands or steps>
```
