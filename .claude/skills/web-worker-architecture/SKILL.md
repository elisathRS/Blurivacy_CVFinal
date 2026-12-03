---
name: web-worker-architecture
description: "Run all OpenCV.js work in one classic dedicated Web Worker with a message protocol, transferables, OffscreenCanvas and a watchdog, so the page never freezes. Use for worker code, the main-thread worker client, or UI freezes."
---

# Web Worker architecture

- **One classic dedicated worker**: `new Worker('/cv-worker.js')`. Not `type: 'module'`, because opencv.js needs `importScripts`.
- Main thread: UI, IndexedDB and input only. Worker: OpenCV, the classifier, Cache API reads of the XML, and JPEG encoding.
- Run **one job at a time** in the worker. Queue the rest. Wasm memory is per worker, so don't spawn a pool.

Message protocol (every message carries `id`):

| Direction | Message |
|---|---|
| main → worker | `{type:'init'}`, `{type:'blur', id, bitmap, opts}` (transfer `[bitmap]`), `{type:'dispose'}` |
| worker → main | `{type:'ready', id}`, `{type:'progress', id, stage}`, `{type:'done', id, blob, thumb, faces, width, height, ms}`, `{type:'error', id, error}`, `{type:'fatal', error}` |

Worker pipeline:
1. `ImageBitmap` → `OffscreenCanvas` 2D (`willReadFrequently: true`) → `getImageData` → `cv.matFromImageData`.
2. Run the blur pipeline.
3. `new ImageData(new Uint8ClampedArray(src.data), cols, rows)` → `putImageData` → `canvas.convertToBlob({type:'image/jpeg', quality:0.9})`. Make a thumbnail the same way at about 320 px.

`cv.imread` and `cv.imshow` need the DOM, so **never** use them in the worker.

Main-thread client:
- Each job is a promise with a timeout. On timeout, call `worker.terminate()`, reject the pending jobs, and respawn.
- Listen to `error` and `messageerror`, and handle `fatal` from `Module.onAbort`.
- Transfer `ImageBitmap`s and `ArrayBuffer`s. Don't copy them.
- JS cannot interrupt a running Wasm call: `terminate()` is the only way to stop one.

Reference code: `docs/02-webassembly-memory-and-web-workers.md` §3.
