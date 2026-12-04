---
name: wasm-and-emscripten-runtime
description: "How the OpenCV.js WebAssembly/Emscripten runtime behaves \u2014 single-file build, heap size and growth, aborts, exceptions as pointers, MIME and CSP needs. Use when debugging runtime errors, aborts, Wasm loading, or headers that affect Wasm."
---

# WebAssembly / Emscripten runtime (OpenCV.js 4.13.0)

Build facts (`modules/js/CMakeLists.txt`, `platforms/js/build_js.py`):
- `WASM=1`, `SINGLE_FILE=1`: the Wasm is inside `opencv.js` as base64, so there is no separate `.wasm` request.
- `TOTAL_MEMORY=128MB`, `WASM_MEM_MAX=1GB`, `ALLOW_MEMORY_GROWTH=1`: the heap starts at 128 MB and has a **hard cap of 1 GB**.
- `MODULARIZE=1`, `EXPORT_NAME='cv'`, `FORCE_FILESYSTEM=1` (gives `cv.FS_*`), Embind `--bind`.
- Single-threaded, no SIMD by default. `--threads` builds would need `SharedArrayBuffer`, which needs COOP/COEP. **Do not use them.**

Runtime behaviour:
- Wasm linear memory only **grows** (64 KiB pages) and is never garbage-collected. Growth **detaches** the old `ArrayBuffer`, so re-read `mat.data` right before using it.
- Fatal errors (out of memory, assertion) call `Module.onAbort`. After an abort, every `cv.*` call throws, so terminate and respawn the worker.
- OpenCV C++ exceptions reach JS as **numbers**. Convert them with `cv.exceptionFromPtr(err).msg`.
- A self-built `--disable_single_file` build needs `opencv_js.wasm` served as `application/wasm`. Otherwise the console shows `wasm streaming compile failed` and then `falling back to ArrayBuffer instantiation`.
- CSP: compiling Wasm needs `'wasm-unsafe-eval'`, and Embind uses `new Function`, which needs `'unsafe-eval'` (alone, `'wasm-unsafe-eval'` gives `EvalError`, verified). Add `connect-src 'self' data:`: the single-file build fetches its Wasm from a `data:` URL. Prefer no CSP header unless tested.
- A split build's `.wasm` must be served as exactly `application/wasm`: `instantiateStreaming` rejected `application/wasm; charset=utf-8` and `application/octet-stream` with `TypeError` (verified).

Details: `docs/02-webassembly-memory-and-web-workers.md` §1–2.
