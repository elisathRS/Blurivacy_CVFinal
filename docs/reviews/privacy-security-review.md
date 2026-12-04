# Privacy and security review

Reviewer: privacy-security-reviewer (review only). Scope: `public/`, `netlify.toml`, at the commit that adds the app.
Checklist: `knowledge/privacy-security-reviewer/docs/06-review-checklist.md`.

**Result: no blockers. 0 Major open. 2 Minor notes.**

| # | Check | Result | Evidence |
|---|---|---|---|
| P1 | No request leaves the origin during upload → detect → blur → save | Pass | e2e test 3 logs every request: all same-origin, `blob:` or `data:` |
| P2 | No fetch/XHR/beacon/WebSocket/external script | Pass | `node knowledge/privacy-security-reviewer/examples/ex02-egress-audit/egress-grep.mjs public` → "no egress found" |
| P3 | Originals never stored | Pass | `db.js` `savePhoto` stores only the blurred `blob` and a thumbnail made from the blurred canvas; e2e asserts no `original` key. 0-face photos are not saved unless the user taps Save Anyway |
| P4 | Saved JPEG has no EXIF/GPS | Pass | Re-encoded by `OffscreenCanvas.convertToBlob`; e2e test 4 uses a fixture with EXIF + GPS and finds neither in the saved Blob |
| P5 | Camera only on tap; tracks stopped | Pass | `ui/camera.js` stops tracks on capture, cancel, error and `pagehide`; e2e test 10 checks `srcObject === null` after capture |
| P6 | Blur strong enough | Pass | Kernel ≈ ½ face side, 2 passes, 15 % padding; Laplacian variance inside each box drops > 90 % (e2e test 3). Visual check of both samples: faces not recognisable |
| S1 | `Permissions-Policy: camera=(self), microphone=(), geolocation=()` | Pass | `netlify.toml`; e2e test 1 |
| S2 | `nosniff`, `Referrer-Policy: no-referrer` | Pass | e2e test 1 |
| S3 | CSP is the tested one, no other origins | Pass | Same policy as `ex03-csp-for-opencvjs` (33/33 examples green on 4.13.0); the e2e suite runs with the CSP applied and sees 0 console errors / CSP violations |
| S4 | No `innerHTML` with data | Pass | grep: none; names are set with `textContent` |
| S5 | Vendored files match the SHA-256 manifest | Pass | `vendor-manifest.mjs verify public` → "all vendored files match" |

## Minor notes
1. **Minor: `'unsafe-eval'` in the CSP.** Required by OpenCV.js (Embind `new Function`). Accepted risk, recorded in `docs/decisions.md` D8. No user-generated HTML exists, so the practical risk is low.
2. **Minor: samples are fetched from the same origin.** `fetch('samples/…')` is a same-origin read of a shipped file and sends no user data. Fine under the promise.

## Peer review of other experts' work
- opencvjs-expert blur parameters (D5): accepted.
- netlify-deployment-engineer headers (D8): accepted; asked for the COOP header to be removed to match the documented "no COOP/COEP" decision (done before commit).
- frontend-engineer: the result caption and the 0-face flow say clearly that nothing was saved. Accepted.
