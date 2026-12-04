# Decision records

Short records: context, decision, consequences. Recorded by the orchestrator unless noted.

## D1. Project decision is binding
- **Context:** docs 03 and 04 describe an IndexedDB `assets` store for the Haar XML.
- **Decision:** the project decision in `CLAUDE.md` wins: the XML lives in the Cache API (`blurivacy-models-opencv-4.13.0`); IndexedDB `blurivacy` v1 has only `photos`, `settings`, `history`.
- **Consequences:** `public/js/model-cache.js` owns the XML; Reset deletes both the database and every `blurivacy-*` cache.

## D2. Source of opencv.js 4.13.0
- **Context:** `docs.opencv.org` (the documented download) is blocked from the build sandbox; the npm fallback in `fetch-assets.mjs` is 4.12.0.
- **Decision:** vendor `doc/doxygen/html/opencv.js` from the official release asset `opencv-4.13.0-docs.zip` on GitHub (the OpenCV.js docs say opencv.js ships "from `opencv-{VERSION_NUMBER}-docs.zip` in each release"). SHA-256 recorded in `public/vendor/README.md` and `public/vendor-manifest.json`.
- **Consequences:** a real 4.13.0 build; all 33 knowledge examples re-run green against it (`knowledge/_shared/RESULTS.md`).

## D3. XML bytes reach the worker from the main thread
- **Decision:** the page loads the XML through the Cache API layer and transfers the `ArrayBuffer` to the worker (`loadModel`). OpenCV only ever runs in the worker.
- **Consequences:** two visible stages ("Loading OpenCV…", "Loading the face detector…") with separate errors and Try Again.

## D4. Detection parameters (opencvjs-expert)
- **Context:** sweep of `scaleFactor` {1.05, 1.1, 1.2} × `minNeighbors` {3…8} on both samples. At 1.1 every `minNeighbors` gave one false positive on sample 2 (a suit/helmet region); 1.2 removed it but lowers recall on real photos; 1.05 added false positives on sample 1.
- **Decision:** `scaleFactor 1.1, minNeighbors 5, minSize 24 px`, detection on a copy downscaled to ≤ 1024 px. For a privacy tool a missed face costs more than an extra blurred patch.
- **Consequences:** sample 1: 1/1 faces, 0 false positives; sample 2: 3/3 faces, 1 false positive (precision 0.75). Documented as a known limit.

## D5. Blur strength (opencvjs-expert, reviewed by privacy-security-reviewer)
- **Decision:** padded box (15 %), odd kernel = ½ of the box side, applied twice ("Strong", default); "Maximum" = ¾ of the side, 3 passes, 25 % padding.
- **Consequences:** fine detail (Laplacian variance) inside every face box drops by more than 90 % (asserted in the e2e suite).

## D6. Sample photos
- **Context:** Wikimedia Commons and NASA image hosts are blocked from the sandbox.
- **Decision:** sample 1 = the public-domain NASA astronaut portrait already in `knowledge/_shared/fixtures`; sample 2 = a generated 1280×720 composite of three copies of it (Pillow: crop (96,0,416,360), scales 1.30/1.00 mirrored/1.55, brightness 1.0/1.1/0.9, on a gradient), released CC0. Details in `public/samples/SOURCE.md`.
- **Consequences:** both samples are freely licensed; a real multi-person photo would be a better evaluation (open item).

## D7. Saving rule (Wren)
- **Decision:** a photo with ≥ 1 detected face is saved automatically; with 0 faces nothing is saved and the user may choose **Save Anyway**.
- **Consequences:** no image of a person is stored unblurred by default.

## D8. Headers (netlify-deployment-engineer, reviewed by privacy-security-reviewer)
- **Decision:** immutable for `/vendor/*` and `/models/*`, must-revalidate for `/`, `/index.html`, `/cv-worker.js`, `/js/*`, `/css/*`; `/*.wasm` → `application/wasm` (for a future split build; the single-file build ships no .wasm); CSP `default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'; connect-src 'self' data:; …`; no SPA fallback; no COOP/COEP.
- **Consequences:** `'unsafe-eval'` is an accepted risk (OpenCV.js Embind uses `new Function`, proven by the CSP example). `connect-src 'self'` makes the browser itself block any upload.

## D9. Tests run against a Netlify-like local server
- **Context:** no Netlify account or token in the sandbox, so no deploy preview.
- **Decision:** `tests/server.mjs` serves `public/` only, applies `netlify.toml` headers with Netlify's matching rules and returns 404 for missing files; Netlify's own parser (`@netlify/headers-parser`) confirms the file parses with 0 errors.
- **Consequences:** live-CDN checks (compression, default headers, disk cache on second load) stay open until the first real deploy.

## D10. Out of scope for v1
- Manual add/remove of face boxes (in the research docs, not in the request). Missed faces: the user can choose Maximum strength or discard the photo.
