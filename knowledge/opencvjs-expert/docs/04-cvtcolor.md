# cv.cvtColor

- **Official page:** Changing Colorspaces — https://docs.opencv.org/4.13.0/db/d64/tutorial_js_colorspaces.html
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_imgproc/js_colorspaces/js_colorspaces.markdown, https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_assets/js_colorspaces_cvtColor.html

## What the docs say

- "There are more than 150 color-space conversion methods available in OpenCV. But we will look into the most widely used one: RGB ↔ Gray."
- **`cv.cvtColor (src, dst, code, dstCn = 0)`**
  - `src`: input image.
  - `dst`: "output image of the same size and depth as src".
  - `code`: "color space conversion code (see cv.ColorConversionCodes)".
  - `dstCn`: "number of channels in the destination image; if the parameter is 0, the number of the channels is derived automatically from src and code."
- "For RGB → Gray conversion we use the code **cv.COLOR_RGBA2GRAY**."

```js
let src = cv.imread('canvasInput');
let dst = new cv.Mat();
cv.cvtColor(src, dst, cv.COLOR_RGBA2GRAY, 0);
cv.imshow('canvasOutput', dst);
src.delete(); dst.delete();
```

## For Blurivacy

- Images from `cv.imread` / `cv.matFromImageData` are **RGBA** (CV_8UC4), so use `COLOR_RGBA2GRAY`, not `BGR2GRAY`.
- The gray Mat feeds `equalizeHist` and `detectMultiScale`, which both need 8-bit single-channel input.
- Converting a gray Mat back for display: `cv.cvtColor(gray, rgba, cv.COLOR_GRAY2RGBA)` (Getting Started with Images).
