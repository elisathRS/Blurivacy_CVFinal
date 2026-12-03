# How this maps onto opencv.js (Emscripten build)

- **Official pages:** https://docs.opencv.org/4.13.0/d4/da1/tutorial_js_setup.html · https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src
- **Read from:** https://github.com/opencv/opencv/blob/4.13.0/platforms/js/build_js.py · https://github.com/opencv/opencv/blob/4.13.0/modules/js/CMakeLists.txt · https://github.com/opencv/opencv/blob/4.13.0/modules/js/src/make_umd.py · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/http/reference/headers/content-security-policy/script-src/index.md

## What the sources say

- `modules/js/CMakeLists.txt` links with `-s TOTAL_MEMORY=128MB -s WASM_MEM_MAX=1GB -s ALLOW_MEMORY_GROWTH=1`, `-s MODULARIZE=1 -s EXPORT_NAME="'cv'"` and `-s FORCE_FILESYSTEM=1 --use-preload-plugins --bind` (Embind).
- `build_js.py` adds `-s SINGLE_FILE=1` unless `--disable_single_file` is passed ("Do not merge JavaScript and WebAssembly into one single file"), which emits a separate `opencv_js.wasm`.
- `make_umd.py` wraps the output in a UMD header, so `importScripts()` in a worker defines `self.cv`.
- MDN CSP `script-src`: "If a page has a CSP header and `'wasm-unsafe-eval'` isn't specified in the `script-src` directive, WebAssembly is blocked from loading and executing on the page." And: "`'wasm-unsafe-eval'` … is more specific than `'unsafe-eval'` which permits both compilation (and instantiation) of WebAssembly and, for example, the use of the `eval` operation in JavaScript."

## Measured

- The opencv.js single-file build (4.12.0 from npm, same format) is 10,872,779 bytes and contains Embind `new Function(` calls, so a CSP needs **both** `'wasm-unsafe-eval'` and `'unsafe-eval'`.
- In this build, `cv` after load is a thenable Module object. Resolving a promise **with** it loops forever (its `then` is called again and again). Resolve a wrapper (`{ cv }`) instead: see `knowledge/opencvjs-expert/docs/09-verified-pitfalls.md`.

## For Blurivacy

| Concept | Where it shows up |
|---|---|
| Module / Instance | One per worker; respawning the worker gives a fresh heap |
| Memory growth | 128 MB → up to 1 GB; never shrinks; leaks are permanent until respawn |
| Traps / aborts | `Module.onAbort` (Emscripten) → report and respawn the worker |
| Streaming + MIME | Not used by the single-file build; required for a split build |
| CSP | `script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'` if a CSP is ever added |
