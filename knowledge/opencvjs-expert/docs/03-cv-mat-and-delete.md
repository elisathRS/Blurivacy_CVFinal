# cv.Mat and delete()

- **Official page:** Basic Operations on Images — https://docs.opencv.org/4.13.0/de/d06/tutorial_js_basic_ops.html
- **Also:** Using OpenCV.js (memory note) — https://docs.opencv.org/4.13.0/d0/d84/tutorial_js_usage.html
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_core/js_basic_ops/js_basic_ops.markdown, https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_setup/js_usage/js_usage.markdown, https://github.com/opencv/opencv/blob/4.13.0/modules/js/src/helpers.js

## What the docs say

- "**You have to call delete method of cv.Mat to free memory allocated in Emscripten's heap.** Please refer to Memory management of Emscripten for details." (Using OpenCV.js)
- Constructors: `new cv.Mat()`, `new cv.Mat(size, type)`, `new cv.Mat(rows, cols, type)`, `new cv.Mat(rows, cols, type, new cv.Scalar())`. Static: `cv.Mat.zeros/ones/eye(rows, cols, type)`. Factories: `cv.matFromArray(rows, cols, type, array)`, `cv.matFromImageData(imgData)`. "Don't forget to delete cv.Mat when you don't want to use it any more."
- Properties: `src.cols`, `src.rows`, `src.size()`, `src.depth()`, `src.channels()`, `src.type()`. "src.type() is very important while debugging because a large number of errors in OpenCV.js code are caused by invalid data type."
- Copy: `let dst = src.clone();` or `src.copyTo(dst, mask);`. Convert: `src.convertTo(dst, rtype, alpha, beta)`.
- MatVector: "Don't forget to delete cv.Mat, cv.MatVector and cnt (the Mat you get from MatVector)".
- Pixel access: `data` (Uint8Array for CV_8U), `data8S`, `data16U`, `data16S`, `data32S`, `data32F`, `data64F`. "Data manipulation is only valid for continuous Mat. You should use isContinuous() to check first." `ucharAt(row, col)` reads (it can't modify). `ucharPtr(row, col)` returns a typed-array view of one pixel.
- ROI: `let rect = new cv.Rect(100, 100, 200, 200); dst = src.roi(rect);`. The ROI is a view, and it still has to be deleted.

## 4.13.0 helpers.js (source)

- Adds `cv.Mat.prototype[Symbol.dispose] = cv.Mat.prototype.delete`, so Mats work with `using` declarations in engines that support explicit resource management.
- "Override Emscripten's shallow clone() with OpenCV's deep copy mat_clone() [...] Background: Emscripten 3.1.71+ added ClassHandle.clone() which only does shallow copy. See: opencv/opencv#26643, #27572". It sets `cv.Mat.prototype.clone = cv.Mat.prototype.mat_clone` in `onRuntimeInitialized`.

## Verified (examples)

- On a build **without** that fix, `clone()` returned a Mat with the **same data pointer**: writes to one showed up in the other. `copyTo()` always made a real copy (`../examples/ex02-face-blur-pipeline/`). Use `const c = new cv.Mat(); src.copyTo(c);`, or `mat_clone()` when it exists.
- Writes through `src.roi(rect)` (in-place `GaussianBlur(roi, roi)`, `tmp.copyTo(roi)`, `roi.setTo`) change `src`.
- Leak test (`../examples/ex03-memory-safe-batch/`): deleting everything in `finally` kept the heap at 128 MB over 12 photos at 4 MP. Forgetting one 16 MiB Mat per photo grew it to 512 MB. The heap never shrinks.
