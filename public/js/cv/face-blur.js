/* Blurivacy vision pipeline (owner: opencvjs-expert).
 * Classic script, loaded into the worker with importScripts() after opencv.js.
 * Defines self.BlurivacyPipeline = { loadClassifier, blurFaces, BLUR_PRESETS }.
 * Built only from OpenCV.js 4.13.0 functions documented in the official tutorials:
 * cvtColor, resize, equalizeHist, CascadeClassifier.load/detectMultiScale, Mat.roi, GaussianBlur.
 * Every Mat, RectVector and ROI created here is deleted in a finally block.
 */
(function (g) {
  'use strict';

  // Blur presets. kernelRatio: kernel side as a fraction of the face box side (odd, >= 3).
  // passes: GaussianBlur is applied this many times; each pass removes more fine detail.
  var BLUR_PRESETS = {
    strong: { kernelRatio: 0.5, passes: 2, padding: 0.15 },
    max: { kernelRatio: 0.75, passes: 3, padding: 0.25 }
  };

  // The real haarcascade_frontalface_default.xml has a ~2 KB licence comment: <opencv_storage> starts at
  // byte 2131, so scan the first 4 KiB, and reject an HTML page served with status 200.
  function isCascadeXml(bytes) {
    var head = new TextDecoder().decode(bytes.subarray(0, 4096));
    return head.indexOf('<opencv_storage>') >= 0 && !/<html|<!doctype html/i.test(head);
  }

  // Write the XML bytes into Emscripten's virtual file system, then load the classifier from there.
  // Returns a cv.CascadeClassifier the caller owns (and must delete()).
  function loadClassifier(cv, bytes, name) {
    if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
    if (!isCascadeXml(bytes)) throw new Error('The face detector file is not an OpenCV cascade.');
    try { cv.FS_unlink('/' + name); } catch (e) { /* not there yet */ }
    cv.FS_createDataFile('/', name, bytes, true, false, false);
    var clf = new cv.CascadeClassifier();
    var ok = false;
    try { ok = clf.load(name) && !clf.empty(); } finally { if (!ok) clf.delete(); }
    if (!ok) throw new Error('CascadeClassifier.load failed');
    return clf;
  }

  // blurFaces(cv, src, classifier, opts) modifies src (CV_8UC4 RGBA) in place and returns the face
  // boxes in src coordinates (padded and clamped). Detection runs on a grayscale copy downscaled so its
  // long side is at most detectMaxSide px, which bounds the cost on large photos.
  function blurFaces(cv, src, classifier, opts) {
    var preset = BLUR_PRESETS[(opts && opts.strength) || 'strong'] || BLUR_PRESETS.strong;
    var o = Object.assign({ scaleFactor: 1.1, minNeighbors: 5, minFacePx: 24, detectMaxSide: 1024 }, preset, opts);
    var gray = new cv.Mat(), small = new cv.Mat(), faces = new cv.RectVector();
    var found = [];
    try {
      cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);
      var scale = Math.min(1, o.detectMaxSide / Math.max(src.cols, src.rows));
      if (scale < 1) {
        cv.resize(gray, small, new cv.Size(Math.round(gray.cols * scale), Math.round(gray.rows * scale)), 0, 0, cv.INTER_AREA);
      } else {
        gray.copyTo(small);
      }
      cv.equalizeHist(small, small);
      var min = Math.max(1, Math.round(o.minFacePx * scale));
      classifier.detectMultiScale(small, faces, o.scaleFactor, o.minNeighbors, 0, new cv.Size(min, min), new cv.Size(0, 0));

      for (var i = 0; i < faces.size(); i++) {
        var f = faces.get(i);
        var pad = o.padding * f.width / scale;
        var x = Math.max(0, Math.floor(f.x / scale - pad));
        var y = Math.max(0, Math.floor(f.y / scale - pad));
        var w = Math.min(Math.ceil(f.width / scale + 2 * pad), src.cols - x);
        var h = Math.min(Math.ceil(f.height / scale + 2 * pad), src.rows - y);
        if (w <= 0 || h <= 0) continue;
        var k = Math.max(3, Math.round(Math.min(w, h) * o.kernelRatio)) | 1;   // odd kernel sized to the face
        var roi = src.roi(new cv.Rect(x, y, w, h));                            // a view into src
        var tmp = new cv.Mat();
        try {
          for (var p = 0; p < o.passes; p++) {
            cv.GaussianBlur(roi, tmp, new cv.Size(k, k), 0, 0, cv.BORDER_DEFAULT);
            tmp.copyTo(roi);                                                   // write back through the view
          }
          found.push({ x: x, y: y, width: w, height: h, kernel: k });
        } finally {
          tmp.delete();
          roi.delete();
        }
      }
      return found;
    } finally {
      gray.delete();
      small.delete();
      faces.delete();
    }
  }

  g.BlurivacyPipeline = { loadClassifier: loadClassifier, blurFaces: blurFaces, isCascadeXml: isCascadeXml, BLUR_PRESETS: BLUR_PRESETS };
})(self);
