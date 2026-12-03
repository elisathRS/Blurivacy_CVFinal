# Privacy and security reviewer — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-exif-stripped/` | `jpeg-markers.mjs`: a dependency-free JPEG segment reader; the app's re-encode path (bitmap → OffscreenCanvas → JPEG) | Fixture has APP1 Exif with GPS and camera make; the re-encoded file has none; orientation kept in the pixels |
| `ex02-egress-audit/` | Runtime audit (every request of a full pipeline run) + `egress-grep.mjs` static audit, with a planted bad file | 6 requests, all same-origin GETs without bodies; 0 static findings in app-side code; the planted leak is caught |
| `ex03-csp-for-opencvjs/` | opencv.js under five CSPs | `'self'` and `'wasm-unsafe-eval'` alone fail with `EvalError`; `'unsafe-eval'` works; `connect-src` needs `data:` for zero violations |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs privacy-security-reviewer
```

To audit the real app:

```bash
node knowledge/privacy-security-reviewer/examples/ex02-egress-audit/egress-grep.mjs public
```
