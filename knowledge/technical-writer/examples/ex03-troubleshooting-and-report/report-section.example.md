# Final report section (example): face detection method

## 3. Method: face detection

Blurivacy detects faces with the Viola–Jones method as implemented by OpenCV's `CascadeClassifier`,
using the pre-trained model `haarcascade_frontalface_default.xml` from OpenCV 4.13.0 [1, 2]. Viola and
Jones train "a cascade function … from a lot of positive and negative images" [2]. An *integral
image* makes each rectangle feature cost the same small number of operations at any scale, and
AdaBoost picks a small set of useful features out of more than 160,000 candidates for a 24×24
window [2]. Most windows are rejected in the first stages of the cascade, which is what makes
detection fast enough to run on a phone inside a browser.

Before detection, each photo is converted to grayscale and its histogram is equalized, as in the
OpenCV.js face detection tutorial [3]. Detection runs on a copy scaled to at most 1024 pixels on its
longest side, and the boxes are scaled back, padded by 15 %, and blurred with a Gaussian kernel
whose size grows with the face (an odd number, as `cv.GaussianBlur` requires) [4].

### 3.1 Results

On the labelled test set (Table 2), the detector found every frontal face (recall 1.00) with no
false positives (precision 1.00) at an IoU threshold of 0.5, the PASCAL VOC criterion [5].
*(Numbers from `knowledge/qa-test-engineer/examples/ex01-detection-eval`; replace them with the full
test set before submission.)*

### 3.2 Limitations

The frontal-face cascade misses faces in profile and strongly rotated faces. The app therefore lets
the person add a face box by hand before saving.

### References

1. OpenCV 4.13.0, `data/haarcascades/haarcascade_frontalface_default.xml`. https://github.com/opencv/opencv/blob/4.13.0/data/haarcascades/haarcascade_frontalface_default.xml
2. OpenCV 4.13.0 documentation, *Cascade Classifier*. https://docs.opencv.org/4.13.0/db/d28/tutorial_cascade_classifier.html. It describes P. Viola and M. Jones, "Rapid Object Detection using a Boosted Cascade of Simple Features", CVPR 2001.
3. OpenCV 4.13.0 documentation, *Face Detection using Haar Cascades* (OpenCV.js). https://docs.opencv.org/4.13.0/d2/d99/tutorial_js_face_detection.html
4. OpenCV 4.13.0 documentation, *Smoothing Images* (OpenCV.js). https://docs.opencv.org/4.13.0/dd/d6a/tutorial_js_filtering.html
5. M. Everingham et al., "The PASCAL Visual Object Classes (VOC) Challenge", *International Journal of Computer Vision* 88, 303–338 (2010). https://doi.org/10.1007/s11263-009-0275-4
