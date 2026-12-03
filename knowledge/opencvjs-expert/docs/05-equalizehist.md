# cv.equalizeHist

- **Official page:** Histograms - 2: Histogram Equalization — docs.opencv.org/4.13.0 → OpenCV.js Tutorials → Image Processing → Histograms → Histogram Equalization (`tutorial_js_histogram_equalization`)
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_imgproc/js_histograms/js_histogram_equalization/js_histogram_equalization.markdown, https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_assets/js_histogram_equalization_equalizeHist.html

## What the docs say

- Theory: "Consider an image whose pixel values are confined to some specific range of values only. For eg, brighter image will have all pixels confined to high values. But a good image will have pixels from all regions of the image. So you need to stretch this histogram to either ends [...] that is what Histogram Equalization does [...] This normally improves the contrast of the image."
- **`cv.equalizeHist (src, dst)`**. `src`: "source **8-bit single channel** image". `dst`: "destination image of the same size and type as src".

```js
let src = cv.imread('canvasInput');
let dst = new cv.Mat();
cv.cvtColor(src, src, cv.COLOR_RGBA2GRAY, 0);
cv.equalizeHist(src, dst);
cv.imshow('canvasOutput', dst);
src.delete(); dst.delete();
```

- CLAHE: "image is divided into small blocks called 'tiles' (tileSize is 8x8 by default in OpenCV). Then each of these blocks are histogram equalized as usual [...] If any histogram bin is above the specified contrast limit (by default 40 in OpenCV), those pixels are clipped". **`cv.CLAHE (clipLimit = 40, tileGridSize = new cv.Size(8, 8))`**. "Don't forget to delete CLAHE!"

## For Blurivacy

- Equalize the **downscaled gray** image right before `detectMultiScale`. It helps Haar features on dark or low-contrast photos. In-place `cv.equalizeHist(small, small)` works (verified in ex02).
- Never equalize the colour photo you save: equalization is only for detection.
- If backlit photos miss faces, try CLAHE (and delete it).
