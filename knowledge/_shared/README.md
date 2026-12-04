# Shared fixtures and tools

| Path | What it is |
|---|---|
| `fixtures/astronaut.png` | Test photo with one face (source in `fixtures/SOURCE.md`) |
| `fixtures/exif-rotated.jpg` | 64×32 JPEG with EXIF Orientation 6, a camera make and GPS tags, made by `tools/make-exif-fixture.py` |
| `tools/fetch-assets.mjs` | Downloads opencv.js and the Haar XML, and installs test-only npm packages, into `.cache/` |
| `tools/assets.mjs` | `resolveAssets()`: prefers the vendored files in `public/`, then `.cache/` |
| `tools/static-server.mjs` | `startServer({ root, mimeOverrides, headers })`: a static server whose MIME types and headers a check can control |
| `tools/browser.mjs` | `runPage(path, opts)`: serves the repo, opens a page in Chromium and waits for `window.__result`; `assert()` |
| `tools/cv-loader.js` | The verified OpenCV.js loader (`loadOpenCv`, `loadClassifier`) the browser examples share |
| `tools/run-all.mjs` | Runs every `*.check.mjs` under `knowledge/` and writes `RESULTS.md` |
| `.cache/` | Git-ignored downloads and screenshots |
