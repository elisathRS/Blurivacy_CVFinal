# Modules and instances

- **Official pages:** https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts · https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/Module
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/webassembly/guides/concepts/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/webassembly/reference/javascript_interface/module/index.md

## What the docs say

MDN "WebAssembly key concepts" ("reflected 1:1 in the WebAssembly JavaScript API"):

- **Module:** "Represents a WebAssembly binary that has been compiled by the browser into executable machine code. A Module is stateless and thus, like a Blob, can be explicitly shared between windows and workers (via postMessage()). A Module declares imports and exports just like an ES module."
- **Memory:** "A growable buffer that contains the linear array of bytes read and written by WebAssembly's low-level memory access instructions."
- **Table:** "A growable array of references (e.g., to functions) that could not otherwise be stored as raw bytes in Memory (for safety and portability reasons)."
- **Instance:** "A Module paired with all the state it uses at runtime including Memories, Tables, and imported values."
- "Given a WebAssembly instance, JavaScript code can synchronously call its exports, which are exposed as normal JavaScript functions."

`WebAssembly.Module`: "contains stateless WebAssembly code that has already been compiled by the browser — this can be efficiently shared with Workers, and instantiated multiple times." MDN's example compiles with `compileStreaming` and sends the Module to a worker with `worker.postMessage(mod)`; the worker calls `WebAssembly.instantiate(mod, importObject)`.

The JS API, in order of use: `WebAssembly.validate(bytes)` → `WebAssembly.compile(bytes)` / `compileStreaming(fetch)` → `WebAssembly.instantiate(module, imports)` → `instance.exports`. `WebAssembly.Module.exports(module)` lists the exports.

## Verified (examples/ex01)

- A hand-built 80-byte module validates, compiles, and exports `memory`, `load` and `store`.
- Two Instances of the same Module have **separate** memories.

## For Blurivacy

- `WebAssembly.Module` (the JS API object) is **not** Emscripten's `Module` (the config object that opencv.js reads, with `onRuntimeInitialized` and `onAbort`). Don't mix them up in code or docs.
- We don't touch the JS API directly: opencv.js's glue does. It matters for debugging: one worker = one Instance = one heap. A respawned worker gets a fresh Instance and a fresh heap, which is why respawn is our recovery from aborts and leaks.
