# Linear memory

- **Official pages:** https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/Memory · https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/Memory/grow
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/webassembly/reference/javascript_interface/memory/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/webassembly/reference/javascript_interface/memory/grow/index.md

## What the docs say

- "The **WebAssembly.Memory** object is a resizable ArrayBuffer or SharedArrayBuffer that holds raw bytes of memory accessed by a WebAssembly.Instance."
- `grow()`: "Increases the size of the memory instance by a specified number of WebAssembly pages (each one is 64KiB in size). **Detaches the previous `buffer`.**"
- `grow(delta)` returns "The previous size of the memory, in units of WebAssembly pages", and throws `RangeError` "If the current size added with `delta` exceeds the Memory instance's maximum size capacity."
- Example: `new WebAssembly.Memory({ initial: 10, maximum: 100 })` is "an initial size of 10 pages (640KiB), and a maximum size of 100 pages (6.4MiB)".
- "By default, WebAssembly memories are unshared." `shared: true` returns a `SharedArrayBuffer` (needs cross-origin isolation).

## Verified (examples/ex01)

| Action | Result |
|---|---|
| Initial memory, 1 page | `buffer.byteLength === 65536` |
| JS writes `view[100] = 42` | Wasm `load(100)` returns 42 (same bytes) |
| `memory.grow(1)` | returns 1 (previous pages); new size 131072 |
| Old `Uint8Array` view after growth | `byteLength === 0` (detached) |
| `grow(10)` past max 4 | `RangeError` |
| Load at an out-of-bounds address | `WebAssembly.RuntimeError: memory access out of bounds` |

## For Blurivacy

- opencv.js is built with `TOTAL_MEMORY=128MB`, `ALLOW_MEMORY_GROWTH=1` and `WASM_MEM_MAX=1GB`. The heap grows in 64 KiB pages when Mats need room and **never shrinks**. Memory freed with `mat.delete()` is reused by the allocator but not returned to the browser.
- After any growth, every JS view of the old buffer is detached. Emscripten refreshes its own views (`HEAPU8`…); our code must never cache `cv.HEAPU8` or `mat.data` across OpenCV calls. Read `mat.data` right before you use it.
- Leaked Mats push the heap toward the 1 GB cap, after which allocation aborts the runtime. See `knowledge/opencvjs-expert/examples/ex03-memory-safe-batch` (leaky: 128 → 512 MB in 12 photos).
