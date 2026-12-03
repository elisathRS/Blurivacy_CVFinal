---
name: automated-browser-testing
description: "Automated end-to-end tests for Blurivacy with Playwright \u2014 upload/blur/save, refresh persistence, webcam via fake media, worker timeout recovery, quota errors, memory plateau, accessibility. Use when writing or running tests or deciding if a change is done."
---

# Automated browser testing (Playwright)

Setup:
- `tests/` with `@playwright/test` as a dev-only dependency. Nothing ships to `public/`.
- Serve `public/` with a static server in `webServer` config.
- Run with `--trace off`, and use `--trace on` only to debug a failure.
- Use the Chromium project. Add Firefox and WebKit for the smoke suite.

Core specs:
1. **Ready**: the page shows OpenCV, Face model and Library as ready within 90 s on a cold cache.
2. **Blur**: upload `fixtures/faces/group.jpg`. The face count is ≥ the expected count, and the pixels inside each face box differ strongly from the original (variance drop).
3. **Persistence**: save, `page.reload()`, and the photo is still in the Library. Delete it, reload, and it's gone.
4. **Webcam**: launch with `--use-fake-ui-for-media-stream --use-fake-device-for-media-stream`, then capture and blur.
5. **Recovery**: route `opencv.js` to a 404 → an error state with Retry. Delay the worker → timeout, respawn, and the next job succeeds.
6. **Model cache**: on the second run the XML comes from the Cache API (no network request). A corrupt cached entry is replaced.
7. **Quota**: simulate a quota error (stub `IDBObjectStore.add` to abort with `QuotaExceededError`) and check that the "Storage full" message appears.
8. **Memory**: blur the same 12 MP image 30×. The worker heap and process memory plateau.
9. **Accessibility**: `@axe-core/playwright` reports no serious or critical issues. A keyboard-only run of the core flow passes.
10. **Privacy**: assert that no request leaves the origin and that no request body contains image data.

Fixtures must be our own or CC0 images (see `detection-quality-evaluation`).

Definition of done: all specs pass locally and against the Netlify deploy preview URL.
