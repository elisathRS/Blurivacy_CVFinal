# Test report

Owner: qa-test-engineer. Run: 2026-12-04, Node 22.23.5, Playwright headless Chromium, app served from
`public/` by `tests/server.mjs` with the `netlify.toml` headers (incl. CSP) applied.

```bash
node --test --test-concurrency=1 --test-reporter=spec tests/*.test.mjs
```

## Result: 12 / 12 pass

```text
✔ deploy config: headers, MIME types, caching and 404 (served like Netlify)
✔ startup shows both loading stages, then Ready; pages link to How it works and Resources
# detection: sample 1 boxes=1 (truth 1); sample 2 boxes=4 (truth 3)
✔ upload → detect → blur → save; sample 2 via button; library survives a refresh; no request leaves the origin
✔ photo without faces: nothing saved, Save Anyway works, EXIF orientation applied and metadata stripped
✔ memory: 12 photos keep the Wasm heap flat
✔ recovery: face detector 404 / HTML / offline → error with Try Again → recovers
✔ recovery: opencv.js fails to load → "OpenCV couldn't load" → Try Again → ready
✔ watchdog: a worker that never answers is terminated, respawned, and the next photo works
✔ Reset app data: confirm dialog (Cancel focused), blocked by another tab, then completes; other tab is told
✔ camera: Take Photo → Capture uses the (fake) webcam and stops it afterwards
✔ camera denied → clear message, upload still works
✔ accessibility: axe WCAG 2.2 A/AA finds no violations (light and dark, all pages)
ℹ tests 12 · pass 12 · fail 0 · duration ≈ 29 s
```

## Detection on the sample photos

| Photo | True faces | Boxes | Found | False positives | Recall | Precision |
|---|---|---|---|---|---|---|
| Sample 1 (512×512) | 1 | 1 | 1 | 0 | 1.00 | 1.00 |
| Sample 2 (1280×720) | 3 | 4 | 3 | 1 | 1.00 | 0.75 |

Two images are far too few to claim accuracy; sample 2 is derived from sample 1. Treat these as smoke
tests, not an evaluation. Parameters and the sweep: `docs/decisions.md` D4.

## Performance (W1 spike, same machine)

| Step | Time |
|---|---|
| OpenCV ready + detector loaded (warm HTTP cache) | ≈ 0.5 s |
| Sample 1 detect + blur | 118 ms |
| Sample 2 detect + blur | 316 ms |
| Max main-thread timer lag while processing sample 2 | < 250 ms (asserted) |
| Wasm heap after 12 photos | 134,217,728 B, unchanged |

## Also run
- All 33 knowledge examples against the vendored official 4.13.0 build: 33/33 pass (`knowledge/_shared/RESULTS.md`).
- `vendor-manifest.mjs verify public`: all vendored files match.
- Egress audit: no egress found.
- `@netlify/headers-parser` on `netlify.toml`: 9 rules, 0 errors.

## Not covered
- Firefox and Safari (only Chromium is installed here).
- A real Netlify deploy preview (no account/token in the sandbox): CDN compression, default headers and the second-load disk cache are unverified.
- A database upgrade v1 → v2 with an old tab (no v2 schema yet); the blocked path is covered through Reset.
