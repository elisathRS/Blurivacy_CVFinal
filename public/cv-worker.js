/* Blurivacy OpenCV worker (owner: webassembly-expert; pipeline functions by opencvjs-expert).
 * Classic dedicated worker: all OpenCV.js (WebAssembly) work runs here, never on the main thread.
 * Protocol: requests {id, type, ...}; exactly one reply per request {id, ok, ...} or {id, ok:false, error}.
 *   init       → loads opencv.js 4.13.0 once                        → {build}
 *   loadModel  → {bytes: ArrayBuffer (transferred)}                 → {}
 *   process    → {bitmap: ImageBitmap (transferred), strength}      → {blob, thumb, faces, width, height, timings}
 *   stats      → {}                                                 → {heapBytes, live}
 * Unsolicited: {type:'fatal', error} when the Wasm runtime aborts (the client then respawns the worker).
 */
'use strict';

var OPENCV_URL = 'vendor/opencv/4.13.0/opencv.js';   // relative to this worker's URL
var MODEL_FILE = 'haarcascade_frontalface_default.xml';
var MAX_THUMB = 360;

var cv = null;           // the ready OpenCV module
var classifier = null;   // cv.CascadeClassifier, deleted before a replacement is loaded

importScripts('js/cv/face-blur.js');

// OpenCV.js throws C++ exceptions as numbers (pointers into the Wasm heap). Turn them into messages.
function errorText(err) {
  if (typeof err === 'number' && cv && typeof cv.exceptionFromPtr === 'function') {
    try { return 'OpenCV error: ' + cv.exceptionFromPtr(err).msg; } catch (e) { /* fall through */ }
  }
  return (err && err.message) || String(err);
}

// Verified loader logic (knowledge/opencvjs-expert ex01): the module is a thenable whose then() must not be
// awaited directly (it loops), so readiness is detected from cv itself and resolved with a wrapper.
function loadOpenCv() {
  return new Promise(function (resolve, reject) {
    try {
      importScripts(OPENCV_URL);
    } catch (e) {
      reject(new Error('Failed to load ' + OPENCV_URL + ': ' + errorText(e)));
      return;
    }
    var c = self.cv;
    function done(m) { resolve({ cv: m }); }
    if (!c) reject(new Error('opencv.js did not define cv'));
    else if (c instanceof Promise) c.then(done, reject);
    else if (c.Mat) done(c);
    else if (typeof c.then === 'function') c.then(function (m) { done(m); });
    else c.onRuntimeInitialized = function () { done(c); };
  });
}

var handlers = {
  init: async function () {
    if (!cv) {
      var w = await loadOpenCv();
      cv = w.cv;
      // Emscripten reads Module.onAbort at abort time; a page-global Module is ignored by this MODULARIZE build.
      cv.onAbort = function (what) { self.postMessage({ type: 'fatal', error: 'WebAssembly runtime aborted: ' + what }); };
      if (typeof cv.getBuildInformation !== 'function' || !cv.Mat) throw new Error('OpenCV.js is not usable');
    }
    var info = cv.getBuildInformation();
    var m = /General configuration for OpenCV ([\d.]+)/.exec(info);
    return { build: m ? m[1] : 'unknown' };
  },

  loadModel: async function (msg) {
    if (!cv) throw new Error('OpenCV is not loaded');
    if (classifier) { classifier.delete(); classifier = null; }
    classifier = self.BlurivacyPipeline.loadClassifier(cv, new Uint8Array(msg.bytes), MODEL_FILE);
    return {};
  },

  process: async function (msg) {
    if (!cv || !classifier) throw new Error('The face detector is not ready');
    var t0 = performance.now();
    var bitmap = msg.bitmap;
    var width = bitmap.width, height = bitmap.height;
    var canvas = new OffscreenCanvas(width, height);
    var ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    var imageData = ctx.getImageData(0, 0, width, height);
    var t1 = performance.now();

    var src = cv.matFromImageData(imageData);
    var faces;
    try {
      faces = self.BlurivacyPipeline.blurFaces(cv, src, classifier, { strength: msg.strength || 'strong' });
      // Copy the blurred pixels back out of the Wasm heap before the Mat is freed.
      imageData.data.set(new Uint8ClampedArray(src.data.buffer, src.data.byteOffset, src.data.byteLength));
    } finally {
      src.delete();
    }
    var t2 = performance.now();

    ctx.putImageData(imageData, 0, 0);
    // Re-encoding through a canvas writes a fresh JPEG: no EXIF, GPS or other metadata survives.
    var blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
    var s = Math.min(1, MAX_THUMB / Math.max(width, height));
    var tc = new OffscreenCanvas(Math.max(1, Math.round(width * s)), Math.max(1, Math.round(height * s)));
    tc.getContext('2d').drawImage(canvas, 0, 0, tc.width, tc.height);
    var thumb = await tc.convertToBlob({ type: 'image/jpeg', quality: 0.8 });
    var t3 = performance.now();

    return {
      blob: blob, thumb: thumb, faces: faces, width: width, height: height,
      timings: { decodeMs: Math.round(t1 - t0), detectBlurMs: Math.round(t2 - t1), encodeMs: Math.round(t3 - t2) }
    };
  },

  stats: async function () {
    return { heapBytes: cv && cv.HEAPU8 ? cv.HEAPU8.length : 0, classifier: !!classifier };
  }
};

// One job at a time: requests are queued so a second message never interleaves with a running one.
var queue = Promise.resolve();
self.onmessage = function (e) {
  var msg = e.data || {};
  queue = queue.then(async function () {
    var h = handlers[msg.type];
    try {
      if (!h) throw new Error('unknown request ' + msg.type);
      var out = await h(msg);
      self.postMessage(Object.assign({ id: msg.id, ok: true }, out));
    } catch (err) {
      self.postMessage({ id: msg.id, ok: false, error: errorText(err) });
    }
  });
};
