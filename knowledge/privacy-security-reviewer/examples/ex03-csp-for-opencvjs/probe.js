// Records CSP violations and whether OpenCV.js becomes usable (Mat + a real filter call).
const violations = [];
document.addEventListener('securitypolicyviolation', (e) => violations.push(`${e.effectiveDirective} blocked ${e.blockedURI}`));
loadOpenCv('/_vendor/opencv.js', 20000).then(({ cv }) => {
  const m = new cv.Mat(8, 8, cv.CV_8UC1, new cv.Scalar(100)), d = new cv.Mat();
  try { cv.GaussianBlur(m, d, new cv.Size(3, 3), 0); window.__result = { ok: true, value: d.ucharAt(4, 4), violations }; }
  finally { m.delete(); d.delete(); }
}).catch((e) => { window.__result = { ok: false, error: String(e && e.message || e).slice(0, 160), violations }; });
window.addEventListener('error', (e) => { if (!window.__result) window.__result = { ok: false, error: String(e.message).slice(0, 160), violations }; });
