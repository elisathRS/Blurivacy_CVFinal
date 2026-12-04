# 02 — WebAssembly speed, `cv.Mat` memory management, and running OpenCV in a Web Worker

> Topic (2) of the research brief. Sources: MDN *WebAssembly* (landing page, *Concepts*, *Loading and
> running*, `WebAssembly.Memory`, `instantiateStreaming`), MDN *Using Web Workers*, *Transferable
> objects*, *OffscreenCanvas* (all read from the `mdn/content` repository). Also the OpenCV.js 4.13.0
> tutorials and build files, and the Emscripten memory-management note they link to. Inspecting a
> real `opencv.js` build confirmed some details; those places are marked.

---

## 1. Why OpenCV.js is fast: WebAssembly

From MDN:

> "WebAssembly (Wasm) is a low-level assembly-like language that brings near-native performance to
> the web. It serves as a compilation target for languages like C/C++, C#, and Rust."

> "Historically, the VM has been able to load only JavaScript. [...] We have run into performance
> problems, however, when trying to use JavaScript for more intensive use cases like [...] **computer
> vision, image/video editing** [...]"

WebAssembly's stated goals (MDN *Concepts*): **fast, efficient and portable** ("near-native speed
across different platforms"), **readable and debuggable** (text format), **secure** ("run in a safe,
sandboxed execution environment [...] enforce the browser's same-origin and permissions policies"),
and **don't break the web**.

Why that matters for our pipeline:

| Property | Effect on face blur |
|---|---|
| Ahead-of-time compiled, statically typed bytecode | The C++ loops in `GaussianBlur`, `cvtColor`, `equalizeHist` and the Haar cascade (integral images, millions of feature evaluations) run as machine code, without JS JIT warm-up or deoptimisation. |
| **Linear memory** (`WebAssembly.Memory`, a resizable `ArrayBuffer`) | Pixel buffers are contiguous bytes. A `cv.Mat`'s `data` is a typed-array **view** into this buffer, so there is no per-pixel boxing. |
| Same OpenCV C++ code as desktop | Same algorithms and same results as Python/C++ OpenCV, which helps when you compare in the report. |
| Optional SIMD / threads builds | The 4.13 setup tutorial documents `--simd` and `--threads` builds and a `loader.js` that picks one through feature detection. Threads need `SharedArrayBuffer`, which requires cross-origin isolation (COOP/COEP headers, doc 04). **The default prebuilt `opencv.js` is single-threaded. Use it.** |

How Emscripten fits (MDN *Concepts*): "Emscripten first feeds the C/C++ into clang+LLVM [...]
transforms the compiled result into a Wasm binary [...] WebAssembly cannot currently directly
access the DOM; it can only call JavaScript [...] Emscripten therefore creates the HTML and
JavaScript glue code". In OpenCV.js the glue is the big `opencv.js` file, and the bindings come from
**Embind** (`--bind`).

### Loading Wasm: `instantiateStreaming` and the `application/wasm` MIME type

MDN: "`WebAssembly.instantiateStreaming()` [...] compiles and instantiates a WebAssembly module
directly from a streamed underlying source. This is the most efficient, optimized way to load Wasm
code." It operates "directly on the raw stream of bytes coming from the network, cutting out the
need for the ArrayBuffer step." Streaming compilation requires the response to be served as
**`Content-Type: application/wasm`**. If it is not, Emscripten's glue logs
`wasm streaming compile failed: …` and then `falling back to ArrayBuffer instantiation` (both strings
are in the opencv.js build). It still works, just more slowly.

For **our** build this is mostly moot. The official prebuilt `opencv.js` is `SINGLE_FILE=1`: the
Wasm binary is embedded as a base64 `data:application/octet-stream;base64,…` string inside the
.js file (confirmed in a 4.12 build). Only a self-built `--disable_single_file` build has a separate
`opencv_js.wasm`, which then needs the correct MIME type (doc 04).

MDN also notes: "Webpages that have strict Content Security Policy (CSP) might block WebAssembly
from compiling and executing modules", which means `'wasm-unsafe-eval'` is needed in `script-src`. The
Embind glue in opencv.js also calls `new Function(...)` (verified in the build), so a CSP would also
need `'unsafe-eval'`. Simplest option: **don't set a CSP header**, or test it carefully (doc 04).

---

## 2. Why every `cv.Mat` must be deleted

From *Using OpenCV.js* (4.13.0):

> "You have to call delete method of cv.Mat to free memory allocated in Emscripten's heap. Please
> refer to Memory management of Emscripten for details."

And the other tutorials repeat:
- *Basic ops*: "Don't forget to delete cv.Mat when you don't want to use it any more." and "Don't
  forget to delete cv.Mat, cv.MatVector and cnt (the Mat you get from MatVector)".
- *Face detection*: "Don't forget to delete CascadeClassifier and RectVector!"
- *Histogram equalization*: "Don't forget to delete CLAHE!"

**Why:** a `cv.Mat` in JavaScript is a small Embind handle object. The **pixels live in Wasm linear
memory**, allocated by C++ `malloc`/`new`. The JavaScript garbage collector sees only the small
handle and never frees the C++ allocation. Wasm linear memory itself is never shrunk or collected
by the browser (`Memory.grow()` only grows it, "each one is 64KiB in size", and "Detaches the
previous buffer").

**Numbers for this app** (OpenCV.js build flags: `TOTAL_MEMORY=128MB`, `WASM_MEM_MAX=1GB`,
`ALLOW_MEMORY_GROWTH=1`):

| Image | RGBA `CV_8UC4` Mat | + gray `CV_8UC1` | Typical pipeline peak (src, gray, small, tmp) |
|---|---|---|---|
| 1920×1080 (webcam) | 7.9 MiB | 2.0 MiB | ≈ 12 MiB |
| 4032×3024 (12 MP phone) | 46.5 MiB | 11.6 MiB | ≈ 60–70 MiB |
| 8000×6000 (48 MP) | 183 MiB | 46 MiB | ≈ 250 MiB |

Leak one 12 MP source Mat per photo and the heap reaches the **1 GB cap after ~20 photos**. Emscripten
then **aborts**: every later `cv.*` call throws, and the module must be reloaded (doc 05). The heap
also never gives memory back to the OS until the page or worker is torn down.

A second Emscripten subtlety: when memory **grows**, the old `ArrayBuffer` is detached ("Detaches
the previous buffer"). Typed-array views such as `mat.data` taken *before* a later allocation can
become stale (zero-length). **Read `mat.data` right before you use it**, never cache it across
`cv.*` calls.

### Patterns that make leaks impossible

```js
// 1) try/finally around every allocation
const gray = new cv.Mat();
try { cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY); /* ... */ }
finally { gray.delete(); }

// 2) a tiny scope helper: everything registered is deleted, even on exceptions
function withMats(fn) {
  const owned = [];
  const track = (o) => (owned.push(o), o);
  try { return fn(track); }
  finally { for (const o of owned.reverse()) { try { o.delete(); } catch {} } }
}
const faces = withMats((t) => {
  const gray = t(new cv.Mat()), rects = t(new cv.RectVector());
  /* ... */
  return copyRectsToPlainArray(rects);   // never return a tracked Mat
});
```

Rules:
- `roi()` returns a new handle and needs `.delete()`, even though it shares pixels.
- `MatVector.get(i)` returns a Mat that needs `.delete()`. `RectVector.get(i)` returns a plain value object.
- Reuse long-lived objects (the `CascadeClassifier`, preview-loop Mats) instead of re-allocating them.
- Debug aid: log the Wasm heap size (`cv.HEAP8.buffer.byteLength`, if exported by the build) after
  each photo. If it keeps rising at steady state, something leaks.

OpenCV exceptions reach JS as **numbers** (pointers). The official `utils.js` turns them into text
with `cv.exceptionFromPtr(err).msg`. Do the same in the worker before posting an error back.

---

## 3. Running the heavy work in a Web Worker so the page never freezes

`detectMultiScale` on a large photo can take hundreds of ms to several seconds. On the main thread
that freezes scrolling, clicks and the spinner itself. Compiling the ~10 MB opencv.js also costs
main-thread time. So the whole OpenCV side should live in a **dedicated worker**.

### Facts from MDN *Using Web Workers*

- Create: `const worker = new Worker("cv-worker.js")` (classic) or `new Worker(url, { type: "module" })`.
- Messages: `postMessage(data)` / `onmessage = (e) => e.data`. "Data passed between the main page and
  workers is *copied*, not shared [...] Most browsers implement this feature as structured cloning."
- **Transferables**: "transferred from one context to another with a zero-copy operation [...] the
  original ArrayBuffer is cleared and no longer usable." Transferable types include **`ArrayBuffer`,
  `ImageBitmap`, `OffscreenCanvas`**, `VideoFrame`, `MessagePort`, and others.
- `importScripts()` (classic workers): "does not return until all the scripts have been loaded and
  executed. If the script can't be loaded, NETWORK_ERROR is thrown, and subsequent code will not be
  executed."
- Kill: `worker.terminate()`. "The worker thread is killed immediately."
- Errors: "When a runtime error occurs in the worker, its `onerror` event handler is called" with an
  `ErrorEvent` (`message`, `filename`, `lineno`). Also listen to `messageerror` (deserialization
  failures).
- Debugging: workers appear in the Sources panel. `chrome://inspect/#workers` lists them.
- `OffscreenCanvas` "can be rendered off screen [...] inside a worker context", and is transferable.
- IndexedDB is available in workers (`WorkerGlobalScope.indexedDB`, doc 03).

### Why a *classic* worker

The OpenCV UMD wrapper has an explicit branch: `else if (typeof importScripts === 'function') { root.cv = factory(); }`.
So `importScripts('/vendor/opencv/4.13.0/opencv.js')` in a **classic** worker sets `self.cv`. A
module worker (`type: "module"`) has no `importScripts`, and opencv.js is not an ES module. Use
classic.

### Reference architecture

```text
main thread (UI)                                 cv-worker.js (classic dedicated worker)
──────────────────                               ─────────────────────────────────────────
file / webcam frame
  └─ createImageBitmap(file)          ──────▶   onmessage {type:'blur', id, bitmap, opts}
     postMessage(msg, [bitmap])  (transfer)        draw bitmap → OffscreenCanvas → getImageData
                                                   src = cv.matFromImageData(imgData)
                                                   blurFaces(cv, src, classifier, opts)   (doc 01)
                                                   ImageData(dst) → OffscreenCanvas.putImageData
                                                   blob = await canvas.convertToBlob({type:'image/jpeg', quality:0.9})
                                   ◀──────      postMessage({type:'done', id, blob, faces, ms})
save blob to IndexedDB (doc 03)                    src.delete() …  (finally)
show URL.createObjectURL(blob)
```

`cv-worker.js` sketch:

```js
/* classic worker */
let cvReady = null, classifier = null;

self.Module = { onAbort: (what) => self.postMessage({ type: 'fatal', error: 'OpenCV aborted: ' + what }) };

async function init() {
  importScripts('/vendor/opencv/4.13.0/opencv.js');      // throws NETWORK_ERROR if 404
  // The module is a thenable: never `await` it or return it from an async function (that hangs, verified).
  const [c] = await new Promise((res, rej) => {
    const m = self.cv, done = (x) => res([x]);            // wrap it so the promise doesn't adopt it
    if (m instanceof Promise || typeof m.then === 'function') m.then(done, rej);
    else if (m.Mat) done(m);
    else m.onRuntimeInitialized = () => done(m);
  });                                                     // unwrap only after the await
  self.cv = c;
  classifier = await loadClassifier(c);                   // doc 01 §4 (fetch + FS + load)
  return { cv: c };                                       // a wrapper, not the thenable
}

self.onmessage = async (e) => {
  const msg = e.data;
  try {
    if (msg.type === 'init') { cvReady ??= init(); await cvReady; return self.postMessage({ type: 'ready', id: msg.id }); }
    const { cv } = await cvReady;
    if (msg.type === 'blur') {
      const t0 = performance.now();
      const { bitmap, opts } = msg;
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(bitmap, 0, 0); bitmap.close();
      const src = cv.matFromImageData(ctx.getImageData(0, 0, canvas.width, canvas.height));
      let faces;
      try {
        faces = blurFaces(cv, src, classifier, opts);
        ctx.putImageData(new ImageData(new Uint8ClampedArray(src.data), src.cols, src.rows), 0, 0);
      } finally { src.delete(); }
      const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 });
      self.postMessage({ type: 'done', id: msg.id, blob, faces, ms: performance.now() - t0 });
    }
  } catch (err) {
    const text = typeof err === 'number' && self.cv?.exceptionFromPtr ? self.cv.exceptionFromPtr(err).msg : String(err?.message ?? err);
    self.postMessage({ type: 'error', id: msg.id, error: text });
  }
};
```

Main-thread client with a **watchdog**. The watchdog is what turns "page hangs forever" into a
recoverable error:

```js
class CvClient {
  constructor(url) { this.url = url; this.pending = new Map(); this.seq = 0; this.spawn(); }
  spawn() {
    this.worker = new Worker(this.url);
    this.worker.onmessage = (e) => this.onMsg(e.data);
    this.worker.onerror = (e) => this.failAll(new Error(`Worker error: ${e.message}`));
    this.worker.onmessageerror = () => this.failAll(new Error('Worker message could not be deserialized'));
    this.ready = this.call({ type: 'init' }, [], 90_000);     // first load can be slow on 3G
  }
  call(msg, transfer = [], timeoutMs = 30_000) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.restart(); reject(new Error('Worker timed out — restarted')); }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      this.worker.postMessage({ ...msg, id }, transfer);
    });
  }
  onMsg(m) {
    if (m.type === 'fatal') return this.restart(new Error(m.error));
    const p = this.pending.get(m.id); if (!p) return;
    clearTimeout(p.timer); this.pending.delete(m.id);
    m.type === 'error' ? p.reject(new Error(m.error)) : p.resolve(m);
  }
  failAll(err) { for (const [, p] of this.pending) { clearTimeout(p.timer); p.reject(err); } this.pending.clear(); }
  restart(err = new Error('Worker restarted')) { this.worker.terminate(); this.failAll(err); this.spawn(); }
  async blur(file, opts) {
    await this.ready;
    const bitmap = await createImageBitmap(file);
    return this.call({ type: 'blur', bitmap, opts }, [bitmap]);   // transfer, don't copy
  }
}
```

Design notes:
- **One worker, one job at a time**: queue requests. Wasm memory is per-worker. Several workers
  means several copies of the 128 MB+ heap and several 10 MB compiles.
- Terminating the worker is the **only** way to stop a running `detectMultiScale`. JS cannot
  interrupt a Wasm call. The watchdog therefore restarts the worker. Restarting costs a reload of
  opencv.js (the HTTP cache makes this fast) and the cascade (from the IndexedDB cache).
- **Transfer, don't clone**: pass `ImageBitmap`s and `ArrayBuffer`s in the transfer list. A 12 MP
  RGBA buffer is 46 MiB, and copying it twice per photo is wasted time and memory.
- Use `bitmap.close()` and `URL.revokeObjectURL()` to release decoded images and object URLs promptly.
- Browser support: `OffscreenCanvas` 2D and `convertToBlob` are in all current evergreen
  browsers (Safari since 16.4). If they are missing, fall back to posting the RGBA `ArrayBuffer` back
  and encoding with a normal `<canvas>.toBlob()` on the main thread.
- Show progress (`{type:'progress'}` messages between steps) so the UI never looks frozen.

---

## 4. Checklist

- [ ] Use the single-file `opencv.js` (Wasm embedded). Separate `.wasm` only if self-built, and then serve it as `application/wasm`.
- [ ] Load OpenCV in a **classic** dedicated worker with `importScripts`. Resolve the `cv` promise. Report `ready`, `error` and `fatal`.
- [ ] Hook `Module.onAbort`. Convert numeric exceptions with `cv.exceptionFromPtr`.
- [ ] `try/finally` + `.delete()` for every Mat, vector, ROI and classifier. Re-read `mat.data` after allocations.
- [ ] Transfer `ImageBitmap`s and buffers. Encode to Blob in the worker with `OffscreenCanvas.convertToBlob`.
- [ ] Main-thread watchdog with `terminate()` + respawn. Run one job at a time.
- [ ] Downscale for detection to bound runtime and memory (doc 01).
