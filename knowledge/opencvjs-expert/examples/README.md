# OpenCV.js expert — worked examples

Each example is a small browser page plus a `*.check.mjs` script. The script serves the repo, opens the page
in headless Chromium, and asserts the result. All three pass (see `knowledge/_shared/RESULTS.md`).

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-load-and-ready/` | Loading opencv.js with a timeout, detecting readiness for every build shape, loading the Haar XML into the Emscripten FS (twice, safely) | `cv.Mat` works; `getBuildInformation()` reports the version; the cascade (930,127 B) loads; no hang |
| `ex02-face-blur-pipeline/` | `blur-faces.js`: RGBA → gray → equalizeHist → detectMultiScale on a downscaled copy → pad and clamp → odd Gaussian kernel per ROI | 1 face found on the public-domain astronaut portrait; Laplacian variance 861.5 → 2.5 in the face; pixels outside unchanged |
| `ex03-memory-safe-batch/` | `try/finally` + `delete()` versus a forgotten Mat, at 2048×2048 | Heap flat at 128 MB over 12 photos; the leaky version grows to 512 MB |

Run them:

```bash
node knowledge/_shared/tools/fetch-assets.mjs
```

```bash
node knowledge/_shared/tools/run-all.mjs opencvjs-expert
```

`blur-faces.js` is written to be reused as-is in `public/cv-worker.js` (it uses no DOM APIs).
