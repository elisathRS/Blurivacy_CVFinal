---
name: opencvjs-loading-and-readiness
description: "Load OpenCV.js 4.13.0 in the page or a Web Worker and know exactly when it is ready. Use when writing or debugging the opencv.js loader, the \"Loading OpenCV\u2026\" state, or the cv promise."
---

# Loading OpenCV.js and detecting readiness

Facts (OpenCV 4.13.0 build files):
- Prebuilt `opencv.js` is single-file (`SINGLE_FILE=1`): the Wasm is embedded as base64. Size ≈10.4 MiB, ≈3.4 MiB gzipped.
- Built with `MODULARIZE=1`, `EXPORT_NAME='cv'`, so after the script runs, the global `cv` is a **Promise**, not the API.
- The UMD wrapper sets `self.cv` for `window` and for classic workers (`typeof importScripts === 'function'`).
- Vendored path: `/vendor/opencv/4.13.0/opencv.js`. Pin the version. Never hot-link `4.x`.

Ready means `cv` is resolved **and** `typeof cv.getBuildInformation === 'function'`.

```js
// classic worker
self.Module = { onAbort: (w) => self.postMessage({ type: 'fatal', error: 'OpenCV aborted: ' + w }) };
importScripts('/vendor/opencv/4.13.0/opencv.js');           // throws NETWORK_ERROR on 404
// Resolve with a WRAPPER { cv }: the loaded module is a thenable, so resolve(module) or
// `await module` calls its .then again and again and the worker hangs (verified).
const { cv } = await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('OpenCV.js not ready after 60 s')), 60000);
  const done = (m) => { clearTimeout(t); resolve({ cv: m }); };
  const c = self.cv;
  if (c instanceof Promise || typeof c.then === 'function') c.then(done, reject);
  else if (c.Mat) done(c);
  else c.onRuntimeInitialized = () => done(c);               // legacy builds
});
self.cv = cv;
```

Never `return cv` from an `async` function and never `resolve(cv)`: both adopt the thenable. Verified loader:
`knowledge/_shared/tools/cv-loader.js`, pitfalls in `knowledge/opencvjs-expert/docs/09-verified-pitfalls.md`.

Rules:
- Every loader **rejects** on script error and on a timeout (60–90 s). It never hangs forever.
- Set `Module` (with `onAbort`) **before** loading the script.
- Log `cv.getBuildInformation()` once for diagnostics.
- In the UI, the Blur button stays disabled until OpenCV **and** the classifier are ready (see `haar-cascade-face-detection`).

Details: `docs/01-opencvjs-face-blur-pipeline.md` §1 and §3, and `docs/02-webassembly-memory-and-web-workers.md` §3.
