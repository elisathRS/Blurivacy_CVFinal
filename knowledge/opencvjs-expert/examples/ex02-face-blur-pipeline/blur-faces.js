// blurFaces(cv, src, classifier, opts) — the Blurivacy pipeline, built only from functions documented
// in the OpenCV.js 4.13.0 tutorials: cvtColor, equalizeHist, CascadeClassifier.detectMultiScale,
// Mat.roi, GaussianBlur (plus resize to bound the detection cost). Modifies `src` (CV_8UC4 RGBA) in place.
// Every Mat / RectVector / ROI it creates is deleted in `finally`, on success and on error.
function blurFaces(cv, src, classifier, opts) {
  const o = Object.assign({ scaleFactor: 1.1, minNeighbors: 4, minFacePx: 24, padding: 0.15,
                            blurStrength: 0.5, detectMaxSide: 1024 }, opts);
  const gray = new cv.Mat(), small = new cv.Mat(), faces = new cv.RectVector();
  const found = [];
  try {
    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY, 0);                    // imread gives RGBA
    const scale = Math.min(1, o.detectMaxSide / Math.max(src.cols, src.rows));
    if (scale < 1) cv.resize(gray, small, new cv.Size(Math.round(gray.cols * scale), Math.round(gray.rows * scale)), 0, 0, cv.INTER_AREA);
    else gray.copyTo(small);
    cv.equalizeHist(small, small);                                    // 8-bit single channel only
    const min = Math.max(1, Math.round(o.minFacePx * scale));
    classifier.detectMultiScale(small, faces, o.scaleFactor, o.minNeighbors, 0, new cv.Size(min, min), new cv.Size(0, 0));

    for (let i = 0; i < faces.size(); i++) {
      const f = faces.get(i);                                         // plain {x,y,width,height}
      const pad = o.padding * f.width / scale;
      let x = Math.floor(f.x / scale - pad), y = Math.floor(f.y / scale - pad);
      let w = Math.ceil(f.width / scale + 2 * pad), h = Math.ceil(f.height / scale + 2 * pad);
      x = Math.max(0, x); y = Math.max(0, y);                         // rects may lie partly outside: clamp
      w = Math.min(w, src.cols - x); h = Math.min(h, src.rows - y);
      if (w <= 0 || h <= 0) continue;
      const roi = src.roi(new cv.Rect(x, y, w, h));                   // a view into src
      const tmp = new cv.Mat();
      try {
        const k = Math.max(3, Math.round(Math.min(w, h) * o.blurStrength)) | 1;   // odd, ≥ 3
        cv.GaussianBlur(roi, tmp, new cv.Size(k, k), 0, 0, cv.BORDER_DEFAULT);
        tmp.copyTo(roi);                                              // write back through the view
        found.push({ x, y, width: w, height: h, kernel: k });
      } finally { tmp.delete(); roi.delete(); }
    }
    return found;
  } finally {
    gray.delete(); small.delete(); faces.delete();
  }
}
if (typeof module !== 'undefined') module.exports = { blurFaces };
