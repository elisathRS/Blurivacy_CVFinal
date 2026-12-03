# Front-end engineer — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-file-to-worker/` | File input → `createImageBitmap(file, {imageOrientation:'from-image'})` → transfer to a classic worker → `OffscreenCanvas` → JPEG Blob back | EXIF-rotated fixture arrives upright (32×64, red on top); the page's bitmap is detached; the Blob is a real JPEG |
| `ex02-webcam-capture/` | `camera.js`: open on tap, capture a frame, stop tracks, plain messages for every error name | Fake camera: live track, 1280×720 frame, `ended` after stop; `Permissions-Policy: camera=()` → `NotAllowedError` → friendly message |
| `ex03-template-and-object-urls/` | `library-grid.js`: tiles from `<template>`, one object URL per tile, revoked on removal, no `innerHTML` | Template inert; revoked URL no longer fetchable; 0 live URLs after clear; hostile name stays text |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs frontend-engineer
```
