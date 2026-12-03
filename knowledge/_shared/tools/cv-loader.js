// Verified OpenCV.js loader for browser examples (classic script; also usable via importScripts in a worker).
// Same logic as knowledge/opencvjs-expert/examples/ex01-load-and-ready. Resolves with a WRAPPER { cv }.
(function (g) {
  g.loadOpenCv = function (url, timeoutMs) {
    timeoutMs = timeoutMs || 60000;
    return new Promise(function (resolve, reject) {
      var timer = setTimeout(function () { reject(new Error('OpenCV.js not ready after ' + timeoutMs + ' ms')); }, timeoutMs);
      function done(m) { clearTimeout(timer); resolve({ cv: m }); }
      function onLoaded() {
        var c = g.cv;
        if (c instanceof Promise) c.then(done, reject);
        else if (typeof c.then === 'function') c.then(done);
        else if (c.Mat) done(c);
        else c.onRuntimeInitialized = function () { done(c); };
      }
      if (typeof importScripts === 'function') {           // worker: synchronous load
        try { importScripts(url); onLoaded(); } catch (e) { clearTimeout(timer); reject(e); }
        return;
      }
      var s = document.createElement('script');
      s.async = true; s.src = url;
      s.onerror = function () { clearTimeout(timer); reject(new Error('Failed to load ' + url)); };
      s.onload = onLoaded;
      document.head.appendChild(s);
    });
  };
  g.loadClassifier = async function (cv, url, name) {
    var res = await fetch(url);
    if (!res.ok) throw new Error('cascade HTTP ' + res.status);
    var bytes = new Uint8Array(await res.arrayBuffer());
    var head = new TextDecoder().decode(bytes.slice(0, 4096));
    if (head.indexOf('<opencv_storage>') < 0 || /<html|<!doctype html/i.test(head)) throw new Error('not an OpenCV XML');
    try { cv.FS_unlink('/' + name); } catch (e) { /* not there yet */ }
    cv.FS_createDataFile('/', name, bytes, true, false, false);
    var clf = new cv.CascadeClassifier();
    if (!clf.load(name) || clf.empty()) { clf.delete(); throw new Error('CascadeClassifier.load failed'); }
    return clf;
  };
})(typeof self !== 'undefined' ? self : window);
