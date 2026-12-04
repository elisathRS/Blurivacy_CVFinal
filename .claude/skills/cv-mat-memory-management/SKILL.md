---
name: cv-mat-memory-management
description: "Prevent OpenCV.js memory leaks \u2014 delete every cv.Mat, MatVector, RectVector, ROI, CascadeClassifier and CLAHE. Use whenever writing or reviewing code that allocates OpenCV objects, or when memory grows per photo."
---

# cv.Mat memory management

"You have to call delete method of cv.Mat to free memory allocated in Emscripten's heap." The JS garbage collector frees only the small handle object, never the pixels.

Must `.delete()`: `cv.Mat` (including the result of `roi()`, `clone()`, `MatVector.get(i)`), `cv.MatVector`, `cv.RectVector`, `cv.CascadeClassifier`, `cv.CLAHE`.
Plain values that need no delete: `cv.Size`, `cv.Point`, `cv.Rect`, `cv.Scalar`, `RectVector.get(i)`.

Pattern: wrap every allocation in `try/finally`, or use a scope helper.
```js
function withMats(fn) {
  const owned = []; const t = (o) => (owned.push(o), o);
  try { return fn(t); } finally { for (const o of owned.reverse()) { try { o.delete(); } catch {} } }
}
```
- Never return a tracked Mat from the scope. Return plain data such as rect arrays, or an `ImageData` copy.
- Reuse long-lived objects (the classifier, preview-loop Mats). Do not allocate them per frame or per photo.

Budget: a 12 MP RGBA Mat is 46.5 MiB, and one leak per photo hits the 1 GB cap after about 20 photos.
Leak test: process the same photo 30 times. The worker's memory (Task Manager) or `cv.HEAP8.buffer.byteLength`, if exported, must plateau.

**Copy with `copyTo`, not `clone()`.** Builds made with Emscripten ≥ 3.1.71 without OpenCV 4.13's
`helpers.js` fix give a **shallow** `clone()` (same data pointer, verified with the 4.12.0 build). Use
`const c = new cv.Mat(); src.copyTo(c);` (always deep), or `mat_clone()` where it exists.

Review checklist: every `new cv.*`, `roi(` and `clone(` has a matching `delete` on **all** paths, including exceptions.
