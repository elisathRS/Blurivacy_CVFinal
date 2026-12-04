# The Blurivacy documentation set

| Document | Reader | Must contain |
|---|---|---|
| `README.md` | Visitor, grader | GitHub's five items; the privacy promise in the first paragraph; how to run locally |
| `docs/help.md` | Person using the app | Each screen, in Wren's words; what is stored and how to delete it |
| `docs/troubleshooting.md` | Person with a problem, then a developer | Symptom → cause → numbered fix → "For developers" (examples/ex03) |
| `docs/decisions.md` | Team | One entry per decision: context, decision, consequences, date |
| `docs/reports/final-report.md` | Course | Problem, method (with citations), implementation, evaluation (script-generated numbers), limitations, privacy, references |
| `docs/01`–`05` | Agents | Research. Fix the known drift: docs 03/04 still describe an IndexedDB `assets` store; the decision moved the XML to the Cache API |

Rules for all of them: the linter passes, no developer words in user docs, and every claim about a browser or platform behaviour links to its source or to the example that proved it.
