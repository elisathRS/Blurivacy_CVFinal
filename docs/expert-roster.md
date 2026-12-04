# Blurivacy — Expert Roster (agent team)

The team of expert agents that designs, builds, tests and deploys Blurivacy. Read it together with
[README.md](README.md) and the five topic docs.

## Project decision (the constraints every agent works within)

- **100 % in the browser, deployed on Netlify as a static site.** No servers, no backend, no API keys, no uploads.
- **OpenCV.js** does the computer vision: a **Haar Cascade Classifier** detects faces and **Gaussian Blur** blurs each detected face region.
- **WebAssembly** makes the processing fast, and it runs in a **Web Worker** so the page never freezes.
- **IndexedDB** stores the blurred photo library, the app settings and the processing history.
- The **Cache API** stores the Haar Cascade XML file for reuse.

> This decision replaces two details in the earlier research docs. The `assets` object store in
> [03-indexeddb-storage.md](03-indexeddb-storage.md) and the "IndexedDB `assets` store for the Haar
> XML" step in [04-netlify-deployment.md](04-netlify-deployment.md) §4 are now done with the **Cache
> API** (for example `caches.open('blurivacy-models-opencv-4.13.0')`). IndexedDB keeps `photos`,
> `settings` and `history`.

Because the app is a static, browser-only site, the team has **no** backend engineer, database
administrator, cloud/DevOps or Kubernetes engineer, ML-training engineer or API designer. The Haar
model is pretrained and nothing runs on a server.

---

## 1. The roster (12 agents)

Each agent has an ID, which the skills matrix in §2 uses.

### Required core

| ID | Agent | One-line job description |
|---|---|---|
| `ORC` | **Orchestrator** | Runs the team: breaks the project into tasks, assigns them to the right expert, sets the order, merges their work into one app, and enforces the project decision. |
| `META` | **Meta Agent** | Designs and improves the team itself: writes each agent's role prompt, tools and skill files, reviews how agents perform, and fixes gaps or overlaps between roles. |
| `CV` | **OpenCV.js Expert** | Owns the computer vision: loads OpenCV.js and the Haar Cascade, builds the detect → pad → Gaussian-blur pipeline, and tunes detection for accuracy and speed. |
| `WASM` | **WebAssembly Expert** | Owns the runtime: how the Wasm build loads and initialises, `cv.Mat` memory and leaks, and the Web Worker architecture that keeps the page responsive. |
| `IDB` | **IndexedDB Expert** | Owns browser storage: the IndexedDB schema for photos, settings and history, migrations and transactions, the Cache API store for the Haar XML, and quota and persistence handling. |

### Required design

| ID | Agent | One-line job description |
|---|---|---|
| `SABLE` | **Sable — UI Designer** (`ui-designer-apple-liquid-glass`) | Designs Blurivacy's look in Apple's Liquid Glass style: translucent layered surfaces, typography, colour, icons, motion, and light and dark themes. |
| `WREN` | **Wren — UX Designer** (`ux-designer-apple-hig`) | Designs how Blurivacy works for people, following Apple's Human Interface Guidelines: flows for upload, camera, review and library, feedback for loading and errors, and accessibility. |

### Supporting roles a browser-only app needs

| ID | Agent | One-line job description |
|---|---|---|
| `FE` | **Front-end Engineer** | Builds the app shell in plain HTML, CSS and JavaScript: the photo input and webcam capture, the library grid, settings, and the wiring between the UI, the worker and storage. |
| `QA` | **QA & Test Engineer** | Proves the app works: automated browser tests, a test photo set for detection quality, memory-leak and refresh-persistence checks, and the failure cases in doc 05. |
| `SEC` | **Privacy & Security Reviewer** | Checks that the app keeps its privacy promise: no image leaves the device, the blur is strong enough, metadata is stripped, no originals are stored, and the headers are safe. |
| `OPS` | **Netlify Deployment Engineer** | Ships the static site: repo layout, `netlify.toml` headers, MIME types, caching, deploy previews, and checks that the live site serves files correctly. |
| `DOC` | **Technical Writer** | Writes the user help, the troubleshooting guide and the computer vision final-project report, and keeps the docs folder accurate. |

---

## 2. Skills, and which agents share them

Each skill lists the agents that need it. The **first agent named owns the skill** and has the final
say. The others use it in their own work.

### A. Computer vision (OpenCV.js)

| Skill | What it covers | Shared by |
|---|---|---|
| `opencvjs-loading-and-readiness` | Load `opencv.js`, resolve the `cv` promise, know when it is ready, reject on error or timeout | **CV**, WASM, FE |
| `haar-cascade-face-detection` | `CascadeClassifier.load()` from the Emscripten file system, `detectMultiScale` parameters, grayscale and `equalizeHist` pre-processing | **CV**, QA |
| `gaussian-blur-on-face-regions` | Pad and clamp the face boxes, odd kernel sized to the face, `GaussianBlur` on each region, optional pixelate step | **CV**, SEC |
| `detection-quality-evaluation` | Test photo set, counting found and missed faces and false alarms, choosing parameters, documenting the limits (profiles, small faces) | **CV**, QA, DOC |
| `image-input-and-camera` | File input, `createImageBitmap`, EXIF orientation, `getUserMedia` capture, stopping the camera | **FE**, CV, SEC, WREN |

### B. WebAssembly runtime and concurrency

| Skill | What it covers | Shared by |
|---|---|---|
| `wasm-and-emscripten-runtime` | Single-file Wasm build, `Module.onAbort`, how the heap grows (128 MB start, 1 GB cap), converting thrown errors with `exceptionFromPtr` | **WASM**, CV, OPS |
| `cv-mat-memory-management` | `.delete()` in `finally` for every Mat, vector, ROI and classifier; leak detection; re-reading `mat.data` after allocations | **WASM**, CV, QA |
| `web-worker-architecture` | Classic worker with `importScripts`, message protocol, transferring `ImageBitmap`/Blob, `OffscreenCanvas`, one job at a time | **WASM**, CV, FE |
| `failure-recovery-and-resilience` | Watchdog with `terminate()` and respawn, visible status per subsystem, blocked-upgrade and quota handling, the "Reset app" function | **WASM**, IDB, FE, QA, WREN |
| `performance-profiling` | Downscaling before detection, timing each step, DevTools Performance and Memory panels, Task Manager | **WASM**, CV, QA |

### C. Browser storage

| Skill | What it covers | Shared by |
|---|---|---|
| `indexeddb-schema-and-migrations` | `photos`, `settings` and `history` stores, integer versions, fall-through `oldVersion` migrations, `onblocked`, `onversionchange`, `VersionError` | **IDB**, FE |
| `indexeddb-transactions-and-blobs` | Storing Blobs and thumbnails, atomic photo + history writes, waiting for `complete`, no other `await` inside a transaction, cursor paging | **IDB**, FE |
| `cache-api-asset-caching` | Haar XML in a versioned Cache API cache, cache-first lookup with network fallback, checking the file is real XML, deleting old caches after an upgrade | **IDB**, CV, OPS |
| `storage-quota-and-persistence` | `navigator.storage.estimate()` and `persist()`, `QuotaExceededError`, eviction rules (including Safari's 7-day rule and private windows) | **IDB**, WREN, QA, DOC |

### D. Design and front end

| Skill | What it covers | Shared by |
|---|---|---|
| `liquid-glass-visual-design` | Translucent materials, blur and vibrancy, depth, typography, colour, icons, motion, light and dark themes | **SABLE**, FE |
| `apple-hig-interaction-design` | Navigation, flows (upload → detect → review → save → library), feedback, empty, loading and error states, wording | **WREN**, SABLE, FE |
| `accessibility` | WCAG contrast (including on glass surfaces), keyboard and screen-reader support, Reduce Transparency and Reduce Motion | **WREN**, SABLE, FE, QA |
| `vanilla-web-frontend` | Semantic HTML, CSS, ES modules, no framework and no build step, responsive layout, object-URL cleanup | **FE**, SABLE |

### E. Privacy, delivery and quality

| Skill | What it covers | Shared by |
|---|---|---|
| `browser-privacy-and-security` | Nothing uploaded, no originals stored, metadata stripped by re-encoding, camera permission, CSP needs (`'wasm-unsafe-eval' 'unsafe-eval'`), no third-party scripts | **SEC**, OPS, WASM, WREN |
| `netlify-static-deployment` | `publish = "public"`, no build command, deploy previews (each is a separate origin), no single-page-app redirect fallback | **OPS**, ORC |
| `http-caching-and-headers` | Year-long immutable caching on versioned vendor and model paths, `must-revalidate` on the app shell, MIME types, checking live headers with `curl` | **OPS**, WASM, IDB |
| `automated-browser-testing` | Playwright end-to-end tests (upload, blur, refresh-persistence, quota simulation, worker timeout), test fixtures | **QA**, FE |
| `chrome-devtools-debugging` | Application panel (IndexedDB, Cache storage, Storage, Clear site data), debugging the worker, the Network panel | **QA**, WASM, IDB, DOC |

### F. Team leadership and documentation

| Skill | What it covers | Shared by |
|---|---|---|
| `task-planning-and-integration` | Order of work, task dependencies, reviewing and merging results, judging whether a change fits the project decision | **ORC**, META |
| `agent-design` | Role prompts, tool permissions, skill files, how agents hand work to each other, reviewing agent output | **META**, ORC |
| `git-and-github-workflow` | Branches, commits and pull requests to `main`, which triggers the Netlify deploy | **ORC**, OPS, FE |
| `technical-writing` | User help, troubleshooting guide, the final-project report, and keeping the docs folder accurate | **DOC**, ORC, META |

---

## 3. Skills matrix

● = owns the skill, ○ = shares it.

| Skill | ORC | META | CV | WASM | IDB | SABLE | WREN | FE | QA | SEC | OPS | DOC |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| opencvjs-loading-and-readiness | | | ● | ○ | | | | ○ | | | | |
| haar-cascade-face-detection | | | ● | | | | | | ○ | | | |
| gaussian-blur-on-face-regions | | | ● | | | | | | | ○ | | |
| detection-quality-evaluation | | | ● | | | | | | ○ | | | ○ |
| image-input-and-camera | | | ○ | | | | ○ | ● | | ○ | | |
| wasm-and-emscripten-runtime | | | ○ | ● | | | | | | | ○ | |
| cv-mat-memory-management | | | ○ | ● | | | | | ○ | | | |
| web-worker-architecture | | | ○ | ● | | | | ○ | | | | |
| failure-recovery-and-resilience | | | | ● | ○ | | ○ | ○ | ○ | | | |
| performance-profiling | | | ○ | ● | | | | | ○ | | | |
| indexeddb-schema-and-migrations | | | | | ● | | | ○ | | | | |
| indexeddb-transactions-and-blobs | | | | | ● | | | ○ | | | | |
| cache-api-asset-caching | | | ○ | | ● | | | | | | ○ | |
| storage-quota-and-persistence | | | | | ● | | ○ | | ○ | | | ○ |
| liquid-glass-visual-design | | | | | | ● | | ○ | | | | |
| apple-hig-interaction-design | | | | | | ○ | ● | ○ | | | | |
| accessibility | | | | | | ○ | ● | ○ | ○ | | | |
| vanilla-web-frontend | | | | | | ○ | | ● | | | | |
| browser-privacy-and-security | | | | ○ | | | ○ | | | ● | ○ | |
| netlify-static-deployment | ○ | | | | | | | | | | ● | |
| http-caching-and-headers | | | | ○ | ○ | | | | | | ● | |
| automated-browser-testing | | | | | | | | ○ | ● | | | |
| chrome-devtools-debugging | | | | ○ | ○ | | | | ● | | | ○ |
| task-planning-and-integration | ● | ○ | | | | | | | | | | |
| agent-design | ○ | ● | | | | | | | | | | |
| git-and-github-workflow | ● | | | | | | | ○ | | | ○ | |
| technical-writing | ○ | ○ | | | | | | | | | | ● |

---

## 4. Who reports to whom, and the order of work

```text
                          META  (designs and tunes every agent below)
                            │
                           ORC  (plans, assigns, integrates, enforces the project decision)
        ┌───────────┬───────┼─────────┬──────────┬──────────┐
     Design       Core CV  Runtime   Storage    Build      Quality and ship
   SABLE, WREN      CV      WASM       IDB        FE       QA, SEC, OPS, DOC
```

1. **Design.** WREN maps the flows and states, then SABLE designs the screens. CV, WASM and IDB
   confirm what is technically possible.
2. **Foundations, in parallel.** WASM builds the worker and the loader, CV builds the pipeline
   inside that worker, and IDB builds the database and the Cache API layer.
3. **Integration.** FE connects the UI, the worker and storage. ORC reviews each piece against the
   project decision.
4. **Hardening.** QA runs the tests and the failure cases from doc 05, and SEC runs the privacy and
   security review.
5. **Ship.** OPS deploys to Netlify and checks the live headers. DOC writes the user help and the
   final report.
6. **Ongoing.** META reviews how the agents performed and refines their prompts and skills for the
   next round.
