# CascadeClassifier and detectMultiScale

- **Official pages:** Face Detection using Haar Cascades — https://docs.opencv.org/4.13.0/d2/d99/tutorial_js_face_detection.html · Face Detection in Video Capture (`tutorial_js_face_detection_camera`)
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_objdetect/js_face_detection/js_face_detection.markdown, https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_assets/js_face_detection.html, https://github.com/opencv/opencv/blob/4.13.0/doc/js_tutorials/js_assets/js_face_detection_camera.html

## Theory (from the tutorial)

- "Object Detection using Haar feature-based cascade classifiers is an effective method proposed by Paul Viola and Michael Jones in the 2001 paper, 'Rapid Object Detection using a Boosted Cascade of Simple Features'."
- Haar features are "just like our convolutional kernel. Each feature is a single value obtained by subtracting sum of pixels under the white rectangle from sum of pixels under the black rectangle." Integral images make each rectangle sum "an operation involving just four pixels".
- AdaBoost selects the best features out of 160,000+. "The paper says even 200 features provide detection with 95% accuracy. Their final setup had around 6000 features."
- **Cascade of classifiers**: "group the features into different stages of classifiers and apply one-by-one [...] If a window fails the first stage, discard it." The authors' detector had "6000+ features with 38 stages". "On an average, 10 features out of 6000+ are evaluated per sub-window."

## API

**`detectMultiScale (image, objects, scaleFactor = 1.1, minNeighbors = 3, flags = 0, minSize = new cv.Size(0, 0), maxSize = new cv.Size(0, 0))`**

| Param | Docs |
|---|---|
| image | "matrix of the type CV_8U containing an image where objects are detected" |
| objects | "vector of rectangles where each rectangle contains the detected object. **The rectangles may be partially outside the original image.**" |
| scaleFactor | "how much the image size is reduced at each image scale" |
| minNeighbors | "how many neighbors each candidate rectangle should have to retain it" |
| flags | "not used for a new cascade" |
| minSize / maxSize | "Objects smaller / larger than this are ignored. If maxSize == minSize model is evaluated on single scale." |

"**Don't forget to delete CascadeClassifier and RectVector!**"

```js
let gray = new cv.Mat();
cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
let faces = new cv.RectVector();
let faceCascade = new cv.CascadeClassifier();
faceCascade.load('haarcascade_frontalface_default.xml');
let msize = new cv.Size(0, 0);
faceCascade.detectMultiScale(gray, faces, 1.1, 3, 0, msize, msize);
for (let i = 0; i < faces.size(); ++i) {
    let roiSrc = src.roi(faces.get(i));
    // ...
    roiSrc.delete();
}
src.delete(); gray.delete(); faceCascade.delete(); faces.delete();
```

The camera demo allocates `src`, `dst`, `gray`, `faces` and `classifier` **once**, reuses them every frame, and deletes them when streaming stops.

## Verified (ex02, astronaut portrait, 512×512)

`scaleFactor 1.1, minNeighbors 4, minSize 24` gave exactly one face, `{x:163, y:53, w:121, h:121}` after 15 % padding, in about 170 ms in headless Chromium.
