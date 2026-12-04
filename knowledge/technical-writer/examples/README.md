# Technical writer — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-docs-lint/` | `docs-lint.mjs`: heading levels, link text, relative links and anchors, code-block languages, one command per bash block | Catches all 7 planted problems; `knowledge/` and `docs/` lint clean (it found and fixed 6 unlabeled code blocks) |
| `ex02-readme-skeleton/` | A README for Blurivacy built on GitHub's five README items | Has all five sections, the privacy promise in the intro, sentence-case headings, no minimising words |
| `ex03-troubleshooting-and-report/` | A troubleshooting entry and a final-report method section with numbered references | Citations and references match one-to-one, each with a link; provisional numbers flagged; the entry warns before a destructive fix |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs technical-writer
```

Lint any docs folder:

```bash
node knowledge/technical-writer/examples/ex01-docs-lint/docs-lint.mjs docs
```
