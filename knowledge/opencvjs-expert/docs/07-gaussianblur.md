# cv.GaussianBlur

- **Official page:** Smoothing Images — https://docs.opencv.org/4.13.0/dd/d6a/tutorial_js_filtering.html
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_imgproc/js_filtering/js_filtering.markdown, https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_assets/js_filtering_GaussianBlur.html

## What the docs say

- "Image blurring is achieved by convolving the image with a low-pass filter kernel [...] It actually removes high frequency content (eg: noise, edges) from the image."
- "In this, instead of box filter, gaussian kernel is used."
- **`cv.GaussianBlur (src, dst, ksize, sigmaX, sigmaY = 0, borderType = cv.BORDER_DEFAULT)`**
  - `src`: "input image; the image can have any number of channels, which are processed independently, but the depth should be CV_8U, CV_16U, CV_16S, CV_32F or CV_64F".
  - `dst`: "output image of the same size and type as src".
  - `ksize`: "blurring kernel size".
  - `sigmaX`: "Gaussian kernel standard deviation in X direction".
  - `sigmaY`: "if sigmaY is zero, it is set to be equal to sigmaX, if both sigmas are zeros, they are computed from ksize.width and ksize.height, to fully control the result [...] it is recommended to specify all of ksize, sigmaX, and sigmaY".

```js
let src = cv.imread('canvasInput');
let dst = new cv.Mat();
let ksize = new cv.Size(3, 3);
cv.GaussianBlur(src, dst, ksize, 0, 0, cv.BORDER_DEFAULT);
cv.imshow('canvasOutput', dst);
src.delete(); dst.delete();
```

- The other filters on the same page: `cv.blur`/`cv.boxFilter` (averaging), `cv.medianBlur` (ksize "must be odd and greater than 1"), and `cv.bilateralFilter` (keeps edges sharp, which is the opposite of what anonymisation needs).

## For Blurivacy (verified in ex02)

- Blur only the padded face ROI: `cv.GaussianBlur(roi, tmp, new cv.Size(k, k), 0, 0, cv.BORDER_DEFAULT); tmp.copyTo(roi);`. `k` must be odd. Size it to the face: `k = max(3, round(min(w, h) × 0.5)) | 1` gave `k = 61` for a 121 px face.
- Result on the astronaut face: Laplacian variance (fine detail) dropped from **861.5 to 2.5**, and pixels outside the box were unchanged.
- A tiny kernel (the docs' 3×3) only denoises: it does **not** anonymise.
