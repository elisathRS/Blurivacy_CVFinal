# cv.imread, cv.imshow and ImageData

- **Official page:** Getting Started with Images — https://docs.opencv.org/4.13.0/df/d24/tutorial_js_image_display.html
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_gui/js_image_display/js_image_display.markdown

## What the docs say

- "OpenCV.js saves images as cv.Mat type. We use HTML canvas element to transfer cv.Mat to the web or in reverse."
- `let src = cv.matFromImageData(imgData);`. "Because canvas only support 8-bit RGBA image with continuous storage, the cv.Mat type is cv.CV_8UC4. It is different from native OpenCV because images returned and shown by the native imread and imshow have the channels stored in BGR order."
- Display by hand: `let imgData = new ImageData(new Uint8ClampedArray(dst.data), dst.cols, dst.rows);` then `ctx.putImageData(imgData, 0, 0)`.
- **`cv.imread (imageSource)`**: "canvas element or id, or img element or id". Returns a "mat with channels stored in RGBA order".
- **`cv.imshow (canvasSource, mat)`**: "If the mat is 8-bit unsigned, it is displayed as is. If [...] 16-bit unsigned or 32-bit integer, the pixels are divided by 256 [...] If [...] 32-bit floating-point, the pixel values are multiplied by 255."

## For Blurivacy

- `imread` and `imshow` use the DOM, so they work **only on the main thread**. In the Web Worker use `OffscreenCanvas` + `getImageData` → `cv.matFromImageData`, and `new ImageData(new Uint8ClampedArray(mat.data), cols, rows)` → `putImageData` → `convertToBlob`.
