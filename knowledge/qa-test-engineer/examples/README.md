# QA test engineer — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-detection-eval/` | `metrics.mjs` (IoU, one-to-one matching, precision/recall/F1) and a labelled mini-set built from the public-domain portrait, run through the real `blurFaces` pipeline | Metric unit checks pass; recall 1.0 and precision 1.0 at IoU ≥ 0.5 on original, mirrored and side-by-side copies; 0 boxes on a blank image |
| `ex02-model-failure-recovery/` | `page.route` reproducing four model-load failures, user-facing locators, recovery via Try Again | 404, HTML 200, hang and offline each show the message and recover after the network is restored. Found a real bug: a timeout must **abort** the fetch, or the retry hangs too |
| `ex03-axe-accessibility-scan/` | `@axe-core/playwright` with WCAG A/AA tags on Wren's and Sable's pages, plus a broken fixture | 0 violations (after fixing a real label-in-name bug it found); the broken fixture yields 4 expected violations |

Run them (ex03 needs `node knowledge/_shared/tools/fetch-assets.mjs` once to install axe):

```bash
node knowledge/_shared/tools/run-all.mjs qa-test-engineer
```
