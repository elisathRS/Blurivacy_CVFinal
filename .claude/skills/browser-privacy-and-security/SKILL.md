---
name: browser-privacy-and-security
description: "Keep Blurivacy's privacy promise and secure its static delivery \u2014 no uploads, no originals stored, EXIF stripped, camera permission scope, safe headers, CSP needs of OpenCV.js, no third-party code. Use for privacy/security reviews, header changes, or any code touching images or network."
---

# Browser privacy and security

The privacy promise (verify each item in review):
1. **No image data leaves the device.** No `fetch`, `XMLHttpRequest`, `sendBeacon` or WebSocket carries pixels or Blobs. The only network requests are same-origin static files.
2. **No un-blurred originals are stored** (IndexedDB, Cache API, localStorage), unless the user opts in explicitly and visibly.
3. **Metadata is stripped**: the output is re-encoded through a canvas, so there is no EXIF, GPS or device data. Downloaded files must be that re-encoded Blob.
4. **The blur is strong enough** (`gaussian-blur-on-face-regions`). Manual box editing exists for missed faces. The UI says detection is best-effort.
5. **Camera** is requested only on user action and stopped right after capture or on `pagehide`. `Permissions-Policy: camera=(self)`.
6. **No third-party scripts, fonts, analytics or CDNs.**

Headers (Netlify):
- Set `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Permissions-Policy: camera=(self), microphone=(), geolocation=()`.
- **No COOP/COEP**: they're not needed for single-threaded OpenCV.js, and they break cross-origin resources.
- **CSP** (optional; test it before shipping): `default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'; worker-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`. Embind needs `'unsafe-eval'` (`new Function`).

Review output: `docs/reviews/privacy-security-review.md`. Each finding gets a severity, evidence (file:line) and a fix.
