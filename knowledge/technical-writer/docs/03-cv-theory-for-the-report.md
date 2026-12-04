# Computer vision theory for the final report

- **Official pages:** https://docs.opencv.org/4.13.0/db/d28/tutorial_cascade_classifier.html · https://docs.opencv.org/4.13.0/dd/d6a/tutorial_js_filtering.html · https://docs.opencv.org/4.13.0/d2/d99/tutorial_js_face_detection.html
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/tutorials/others/cascade_classifier.markdown · https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_imgproc/js_filtering/js_filtering.markdown · https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_objdetect/js_face_detection/js_face_detection.markdown

## What OpenCV says

Haar cascades (*Cascade Classifier* tutorial):

- "Object Detection using Haar feature-based cascade classifiers is an effective object detection method proposed by Paul Viola and Michael Jones in their paper, 'Rapid Object Detection using a Boosted Cascade of Simple Features' in 2001. It is a machine learning based approach where a cascade function is trained from a lot of positive and negative images."
- "Even a 24x24 window results over 160000 features." "To solve this, they introduced the integral image. However large your image, it reduces the calculations for a given pixel to an operation involving just four pixels."
- "So how do we select the best features out of 160000+ features? It is achieved by **Adaboost**."
- Cascade: if a window fails a stage, "discard it. We don't consider the remaining features on it." "The authors' detector had 6000+ features with 38 stages with 1, 10, 25, 25 and 50 features in the first five stages." "On average 10 features out of 6000+ are evaluated per sub-window."
- Reference: "Paul Viola and Michael J. Jones. Robust real-time face detection. International Journal of Computer Vision, 57(2):137–154, 2004."

Gaussian blur (*Smoothing Images*, OpenCV.js):

- "In this, instead of box filter, gaussian kernel is used." Function: `cv.GaussianBlur (src, dst, ksize, sigmaX, sigmaY = 0, borderType = cv.BORDER_DEFAULT)`. "If sigmaY is zero, it is set to be equal to sigmaX, if both sigmas are zeros, they are computed from ksize.width and ksize.height."

## For the report

- Explain *why* it is fast (integral image, AdaBoost, early rejection), *why* it runs in the browser (WebAssembly, see webassembly-expert note 01), and *where it fails* (profile and rotated faces, small faces, strong backlight): an honest limitations section.
- Cite primary sources (Viola & Jones 2001/2004) through OpenCV's documentation, and the PASCAL VOC paper for the IoU ≥ 0.5 criterion (qa-test-engineer note 05).
- Numbers in the report must come from a script in the repo (qa ex01), so they can be re-run.
