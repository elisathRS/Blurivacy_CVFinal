# Wren (UX designer, Apple HIG) — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-review-flow-states/` | The whole main flow as a state machine (`flow.json`): what the person sees, status text, every exit | All states reachable; no dead ends; every async state has a timeout and an error exit; every error offers recovery; status text is specific; single delete needs no alert |
| `ex02-undoable-delete/` | Deleting one photo: immediate, Undo toast, live-region announcement, focus management, Ctrl+Z, deferred commit | Playwright, keyboard only: no dialog appears; nothing hits storage until the undo window closes; undo restores at the same position with focus and an announcement |
| `ex03-copy-deck/` | `copy.json`: every user-facing string with its kind, plus a linter for the HIG writing rules and the project glossary | Buttons are verbs in title case; alert buttons ≤ 2 words; no vague "Loading"; errors say what to do next; no developer words; the linter rejects a known-bad string |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs ux-designer-apple-hig
```

What good looks like: a UX spec that can be checked by a machine, so the front end and QA build and test exactly what Wren designed.
