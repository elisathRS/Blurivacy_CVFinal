# Blurivacy — Research Docs (Face Blur for Privacy, 100 % in the browser)

Context pack for the team of implementation agents that will build the app. Read this file first,
then the topic file for your area.

## The use case

A static web app (deployed on **Netlify**) where the user **uploads a photo or takes one with the
webcam**. The app **detects human faces with a Haar Cascade Classifier** (OpenCV.js =
OpenCV 4.13.0 compiled to **WebAssembly**) and **applies Gaussian blur to each face region**. Every
blurred photo is **saved in IndexedDB**, so the library survives page refreshes. No server and no
uploads: images never leave the device.

```text
 ┌─────────────── Browser (main thread: UI only) ───────────────┐      ┌──── Web Worker (classic) ────┐
 │ <input type=file> / getUserMedia ─▶ createImageBitmap ───────┼─────▶│ importScripts(opencv.js)     │
 │                                                               │ xfer │ cv = await cv                │
 │ Library grid ◀── IndexedDB "blurivacy"                        │      │ XML ─▶ cv.FS ─▶ Cascade.load │
 │   photos (Blob) · settings · history · assets (Haar XML)      │◀─────┤ matFromImageData → cvtColor  │
 │                                                               │ Blob │ → equalizeHist → detectMulti │
 │ Status · watchdog · storage meter · reset                     │      │ → GaussianBlur(ROI) → Blob   │
 └───────────────────────────────────────────────────────────────┘      └──────────────────────────────┘
          static files from Netlify CDN: index.html · cv-worker.js · vendor/opencv/4.13.0/opencv.js · models/…xml
```

## Topic files

| # | File | Answers |
|---|---|---|
| 1 | [01-opencvjs-face-blur-pipeline.md](01-opencvjs-face-blur-pipeline.md) | Which OpenCV.js functions (`imread`, `cvtColor`, `equalizeHist`, `CascadeClassifier`, `detectMultiScale`, `GaussianBlur`, `imshow`) and their exact signatures; how to load `opencv.js` and the Haar XML and know both are ready; the full blur pipeline with parameters; webcam capture |
| 2 | [02-webassembly-memory-and-web-workers.md](02-webassembly-memory-and-web-workers.md) | Why Wasm makes OpenCV.js fast; why every `cv.Mat` must be `.delete()`d (with memory numbers); running OpenCV in a Web Worker with transferables, OffscreenCanvas and a watchdog |
| 3 | [03-indexeddb-storage.md](03-indexeddb-storage.md) | Schema for photos (Blobs), settings, history and the cached Haar XML; versioning and migrations; transactions; quotas, `QuotaExceededError`, eviction, `persist()` |
| 4 | [04-netlify-deployment.md](04-netlify-deployment.md) | Serving opencv.js (≈10.4 MiB), Wasm and the XML (≈908 KiB) on Netlify: layout, `netlify.toml`/`_headers`, MIME types, caching headers, compression, CSP/COOP/COEP, verification with `curl` |
| 5 | [05-troubleshooting-hangs-and-devtools.md](05-troubleshooting-hangs-and-devtools.md) | Why it can hang (stuck worker, blocked DB upgrade, memory, failed classifier loading, quota, stale cache) and step-by-step fixes in Chrome DevTools (Application → IndexedDB, Storage, Clear site data, workers) |
| — | [expert-roster.md](expert-roster.md) | The 12 expert agents that design, build, test and deploy the app, and which skills each one owns or shares |

## Key decisions (one-line summary for every agent)

1. **OpenCV.js 4.13.0**, official prebuilt single-file `opencv.js` (Wasm embedded), vendored at `/vendor/opencv/4.13.0/opencv.js`. Haar model `haarcascade_frontalface_default.xml` from tag 4.13.0 at `/models/opencv-4.13.0/`.
2. **All OpenCV work in one classic dedicated Web Worker.** Main thread = UI + IndexedDB. Transfer `ImageBitmap`s and Blobs, don't copy them.
3. "Ready" = `cv` promise resolved (**and** `cv.getBuildInformation` exists) **and** `CascadeClassifier.load()` returned true. Every loader rejects on error or timeout.
4. Pipeline: RGBA → gray → equalizeHist → detectMultiScale on an image downscaled to ≤1024 px → scale, pad and clamp rects → odd Gaussian kernel ∝ face size on each ROI → JPEG Blob. Manual add/remove of boxes for missed faces.
5. **Every `cv.Mat` / `RectVector` / ROI / classifier is deleted in `finally`.** The heap starts at 128 MB with a hard cap of 1 GB.
6. IndexedDB `blurivacy` v1: `photos` (blurred Blob + thumb + faces + params; **no originals**), `settings`, `history`, `assets` (Haar XML bytes, version-keyed). Integer versions, `onversionchange → close()`, handle `onblocked`/`VersionError`/`QuotaExceededError`.
7. Netlify: `publish = "public"`, no build command, immutable caching on versioned vendor/model paths, `must-revalidate` on the app shell, **no SPA fallback redirect**, no COOP/COEP, CSP only with `'wasm-unsafe-eval' 'unsafe-eval'`.
8. Resilience: worker watchdog + respawn, visible status per subsystem, storage meter, in-app "Reset app".

## Sources and provenance

The research sandbox's network policy **blocked** `docs.opencv.org`, `developer.mozilla.org`,
`webassembly.org`, `developer.chrome.com` and `docs.netlify.com`. Most of these docs are published
from public GitHub repositories, so they were read **from their source files** instead:

| Requested doc | Read from |
|---|---|
| OpenCV.js 4.13.0 tutorials (root, *Using OpenCV.js*, image display, colorspaces, histogram equalization, filtering, basic ops, face detection, face detection in video, setup/build, intro) | `github.com/opencv/opencv` @ tag **4.13.0**: `doc/js_tutorials/**`, `doc/js_tutorials/js_assets/utils.js` and demo HTML, `modules/js/CMakeLists.txt`, `modules/js/src/make_umd.py`, `platforms/js/build_js.py`, `platforms/js/opencv_js.config.py`, `data/haarcascades/` |
| MDN WebAssembly (landing, Concepts, Loading and running, `Memory`, `instantiateStreaming`) and MDN Web Workers (Using Web Workers, Transferable objects, OffscreenCanvas) | `github.com/mdn/content` (current `main`) |
| MDN IndexedDB API, *Using IndexedDB*, `IDBDatabase.transaction`, `IDBTransaction.commit`, Storage quotas and eviction criteria, `StorageManager` | `github.com/mdn/content` |
| webassembly.org | `github.com/WebAssembly/website` (cloned; the MDN pages above cover the same goals and concepts in more depth) |
| Chrome DevTools *View and change IndexedDB data*, Cache storage, Application panel | `github.com/GoogleChrome/developer.chrome.com` (`site/en/docs/devtools/storage/indexeddb`, `.../storage/cache`, `.../progressive-web-apps`). This archived source dates from Dec 2023, and current Chrome renames "Clear storage" to **"Storage"**. |
| Netlify headers / `netlify.toml` | `github.com/netlify/build` → `packages/headers-parser` (the code that parses `_headers` and `[[headers]]`). Netlify's prose docs were **not** reachable; claims about Netlify defaults are marked **⚠ verify** in doc 04, with `curl` commands to check them. |

Measured artifacts: `opencv.js` 4.12.0 single-file build (via the `@techstark/opencv-js` npm
package, same build format) = 10,872,779 bytes (3.4 MiB gzipped). It contains a base64-embedded Wasm
binary, Embind `new Function` calls, `FS_createDataFile`, `FS_unlink` and `Module.onAbort`.
`haarcascade_frontalface_default.xml` @4.13.0 = 930,127 bytes.

To re-check against the live sites when network access allows, use the canonical URLs:
- https://docs.opencv.org/4.13.0/d5/d10/tutorial_js_root.html
- https://webassembly.org/ · https://developer.mozilla.org/en-US/docs/WebAssembly
- https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API · https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
- https://developer.chrome.com/docs/devtools/storage/indexeddb
- https://docs.netlify.com/routing/headers/
