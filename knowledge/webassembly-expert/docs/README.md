# WebAssembly expert — reference notes

Notes taken from the official documentation. Each note gives the official URL first, then the
source file it was read from. The research sandbox could not reach webassembly.org or
developer.mozilla.org directly, so both were read from the GitHub repositories they are published
from, pinned to a commit.

| Note | Covers | Official source |
|---|---|---|
| [01-what-webassembly-is.md](01-what-webassembly-is.md) | Goals (fast, safe, open, part of the web), why OpenCV.js is fast | webassembly.org, MDN WebAssembly Concepts |
| [02-modules-and-instances.md](02-modules-and-instances.md) | Module vs Instance, validate/compile/instantiate, sharing a Module with a worker | MDN Concepts, `WebAssembly.Module` |
| [03-linear-memory.md](03-linear-memory.md) | `WebAssembly.Memory`, 64 KiB pages, `grow()`, detached buffers, maximum, traps | MDN `WebAssembly.Memory`, `Memory.grow()` |
| [04-streaming-instantiation-and-mime.md](04-streaming-instantiation-and-mime.md) | `instantiateStreaming`, the exact `application/wasm` rule, fallback | MDN Loading and running, `instantiateStreaming()`, WebAssembly Web API spec |
| [05-web-workers-and-transferables.md](05-web-workers-and-transferables.md) | Dedicated workers, `importScripts`, `terminate()`, `onerror`, transferables | MDN Using Web Workers, Transferable objects |
| [06-emscripten-and-opencvjs.md](06-emscripten-and-opencvjs.md) | How the above maps onto the opencv.js build (Emscripten glue, heap limits, CSP) | OpenCV 4.13.0 build files, MDN Concepts, MDN CSP |

Sources (pinned):
- WebAssembly/website @ `67f1290` (webassembly.org): https://github.com/WebAssembly/website/blob/67f129003445791c4e55907a054c8c14cfe4fad5/index.md
- WebAssembly/spec @ `4be0857`, Web API: https://github.com/WebAssembly/spec/blob/4be0857b2e017869ed4c1e7e834a08bdada5caf8/document/web-api/index.bs (published at https://webassembly.github.io/spec/web-api/)
- mdn/content @ `2d85764`: https://github.com/mdn/content/tree/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/webassembly
