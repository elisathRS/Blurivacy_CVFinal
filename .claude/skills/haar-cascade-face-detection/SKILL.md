---
name: haar-cascade-face-detection
description: "Detect faces with OpenCV.js CascadeClassifier and haarcascade_frontalface_default.xml \u2014 loading the XML into the Emscripten FS, pre-processing, and detectMultiScale parameters. Use for any face-detection code, tuning, or \"classifier failed to load\" issues."
---

# Haar Cascade face detection (OpenCV.js 4.13.0)

Load the model:
1. Get the XML bytes from the Cache API (skill `cache-api-asset-caching`). Model path: `/models/opencv-4.13.0/haarcascade_frontalface_default.xml` (930,127 B).
2. Validate that the first **4096** bytes contain `<opencv_storage>` (it is at byte 2131, so a 300-byte scan misses it) and no `<html`. If they are HTML, a wrong path hit a fallback.
3. `try { cv.FS_unlink('/' + name) } catch {}`, then `cv.FS_createDataFile('/', name, bytes, true, false, false)`. `FS_createDataFile` throws if the file already exists.
4. `const clf = new cv.CascadeClassifier(); const ok = clf.load(name);`. `load` takes an **FS path, not a URL**, and returns a boolean. If `!ok || clf.empty()`, delete it and throw.
5. Create **one** classifier per worker and reuse it. Call `.delete()` only on shutdown.

Detect:
```js
cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);       // imread/matFromImageData give RGBA
// downscale gray so the longest side is ≤ 1024 px (cv.resize, cv.INTER_AREA), keep `scale`
cv.equalizeHist(small, small);                        // 8-bit single channel only
clf.detectMultiScale(small, faces, 1.1, 4, 0, new cv.Size(min, min), new cv.Size(0, 0));
```
Signature: `detectMultiScale(image CV_8U, objects RectVector, scaleFactor=1.1, minNeighbors=3, flags=0, minSize, maxSize)`.

Tuning: `scaleFactor` 1.05–1.2, `minNeighbors` 3–6, `minSize` about 24–40 px on the detection image.

- Rectangles "may be partially outside the original image": always map back by `1/scale` and clamp.
- `faces.get(i)` returns a plain `{x,y,width,height}`. Delete the `RectVector`.
- Limits: frontal faces only. Optionally also run `haarcascade_profileface.xml` on the image and on a `cv.flip` copy. The UI must let users add or remove boxes by hand.

Details: `docs/01-opencvjs-face-blur-pipeline.md` §2, §4 and §5.
