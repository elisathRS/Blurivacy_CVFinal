# WebAssembly expert — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-module-and-memory/` | A hand-built Wasm binary (no toolchain): validate, compile, two Instances, shared JS/Wasm bytes, `grow()` detaching the old buffer, `RangeError` past the max, out-of-bounds trap | `node module-and-memory.check.mjs` (Node's V8, no browser needed) |
| `ex02-streaming-and-mime/` | `instantiateStreaming` with four `Content-Type`s, plus the ArrayBuffer fallback | Only exact `application/wasm` succeeds; `octet-stream`, `; charset=utf-8` and `application/wasm;` all reject with `TypeError` |
| `ex03-worker-transfer-watchdog/` | A classic worker + `worker-client.js`: request ids, transferables, a watchdog that `terminate()`s and respawns, `error`/`messageerror` handling | 32 MiB buffer moved (sender detached) and back; a hung worker rejected after ~1 s and replaced; an uncaught worker error rejects the pending call |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs webassembly-expert
```

`ex03/worker-client.js` is the pattern for `public/js/cv-client.js`; `ex01/build-module.mjs` regenerates `ex02/tiny.wasm`.
