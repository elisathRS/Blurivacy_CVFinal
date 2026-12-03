# Pitfalls proven by running the examples

Found while running `../examples/` in headless Chromium against a single-file opencv.js build
(4.12.0; see `knowledge/_shared/RESULTS.md`). Each one breaks code written straight from the docs.

| # | Pitfall | What happened | Fix |
|---|---|---|---|
| 1 | **Thenable Module hang** | This build returns the Emscripten module object with its own `.then()` (not a real Promise). `resolve(cvModule)` or `await cvModule` calls that `.then` again and again, so the page froze and even DevTools evaluation stopped responding. | Resolve with a wrapper: `resolve({ cv: m })` and then `const { cv } = await loadOpenCv(...)`. Never `return cv` from an `async` function. |
| 2 | **`Mat.clone()` is shallow** in builds made with Emscripten ≥ 3.1.71 that lack OpenCV 4.13's `helpers.js` override | `a.clone()` had the same data pointer as `a`, so later writes changed both. The "before" copy silently became the "after" image. | Use `src.copyTo(dst)` (always deep) or `mat_clone()`. In 4.13.0 `helpers.js` maps `clone` → `mat_clone` (opencv/opencv#27572). |
| 3 | **Cascade XML header** | `<opencv_storage>` starts at byte **2131**, after a license comment, so a "first 200–300 bytes" check rejected the genuine file. | Scan the first 4 KB, and also reject `<html` / `<!doctype html`. |
| 4 | **Page-global `Module.onRuntimeInitialized` did not fire** with this build | The docs' status-label hook stayed silent. | Don't depend on it: detect readiness from `cv` itself (Promise, thenable `.then`, or `cv.Mat`), with a timeout. |
| 5 | **Std-dev isn't a blur metric** | Gray std only fell 62.6 → 41.7 under a strong blur, because face-versus-background shading dominates it. | Measure fine detail with the variance of `cv.Laplacian` (861.5 → 2.5). |
