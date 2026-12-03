# Blurivacy privacy and security checklist

Severity: **Blocker** (ship-stopper) · **Major** · **Minor**. Each item names its proof.

| # | Check | Severity if failing | Proof |
|---|---|---|---|
| P1 | No request leaves the origin during upload → detect → blur → save | Blocker | ex02 runtime audit (Playwright request log) |
| P2 | No `fetch`/XHR/beacon/WebSocket/external script in `public/` | Blocker | ex02 `egress-grep.mjs public` |
| P3 | Originals never stored; only the blurred Blob + thumbnail | Blocker | Code review of `db.js`; DevTools → IndexedDB → `photos` has no `original` |
| P4 | Saved JPEG has no EXIF/GPS | Major | ex01 |
| P5 | Camera only on tap; tracks stopped on capture, cancel and errors | Major | frontend-engineer ex02 |
| P6 | Blur strong enough that faces aren't recognisable (kernel ∝ face size, padded box) | Blocker | opencvjs-expert ex02 (Laplacian variance drop) + manual look |
| S1 | `Permissions-Policy: camera=(self), microphone=(), geolocation=()` | Major | `curl -I`; frontend-engineer ex02 |
| S2 | `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` | Minor | `curl -I` |
| S3 | If a CSP is present, it is the tested one (no other origins in any directive) | Major | ex03 |
| S4 | No `innerHTML` with data (photo names, errors) | Major | frontend-engineer ex03; grep |
| S5 | Vendored files match the SHA-256 manifest | Major | netlify-deployment-engineer ex02 |

## Sample finding (format)

> **P2 — Major — Analytics snippet would upload usage data**
> *Where:* `public/js/app.js:12` `navigator.sendBeacon('/log', …)`
> *Why it matters:* breaks the "nothing leaves your device" promise; even same-origin logs reveal usage.
> *Evidence:* `node knowledge/privacy-security-reviewer/examples/ex02-egress-audit/egress-grep.mjs public` → 1 finding.
> *Fix:* remove the call; keep diagnostics in the local `history` store only.
> *Owner:* frontend-engineer. *Verify:* re-run the audit → "no egress found".
