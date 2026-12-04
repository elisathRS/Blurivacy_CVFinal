# Example run results

Run: 2026-12-04T01:25:50.464Z · Node v22.23.5 · opencv.js from: https://github.com/opencv/opencv/releases/download/4.13.0/opencv-4.13.0-docs.zip (doc/doxygen/html/opencv.js)

| Example | Result |
|---|---|
| `knowledge/frontend-engineer/examples/ex01-file-to-worker/file-to-worker.check.mjs` | ✅ pass |
| `knowledge/frontend-engineer/examples/ex02-webcam-capture/webcam-capture.check.mjs` | ✅ pass |
| `knowledge/frontend-engineer/examples/ex03-template-and-object-urls/template-and-object-urls.check.mjs` | ✅ pass |
| `knowledge/indexeddb-expert/examples/ex01-open-upgrade-blocked/open-upgrade-blocked.check.mjs` | ✅ pass |
| `knowledge/indexeddb-expert/examples/ex02-atomic-blob-save/atomic-blob-save.check.mjs` | ✅ pass |
| `knowledge/indexeddb-expert/examples/ex03-cache-api-model-cache/model-cache.check.mjs` | ✅ pass |
| `knowledge/meta-agent/examples/ex01-team-validator/validate-team.check.mjs` | ✅ pass |
| `knowledge/meta-agent/examples/ex02-good-agent-and-skill/good-examples.check.mjs` | ✅ pass |
| `knowledge/netlify-deployment-engineer/examples/ex01-headers-parse/headers.check.mjs` | ✅ pass |
| `knowledge/netlify-deployment-engineer/examples/ex02-vendor-manifest/vendor-manifest.check.mjs` | ✅ pass |
| `knowledge/netlify-deployment-engineer/examples/ex03-post-deploy-verify/post-deploy-verify.check.mjs` | ✅ pass |
| `knowledge/opencvjs-expert/examples/ex01-load-and-ready/load-and-ready.check.mjs` | ✅ pass |
| `knowledge/opencvjs-expert/examples/ex02-face-blur-pipeline/face-blur-pipeline.check.mjs` | ✅ pass |
| `knowledge/opencvjs-expert/examples/ex03-memory-safe-batch/memory-safe-batch.check.mjs` | ✅ pass |
| `knowledge/orchestrator/examples/ex01-wave-planner/plan.check.mjs` | ✅ pass |
| `knowledge/orchestrator/examples/ex02-delegation-and-handoff/handoff.check.mjs` | ✅ pass |
| `knowledge/privacy-security-reviewer/examples/ex01-exif-stripped/exif-stripped.check.mjs` | ✅ pass |
| `knowledge/privacy-security-reviewer/examples/ex02-egress-audit/egress-audit.check.mjs` | ✅ pass |
| `knowledge/privacy-security-reviewer/examples/ex03-csp-for-opencvjs/csp.check.mjs` | ✅ pass |
| `knowledge/qa-test-engineer/examples/ex01-detection-eval/detection-eval.check.mjs` | ✅ pass |
| `knowledge/qa-test-engineer/examples/ex02-model-failure-recovery/model-failure-recovery.check.mjs` | ✅ pass |
| `knowledge/qa-test-engineer/examples/ex03-axe-accessibility-scan/axe-scan.check.mjs` | ✅ pass |
| `knowledge/technical-writer/examples/ex01-docs-lint/docs-lint.check.mjs` | ✅ pass |
| `knowledge/technical-writer/examples/ex02-readme-skeleton/readme.check.mjs` | ✅ pass |
| `knowledge/technical-writer/examples/ex03-troubleshooting-and-report/report.check.mjs` | ✅ pass |
| `knowledge/ui-designer-apple-liquid-glass/examples/ex01-tokens-and-glass-toolbar/glass-toolbar.check.mjs` | ✅ pass |
| `knowledge/ui-designer-apple-liquid-glass/examples/ex02-contrast-checker/contrast.check.mjs` | ✅ pass |
| `knowledge/ux-designer-apple-hig/examples/ex01-review-flow-states/flow.check.mjs` | ✅ pass |
| `knowledge/ux-designer-apple-hig/examples/ex02-undoable-delete/undoable-delete.check.mjs` | ✅ pass |
| `knowledge/ux-designer-apple-hig/examples/ex03-copy-deck/copy.check.mjs` | ✅ pass |
| `knowledge/webassembly-expert/examples/ex01-module-and-memory/module-and-memory.check.mjs` | ✅ pass |
| `knowledge/webassembly-expert/examples/ex02-streaming-and-mime/streaming-and-mime.check.mjs` | ✅ pass |
| `knowledge/webassembly-expert/examples/ex03-worker-transfer-watchdog/worker-transfer-watchdog.check.mjs` | ✅ pass |

## knowledge/frontend-engineer/examples/ex01-file-to-worker/file-to-worker.check.mjs

```text
{"fileType":"image/jpeg","raw":{"w":32,"h":64},"sent":{"w":32,"h":64},"bitmapAfterTransfer":{"w":0,"h":0},"reply":{"id":1,"ok":true,"w":32,"h":64,"top":[220,0,0],"bottom":[0,0,220],"blob":{"type":"image/jpeg","size":835,"soi":[255,216]}}}
  ✓ imageOrientation "from-image": EXIF Orientation 6 applied → 32×64 (portrait), as the camera intended
  ✓ after postMessage(…, [bitmap]) the page's ImageBitmap is detached (0×0): transferred, not copied
  ✓ the worker sees the upright image: red on top 220,0,0, blue below 0,0,220
  i imageOrientation "none" gave 32×64 in this Chromium (MDN says it ignores EXIF → 64×32): browser-dependent, never rely on it
  ✓ OffscreenCanvas.convertToBlob returned a real JPEG Blob (FF D8)
```

## knowledge/frontend-engineer/examples/ex02-webcam-capture/webcam-capture.check.mjs

```text
{"secure":true,"track":{"kind":"video","label":"fake_device_0","state":"live"},"frame":{"w":1280,"h":720},"after":{"state":"ended","srcObject":null}}
  ✓ http://127.0.0.1 is a secure context (getUserMedia needs one)
  ✓ camera opened: live video track "fake_device_0"
  ✓ one frame captured as an ImageBitmap (1280×720)
  ✓ track.stop() ends the track (camera light off) and the preview is detached
{"secure":true,"error":"NotAllowedError","message":"Camera is off for this site. You can still upload a photo."}
  ✓ Permissions-Policy camera=() → NotAllowedError → "Camera is off for this site. You can still upload a photo."
```

## knowledge/frontend-engineer/examples/ex03-template-and-object-urls/template-and-object-urls.check.mjs

```text
{"templateRendered":0,"afterRender":{"tiles":3,"urls":3,"loaded":true},"xss":{"injectedImgs":3,"alt":"Blurred photo: <img src=x onerror=alert(1)>"},"removedFetchableBefore":true,"afterDelete":{"tiles":2,"urls":2,"removedFetchable":false,"keptFetchable":true},"afterClear":{"tiles":0,"urls":0}}
  ✓ <template> content is not rendered (no <li> in the document before cloning)
  ✓ 3 tiles cloned from the template, each showing its thumbnail through its own blob: URL
  ✓ a hostile photo name stays text (set via attributes, not innerHTML): no extra <img> injected
  ✓ deleting a photo revokes its URL (fetch now fails) while the others still work
  ✓ clearing the grid leaves no tiles and no live object URLs (no leaked Blobs)
```

## knowledge/indexeddb-expert/examples/ex01-open-upgrade-blocked/open-upgrade-blocked.check.mjs

```text
{
  "log": [
    "upgradeneeded 0→1",
    "blocked (open v2; old connection still at v1)",
    "old tab closes its connection",
    "upgradeneeded 1→2",
    "v2 got versionchange → close()",
    "upgradeneeded 2→3"
  ],
  "blockedMs": 302,
  "indexNames": [
    "createdAt",
    "faceCount"
  ],
  "viaIndex": {
    "id": "a",
    "createdAt": 1,
    "faceCount": 2
  },
  "v3Blocked": false,
  "versionError": "VersionError",
  "fractionalUpgraded": false
}
  ✓ a new database fires upgradeneeded with oldVersion 0
  ✓ opening v2 while a v1 connection is open (and ignores versionchange) fires blocked
  ✓ the upgrade 1→2 runs only after the old connection closed
  ✓ open(v2) stayed pending for 302 ms while blocked
  ✓ the v2 migration added the faceCount index and existing data is queryable through it
  ✓ a connection that closes on versionchange does not block the next upgrade
  ✓ opening a lower version than on disk rejects with VersionError
  ✓ version 3.4 is treated as 3: no upgradeneeded
```

## knowledge/indexeddb-expert/examples/ex02-atomic-blob-save/atomic-blob-save.check.mjs

```text
{"phase":"write","savedBytes":779,"duplicate":"ConstraintError","historyAfterDuplicate":1,"swallowed":"committed","photos":1,"history":2}
  ✓ photo Blob and its history row saved in one readwrite transaction over two stores
  ✓ a failing add() aborts the whole transaction: no orphan history row (still 1)
  ✓ pitfall: preventDefault() on the error event cancels the abort, so the history row commits without its photo
{"phase":"read","read":{"count":1,"isBlob":true,"type":"image/jpeg","size":779,"w":64,"h":48},"photos":1,"history":2}
  ✓ after a reload the value is still a Blob of the same type and size
  ✓ the stored Blob decodes with createImageBitmap (64×48)
```

## knowledge/indexeddb-expert/examples/ex03-cache-api-model-cache/model-cache.check.mjs

```text
{
  "first": {
    "from": "network",
    "bytes": 930127
  },
  "second": {
    "from": "cache",
    "bytes": 930127
  },
  "netCallsAfterTwo": 1,
  "afterCorruption": {
    "from": "network",
    "bytes": 930127
  },
  "html": "model is not an OpenCV cascade (HTML or truncated?)",
  "htmlCached": false,
  "removed": [
    "blurivacy-models-opencv-4.12.0"
  ],
  "cachesNow": [
    "blurivacy-models-opencv-4.13.0"
  ]
}
  ✓ first load: network, 930,127-byte cascade validated and cached
  ✓ second load: served from the Cache API, no network request
  ✓ a corrupt cached entry is detected, deleted and refetched
  ✓ an HTML 200 response is rejected and never cached
  ✓ old versioned model caches are deleted; only the 4.13.0 cache remains
```

## knowledge/meta-agent/examples/ex01-team-validator/validate-team.check.mjs

```text
✓ all 13 planted mistakes are reported (21 problems in total)
✓ .claude/: 12 agents and 27 skills parse; skills match the roster matrix; only the orchestrator spawns, and its allowlist is the other 11; every agent has "Before you answer" and a knowledge folder
```

## knowledge/meta-agent/examples/ex02-good-agent-and-skill/good-examples.check.mjs

```text
✓ the agent and the skill pass every rule of the team validator
✓ the reviewer is read-only (no Edit, Write or Agent), as its prompt says
✓ its description says when to delegate; its body has "Before you answer" and the hand-off report
✓ the skill's listing is 340/1,536 characters, it is short, and every knowledge/ path it cites exists
```

## knowledge/netlify-deployment-engineer/examples/ex01-headers-parse/headers.check.mjs

```text
✓ netlify.toml parses with Netlify's parser: 6 rules, 0 errors
  ✓ _headers parses to exactly the same rules
  ✓ opencv.js: one immutable Cache-Control plus the security headers
  ✓ Haar XML: application/xml, immutable, one Cache-Control
  ✓ the "/index.html" rule does not match "/" (so "/" needs its own rule)
  ✓ index.html and cv-worker.js: must-revalidate
  ✓ "/" gets Permissions-Policy camera=(self) from the /* rule
  ✓ no path is matched by two Cache-Control rules (no contradictory values)
  ✓ the overlap detector catches a catch-all Cache-Control: opencv.js would get [public, max-age=31536000, immutable | no-cache]
  ✓ malformed _headers lines are reported as errors, not silently ignored ("Path should come before header "Cache-Control"")
```

## knowledge/netlify-deployment-engineer/examples/ex02-vendor-manifest/vendor-manifest.check.mjs

```text
{
 "models/opencv-4.13.0/haarcascade_frontalface_default.xml": {
  "sha256": "0f7d4527844eb514d4a4948e822da90fbb16a34a0bbbbc6adc6498747a5aafb0",
  "bytes": 930127
 },
 "vendor/opencv/4.13.0/opencv.js": {
  "sha256": "63366510248adf3a7eddf3e793dd825404efb7df3749f4d6f8557c7fa4ca8aa0",
  "bytes": 10964323
 }
}
  ✓ manifest lists both files with size and SHA-256
  ✓ verify passes on untouched files
  ✓ one appended byte in opencv.js is detected (changed)
  ✓ a file added to vendor/ without review is detected (unlisted)
  ✓ a missing model file is detected
```

## knowledge/netlify-deployment-engineer/examples/ex03-post-deploy-verify/post-deploy-verify.check.mjs

```text
┌─────────┬─────────────────────────────────────────────────────────────┬────────┬─────────────────────────────────────────┬───────────────────────────────────────┬──────────┬──────┬───────┐
│ (index) │ path                                                        │ status │ type                                    │ cache                                 │ encoding │ ok   │ fails │
├─────────┼─────────────────────────────────────────────────────────────┼────────┼─────────────────────────────────────────┼───────────────────────────────────────┼──────────┼──────┼───────┤
│ 0       │ '/'                                                         │ 200    │ 'text/html; charset=UTF-8'              │ 'public, max-age=0, must-revalidate'  │ '-'      │ true │ ''    │
│ 1       │ '/cv-worker.js'                                             │ 200    │ 'application/javascript; charset=UTF-8' │ 'public, max-age=0, must-revalidate'  │ '-'      │ true │ ''    │
│ 2       │ '/vendor/opencv/4.13.0/opencv.js'                           │ 200    │ 'application/javascript; charset=UTF-8' │ 'public, max-age=31536000, immutable' │ '-'      │ true │ ''    │
│ 3       │ '/models/opencv-4.13.0/haarcascade_frontalface_default.xml' │ 200    │ 'application/xml; charset=utf-8'        │ 'public, max-age=31536000, immutable' │ '-'      │ true │ ''    │
│ 4       │ '/models/does-not-exist.xml'                                │ 404    │ 'text/plain'                            │ undefined                             │ '-'      │ true │ ''    │
│ 5       │ '/vendor/opencv/4.13.0/missing.js'                          │ 404    │ 'text/plain'                            │ undefined                             │ '-'      │ true │ ''    │
└─────────┴─────────────────────────────────────────────────────────────┴────────┴─────────────────────────────────────────┴───────────────────────────────────────┴──────────┴──────┴───────┘
  ✓ good deploy: all 6 checks pass (types, immutable vs must-revalidate, 404s, security headers)
  ✓ an SPA fallback (/* /index.html 200) is caught: missing files return 200 HTML, even when the /models/* rule labels it application/xml
  ✓ a deploy without the /* security rule is caught on every page
```

## knowledge/opencvjs-expert/examples/ex01-load-and-ready/load-and-ready.check.mjs

```text
{
  "ok": true,
  "signals": [
    "Module.onRuntimeInitialized",
    "cv was a thenable Module (older Emscripten)"
  ],
  "readyMs": 475,
  "matOk": true,
  "cascadeBytes": 930127,
  "hasGetBuildInformation": true,
  "version": "4.13.0",
  "hasExceptionFromPtr": true
}
  ✓ opencv.js and the cascade loaded without error (no hang, no thenable loop)
  ✓ readiness detected via: Module.onRuntimeInitialized, cv was a thenable Module (older Emscripten)
  ✓ cv.Mat works after readiness
  ✓ cv.getBuildInformation() reports OpenCV 4.13.0
  ✓ cascade is the 930,127-byte haarcascade_frontalface_default.xml (4.13.0)
  i page-global Module.onRuntimeInitialized fired: true (informational: build-dependent)
```

## knowledge/opencvjs-expert/examples/ex02-face-blur-pipeline/face-blur-pipeline.check.mjs

```text
{
  "ok": true,
  "size": [
    512,
    512
  ],
  "type": "CV_8UC4",
  "faces": [
    {
      "x": 163,
      "y": 53,
      "width": 121,
      "height": 121,
      "kernel": 61,
      "sharpBefore": 861.5,
      "sharpAfter": 2.5
    }
  ],
  "ms": 128,
  "cornerUnchanged": true
}
  ✓ pipeline ran without error
  ✓ cv.imread returned an RGBA CV_8UC4 Mat
  ✓ exactly one face found in the single-face portrait
  ✓ face box [163,53,121,121] is on the face (upper middle of the 512×512 image)
  ✓ Gaussian kernel 61 is odd
  ✓ blur removed >95 % of fine detail: Laplacian variance 861.5 → 2.5
  ✓ pixels outside the face box are unchanged
```

## knowledge/opencvjs-expert/examples/ex03-memory-safe-batch/memory-safe-batch.check.mjs

```text
{"ok":true,"startMB":128,"safe":[128,128,128,128,128,128,128,128,128,128,128,128,128],"leaky":[128,128,128,128,256,256,256,256,256,256,256,256,512]}
  ✓ batch ran without error
  ✓ leak-free batch: heap plateaus after warm-up (128 MB → 128 MB over 10 more photos)
  ✓ leaky batch: heap grows 128 MB → 512 MB (≈16 MiB leaked per 2048×2048 photo)
```

## knowledge/orchestrator/examples/ex01-wave-planner/plan.check.mjs

```text
W1: flows ∥ pipeline ∥ worker ∥ db
W2: visual ∥ shell
W3: tests ∥ privacy ∥ deploy
W4: docs
✓ the Blurivacy graph gives W1 Wren ∥ CV ∥ Wasm ∥ IDB, W2 Sable ∥ FE, W3 QA ∥ privacy ∥ deploy, W4 writer
✓ a dependency cycle is rejected
✓ two parallel tasks writing the same file are rejected (sequence them or give the file one owner)
✓ an owner outside the roster is rejected (no servers, so no backend agent)
✓ a missing dependency is rejected
```

## knowledge/orchestrator/examples/ex02-delegation-and-handoff/handoff.check.mjs

```text
✓ the delegation prompt has all seven fields and asks for a hand-off report
✓ a vague prompt ("fix it") is rejected: a subagent starts with a fresh context and needs the inputs
  route → frontend-engineer: write `faceCount` when saving a photo
  route → qa-test-engineer: add the v1 → v2 upgrade to the persistence suite
✓ the hand-off parses and its two needs route to frontend-engineer and qa-test-engineer
✓ a bad status, an unroutable need and a missing "How to verify" are all rejected
```

## knowledge/privacy-security-reviewer/examples/ex01-exif-stripped/exif-stripped.check.mjs

```text
input : APP0(JFIF) APP1(Exif) 0xdb 0xdb 0xc0 0xc4 0xc4 0xc4 0xc4 SOS
  output: APP0(JFIF) APP2 0xdb 0xdb 0xc0 0xc4 0xc4 0xc4 0xc4 SOS
  ✓ the camera file carries EXIF with a GPS position and the camera make
  ✓ the canvas re-encode has no EXIF/XMP segment, no GPS IFD and no camera make
  ✓ orientation was applied to the pixels before EXIF was dropped (32×64 upright), so nothing visible is lost
```

## knowledge/privacy-security-reviewer/examples/ex02-egress-audit/egress-audit.check.mjs

```text
✓ the full pipeline ran (4 faces detected and blurred across the test images)
  i 6 requests: index.html, astronaut.png, cv-loader.js, blur-faces.js, opencv.js, haarcascade_frontalface_default.xml
  ✓ every request stayed on the app's own origin (http://127.0.0.1:36897)
  ✓ every request is a GET without a body: no image bytes were sent anywhere
  ✓ static audit of the app-side example code: 0 findings
  ✓ the audit catches a planted leak: network call to an absolute external URL; request with a body; beacon (fire-and-forget upload)
```

## knowledge/privacy-security-reviewer/examples/ex03-csp-for-opencvjs/csp.check.mjs

```text
script-src 'self' | connect-src 'self'
    → {"ok":false,"error":"Uncaught EvalError: Evaluating a string as JavaScript violates the following Content Security Policy directive because 'unsafe-eval' is not an allowed source of","violations":["script-src blocked eval"]}
  ✓ script-src 'self': opencv.js fails with EvalError (eval/new Function blocked)
  script-src 'self' 'wasm-unsafe-eval' | connect-src 'self'
    → {"ok":false,"error":"Uncaught EvalError: Evaluating a string as JavaScript violates the following Content Security Policy directive because 'unsafe-eval' is not an allowed source of","violations":["script-src blocked eval"]}
  ✓ 'wasm-unsafe-eval' alone is not enough: the Embind glue still evaluates strings
  script-src 'self' 'unsafe-eval' | connect-src 'self'
    → {"ok":true,"value":100,"violations":["connect-src blocked data"]}
  ✓ 'unsafe-eval' alone is enough here (MDN: it also permits WebAssembly compilation)
  script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval' | connect-src 'self'
    → {"ok":true,"value":100,"violations":["connect-src blocked data"]}
  ✓ 'wasm-unsafe-eval' 'unsafe-eval' works too (explicit about Wasm; drop 'unsafe-eval' if a future build stops using eval)
  ✓ with connect-src 'self' the single-file build reports a violation: it fetch()es its embedded Wasm from a data: URL, then falls back
  script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval' | connect-src 'self' data:
    → {"ok":true,"value":100,"violations":[]}
  ✓ adding data: to connect-src → OpenCV.js runs with 0 CSP violations (data: only, still no other origins)
```

## knowledge/qa-test-engineer/examples/ex01-detection-eval/detection-eval.check.mjs

```text
✓ IoU is 1 for identical boxes and 0 for disjoint ones
  ✓ IoU of half-overlapping squares is 50/150
  ✓ a duplicate detection of one face counts as a false positive
┌─────────┬────────────┬────────┬───────┬────┬────┬────┬─────────────┬─────┐
│ (index) │ image      │ truths │ found │ tp │ fp │ fn │ iou         │ ms  │
├─────────┼────────────┼────────┼───────┼────┼────┼────┼─────────────┼─────┤
│ 0       │ 'original' │ 1      │ 1     │ 1  │ 0  │ 0  │ '0.68'      │ 122 │
│ 1       │ 'mirrored' │ 1      │ 1     │ 1  │ 0  │ 0  │ '0.64'      │ 97  │
│ 2       │ 'pair'     │ 2      │ 2     │ 2  │ 0  │ 0  │ '0.65 0.64' │ 207 │
│ 3       │ 'blank'    │ 0      │ 0     │ 0  │ 0  │ 0  │ ''          │ 20  │
└─────────┴────────────┴────────┴───────┴────┴────┴────┴─────────────┴─────┘
  precision 1.00 · recall 1.00 · F1 1.00 (tp 4, fp 0, fn 0)
  ✓ no faces are reported on a blank image (no false alarms on empty input)
  ✓ recall 1.0: every labelled face is found (IoU ≥ 0.5), including the mirrored and the side-by-side copies
  ✓ precision 1.00 ≥ 0.75 on this set
  ✓ every matched box overlaps its label with IoU ≥ 0.5
```

## knowledge/qa-test-engineer/examples/ex02-model-failure-recovery/model-failure-recovery.check.mjs

```text
✓ 404: the UI says the face detector couldn't load and offers Try Again (reason: model HTTP 404)
  ✓ 404: after Try Again the real 908 KB model loads and the button disappears
  ✓ SPA fallback (HTML with 200): the UI says the face detector couldn't load and offers Try Again (reason: model is not an OpenCV cascade (HTML or truncated?))
  ✓ SPA fallback (HTML with 200): after Try Again the real 908 KB model loads and the button disappears
  ✓ hang (never answers): the UI says the face detector couldn't load and offers Try Again (reason: timeout)
  ✓ hang (never answers): after Try Again the real 908 KB model loads and the button disappears
  ✓ offline (connection refused): the UI says the face detector couldn't load and offers Try Again (reason: Failed to fetch)
  ✓ offline (connection refused): after Try Again the real 908 KB model loads and the button disappears
```

## knowledge/qa-test-engineer/examples/ex03-axe-accessibility-scan/axe-scan.check.mjs

```text
✓ Wren's undoable delete (with the Undo toast showing): 0 WCAG A/AA violations 
  ✓ Sable's glass toolbar over a photo (light): 0 WCAG A/AA violations 
  ✓ Sable's glass toolbar over a photo (dark): 0 WCAG A/AA violations 
  ✓ the scan does catch problems: button-name (critical, 1), color-contrast (serious, 1), html-has-lang (serious, 1), image-alt (critical, 1)
```

## knowledge/technical-writer/examples/ex01-docs-lint/docs-lint.check.mjs

```text
fixture: heading jumps from h1 to h4 | code block without a language | shell prompt "$ " inside a bash block | bash block holds 2 commands (one per block) | non-descriptive link text "this link" | broken relative link nope.md | missing anchor #no-such-heading in this file
  ✓ catches: heading jumps from h1 to h4
  ✓ catches: code block without a language
  ✓ catches: shell prompt
  ✓ catches: bash block holds 2 commands
  ✓ catches: non-descriptive link text
  ✓ catches: broken relative link nope.md
  ✓ catches: missing anchor #no-such-heading
  ✓ knowledge/: 102 Markdown files, 0 problems
  ✓ docs/: 8 Markdown files, 0 problems
  i README template at the repo root: links to docs/help.md, docs/troubleshooting.md do not exist yet (the writer creates them)
  ✓ README template: every other link resolves from the repo root (docs/README.md exists)
```

## knowledge/technical-writer/examples/ex02-readme-skeleton/readme.check.mjs

```text
✓ covers GitHub's "What the project does" (heading "What it does")
  ✓ covers GitHub's "Why the project is useful" (heading "Why it's useful")
  ✓ covers GitHub's "How users can get started" (heading "Get started")
  ✓ covers GitHub's "Where users can get help" (heading "Get help")
  ✓ covers GitHub's "Who maintains and contributes" (heading "Who maintains it")
  ✓ the privacy promise is in the opening paragraph, before the first heading (MDN: descriptive introduction)
  ✓ no minimising words ("simply", "just", "easy")
  ✓ headings in sentence case
```

## knowledge/technical-writer/examples/ex03-troubleshooting-and-report/report.check.mjs

```text
✓ every citation [1, 2, 3, 4, 5] has a reference
  ✓ every reference (5) is cited in the text
  ✓ every reference has a link
  ✓ numbers from a small example set are flagged as provisional
  ✓ troubleshooting entry: symptom → cause → numbered fix → developer detail
  ✓ a destructive fix (Clear site data) warns about data loss before the person does it
```

## knowledge/ui-designer-apple-liquid-glass/examples/ex01-tokens-and-glass-toolbar/glass-toolbar.check.mjs

```text
{
 "light": {
  "toolbarBg": "rgba(255, 255, 255, 0.62)",
  "backdrop": "blur(24px) saturate(1.8)",
  "bodyBg": "rgb(245, 245, 247)",
  "label": "rgb(29, 29, 31)",
  "btn": [
   [
    88.125,
    44
   ],
   [
    94.890625,
    44
   ],
   [
    72.265625,
    44
   ]
  ],
  "transition": "0.16s, 0.16s"
 },
 "dark": {
  "toolbarBg": "rgba(28, 28, 30, 0.66)",
  "backdrop": "blur(24px) saturate(1.8)",
  "bodyBg": "rgb(0, 0, 0)",
  "label": "rgb(245, 245, 247)",
  "btn": [
   [
    88.125,
    44
   ],
   [
    94.890625,
    44
   ],
   [
    72.265625,
    44
   ]
  ],
  "transition": "0.16s, 0.16s"
 },
 "moreContrast": {
  "toolbarBg": "rgb(242, 242, 244)",
  "backdrop": "none",
  "bodyBg": "rgb(245, 245, 247)",
  "label": "rgb(29, 29, 31)",
  "btn": [
   [
    88.125,
    44
   ],
   [
    94.890625,
    44
   ],
   [
    72.265625,
    44
   ]
  ],
  "transition": "0.16s, 0.16s"
 },
 "reducedTransparency": {
  "toolbarBg": "rgb(242, 242, 244)",
  "backdrop": "none",
  "bodyBg": "rgb(245, 245, 247)",
  "label": "rgb(29, 29, 31)",
  "btn": [
   [
    88.125,
    44
   ],
   [
    94.890625,
    44
   ],
   [
    72.265625,
    44
   ]
  ],
  "transition": "0.16s, 0.16s"
 },
 "reducedMotion": {
  "toolbarBg": "rgba(255, 255, 255, 0.62)",
  "backdrop": "blur(24px) saturate(1.8)",
  "bodyBg": "rgb(245, 245, 247)",
  "label": "rgb(29, 29, 31)",
  "btn": [
   [
    88.125,
    44
   ],
   [
    94.890625,
    44
   ],
   [
    72.265625,
    44
   ]
  ],
  "transition": "0s, 0s"
 }
}
  ✓ light: toolbar is translucent glass (rgba … 0.62) with backdrop-filter blur(24px) saturate(1.8)
  ✓ every button is at least 44×44 px (HIG default control size)
  ✓ dark: tokens switch (black background, light label, dark glass tint)
  ✓ prefers-contrast: more → solid toolbar, no blur
  ✓ prefers-reduced-transparency: reduce → solid toolbar, no blur
  ✓ prefers-reduced-motion: reduce → transitions drop from 0.16s to 0s
  i screenshots in /home/user/Blurivacy_CVFinal/knowledge/_shared/.cache/shots
```

## knowledge/ui-designer-apple-liquid-glass/examples/ex02-contrast-checker/contrast.check.mjs

```text
✓ formula reproduces 21:1 and 1:1
  ✓ #767676 on white passes 4.5:1 and #777777 fails (well-known boundary)
┌─────────┬─────────┬──────────────────────────────────────────┬───────┬─────┬──────┐
│ (index) │ mode    │ pair                                     │ ratio │ min │ pass │
├─────────┼─────────┼──────────────────────────────────────────┼───────┼─────┼──────┤
│ 0       │ 'light' │ 'label on bg'                            │ 15.46 │ 4.5 │ true │
│ 1       │ 'light' │ 'label-2 on surface'                     │ 7.54  │ 4.5 │ true │
│ 2       │ 'light' │ 'on-accent on accent (Save)'             │ 6     │ 4.5 │ true │
│ 3       │ 'light' │ 'label on glass (photo worst case)'      │ 6.29  │ 4.5 │ true │
│ 4       │ 'light' │ 'danger on surface (confirmation sheet)' │ 6.25  │ 4.5 │ true │
│ 5       │ 'light' │ 'focus ring on bg (non-text, 3:1)'       │ 5.51  │ 3   │ true │
│ 6       │ 'dark'  │ 'label on bg'                            │ 19.29 │ 4.5 │ true │
│ 7       │ 'dark'  │ 'label-2 on surface'                     │ 7.69  │ 4.5 │ true │
│ 8       │ 'dark'  │ 'on-accent on accent (Save)'             │ 6.67  │ 4.5 │ true │
│ 9       │ 'dark'  │ 'label on glass (photo worst case)'      │ 5.02  │ 4.5 │ true │
│ 10      │ 'dark'  │ 'danger on surface (confirmation sheet)' │ 6.13  │ 4.5 │ true │
│ 11      │ 'dark'  │ 'focus ring on bg (non-text, 3:1)'       │ 7.97  │ 3   │ true │
└─────────┴─────────┴──────────────────────────────────────────┴───────┴─────┴──────┘
  ✓ red text on light glass would be only 2.33:1, so glass text stays monochrome and red is used on solid surfaces only
  ✓ light: label on bg = 15.46:1 (needs 4.5:1)
  ✓ light: label-2 on surface = 7.54:1 (needs 4.5:1)
  ✓ light: on-accent on accent (Save) = 6:1 (needs 4.5:1)
  ✓ light: label on glass (photo worst case) = 6.29:1 (needs 4.5:1)
  ✓ light: danger on surface (confirmation sheet) = 6.25:1 (needs 4.5:1)
  ✓ light: focus ring on bg (non-text, 3:1) = 5.51:1 (needs 3:1)
  ✓ dark: label on bg = 19.29:1 (needs 4.5:1)
  ✓ dark: label-2 on surface = 7.69:1 (needs 4.5:1)
  ✓ dark: on-accent on accent (Save) = 6.67:1 (needs 4.5:1)
  ✓ dark: label on glass (photo worst case) = 5.02:1 (needs 4.5:1)
  ✓ dark: danger on surface (confirmation sheet) = 6.13:1 (needs 4.5:1)
  ✓ dark: focus ring on bg (non-text, 3:1) = 7.97:1 (needs 3:1)
```

## knowledge/ux-designer-apple-hig/examples/ex01-review-flow-states/flow.check.mjs

```text
✓ every transition points at a defined state
  ✓ all 13 states are reachable from "library"
  ✓ from every state there is a path back to the library (no dead ends)
  ✓ every async state (camera_permission, decoding, detecting, saving) has a TIMEOUT and an error exit (no endless spinner)
  ✓ every async state has specific status text (HIG: avoid vague terms like "loading")
  ✓ long, side-effect-free stages can be cancelled (HIG: let people halt processing)
  ✓ every error state (5) offers a way to recover, not just "OK"
  ✓ error copy is plain sentences without jargon
  ✓ deleting one photo goes straight through (undo instead of an alert)
```

## knowledge/ux-designer-apple-hig/examples/ex02-undoable-delete/undoable-delete.check.mjs

```text
✓ delete is immediate, with no alert or confirmation dialog
  ✓ an Undo toast is shown and nothing is deleted from storage yet
  ✓ the live region announces it: "Photo Party deleted. Undo is available."
  ✓ focus moves to a remaining tile, not to <body>
  ✓ Ctrl+Z restores the photo at its original position
  ✓ the result of the undo is shown: focus on the restored tile, announced
  ✓ after the undo window (600 ms here, 5 s in the app) the delete is committed
```

## knowledge/ux-designer-apple-hig/examples/ex03-copy-deck/copy.check.mjs

```text
✓ all 6 buttons start with a verb, use title case and have ≤ 3 words (HIG Writing: "Be action oriented")
  ✓ alert buttons are one or two words (HIG Alerts: "Aim for a one- or two-word title")
  ✓ alert titles are short enough for one or two lines
  ✓ no vague progress text (HIG Progress indicators: "Avoid vague terms like loading")
  ✓ every error is a full sentence that says what happened and what to do next
  ✓ no banned or developer words (glossary: photo, blur, library, face box)
  ✓ no exclamation marks: calm, neutral tone
  ✓ the privacy promise is stated plainly where people start (HIG Privacy: "Be transparent")
  ✓ the linter rejects a typical bad string ("Oops! An error occurred while loading the image")
```

## knowledge/webassembly-expert/examples/ex01-module-and-memory/module-and-memory.check.mjs

```text
✓ WebAssembly.validate() accepts the 80-byte hand-built module
  ✓ WebAssembly.Module.exports() lists memory, load, store
  ✓ two Instances of one Module have separate linear memories
  ✓ initial memory is 1 page = 64 KiB
  ✓ a byte written from JS is read by Wasm (i32.load8_u)
  ✓ a byte written by Wasm (i32.store8) is seen through the JS view
  ✓ grow(1) returned previous size 1 page; memory is now 128 KiB
  ✓ the old Uint8Array view is detached (byteLength 0): re-read memory.buffer after growth
  ✓ data survives growth in the new buffer
  ✓ growing past the declared maximum (4 pages) throws RangeError
  ✓ out-of-bounds load traps with WebAssembly.RuntimeError ("memory access out of bounds")
```

## knowledge/webassembly-expert/examples/ex02-streaming-and-mime/streaming-and-mime.check.mjs

```text
{
  "results": [
    {
      "url": "tiny.wasm?mime=correct",
      "ok": true,
      "exports": [
        "memory",
        "load",
        "store"
      ],
      "ms": 8.2,
      "memoryBytes": 65536
    },
    {
      "url": "tiny.wasm?mime=octet",
      "ok": false,
      "error": "TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'."
    },
    {
      "url": "tiny.wasm?mime=charset",
      "ok": false,
      "error": "TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'."
    },
    {
      "url": "tiny.wasm?mime=empty-param",
      "ok": false,
      "error": "TypeError: Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'."
    }
  ],
  "fallback": {
    "url": "tiny.wasm?mime=octet",
    "via": "arrayBuffer fallback",
    "reason": "Failed to execute 'compile' on 'WebAssembly': Incorrect response MIME type. Expected 'application/wasm'."
  }
}
  ✓ Content-Type: application/wasm → instantiateStreaming succeeds
  ✓ application/octet-stream → TypeError
  ✓ application/wasm; charset=utf-8 → TypeError (no parameters allowed)
  ✓ "application/wasm;" (empty parameter) → TypeError
  ✓ the fetch → arrayBuffer → instantiate fallback still works with the wrong type (slower, no streaming compile)
```

## knowledge/webassembly-expert/examples/ex03-worker-transfer-watchdog/worker-transfer-watchdog.check.mjs

```text
{
  "transfer": {
    "sentByteLengthAfter": 0,
    "replyBytes": 31961088,
    "firstByte": 245,
    "ms": 57.6
  },
  "copy": {
    "sentByteLengthAfter": 16
  },
  "hang": {
    "rejected": true,
    "message": "timeout after 1000 ms (hang); worker restarted",
    "afterMs": 1001
  },
  "afterRespawn": {
    "ok": true,
    "spawns": 2
  },
  "uncaught": {
    "rejected": true,
    "message": "worker error: Uncaught Error: uncaught in worker",
    "spawns": 3
  }
}
  ✓ after postMessage(msg, [buf]) the sender's ArrayBuffer is detached (byteLength 0): it was moved, not copied
  ✓ the worker processed the 32 MiB buffer and transferred it back (10 → 245)
  ✓ without a transfer list the buffer is structured-cloned: the sender keeps it
  ✓ a hung worker is caught by the watchdog after ~1 s ("timeout after 1000 ms (hang); worker restarted")
  ✓ terminate() + respawn: the next request succeeds on a fresh worker
  ✓ an uncaught worker exception arrives as Worker "error" and rejects the pending call (no endless spinner)
```
