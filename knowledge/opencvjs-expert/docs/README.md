# OpenCV.js expert — reference notes

Notes taken from the official OpenCV 4.13.0 documentation (docs.opencv.org/4.13.0, "OpenCV.js Tutorials").
docs.opencv.org could not be reached from the research environment, so every page was read from its
**source file in the official `opencv/opencv` repository at tag `4.13.0`** (commit `fe38fc6`). The
documentation site is generated from those files. Each note gives the official page and the exact
source file it was read from.

| Note | Topic |
|---|---|
| [01-loading-opencvjs.md](01-loading-opencvjs.md) | Including opencv.js, async loading, readiness, the promise-typed `cv` |
| [02-loading-haar-cascade-xml.md](02-loading-haar-cascade-xml.md) | Getting the XML into the Emscripten file system, `CascadeClassifier.load` |
| [03-cv-mat-and-delete.md](03-cv-mat-and-delete.md) | `cv.Mat` constructors, copying, ROI, data access, `delete()` |
| [04-cvtcolor.md](04-cvtcolor.md) | `cv.cvtColor` and `COLOR_RGBA2GRAY` |
| [05-equalizehist.md](05-equalizehist.md) | `cv.equalizeHist` (and CLAHE) |
| [06-cascadeclassifier-detectmultiscale.md](06-cascadeclassifier-detectmultiscale.md) | Haar cascade theory, `detectMultiScale` parameters |
| [07-gaussianblur.md](07-gaussianblur.md) | `cv.GaussianBlur` and the other smoothing filters |
| [08-imread-imshow.md](08-imread-imshow.md) | `cv.imread`, `cv.imshow`, `matFromImageData`, `ImageData` |
| [09-verified-pitfalls.md](09-verified-pitfalls.md) | Pitfalls proven by running the examples (thenable module hang, shallow `clone()`, XML header) |
