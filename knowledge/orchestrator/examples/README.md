# Orchestrator — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-wave-planner/` | `plan.mjs`: a task graph becomes waves of parallel tasks; same-file writes in one wave, cycles, unknown owners and missing dependencies are refused | The Blurivacy graph in `blurivacy-tasks.json` gives exactly the four default waves |
| `ex02-delegation-and-handoff/` | A complete delegation prompt and hand-off report, and `handoff.mjs`, which checks both and routes "Needs from others" | The example passes; a vague prompt, a bad status, an unroutable need and a missing "How to verify" fail |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs orchestrator
```
