# Web Workers and transferable objects

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers · https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/web_workers_api/using_web_workers/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/web_workers_api/transferable_objects/index.md

## What the docs say

Using Web Workers:

- `importScripts()`: "If the script can't be loaded, `NETWORK_ERROR` is thrown, and subsequent code will not be executed." It "is done synchronously; importScripts() does not return until all the scripts have been loaded and executed."
- Terminating: "If you need to immediately terminate a running worker from the main thread, you can do so by calling the worker's terminate method … **The worker thread is killed immediately.**"
- Errors: "When a runtime error occurs in the worker, its `onerror` event handler is called. It receives an event named `error` which implements the `ErrorEvent` interface."
- Sub-workers "must be hosted within the same origin as the parent page".

Transferable objects:

- "Following a transfer, the original object is no longer usable; it no longer points to the transferred resource, and any attempt to read or write the object will throw an exception."
- "When an ArrayBuffer is transferred between threads, the memory resource that it points to is *literally* moved between contexts in a fast and efficient zero-copy operation."
- "Transferred resources have to be attached to the data object, otherwise they would not be available on the receiving end, because the transferable array only indicates how certain resources should be sent, but does not actually send them (although they would always be detached)."

## Verified in Chromium (examples/ex03)

- `postMessage({buffer}, [buffer])` on a 32 MiB RGBA buffer leaves the sender's `byteLength === 0`; the worker processes it and transfers it back.
- Without the transfer list the buffer is copied, and the sender keeps it.
- A worker stuck in an endless loop is caught by a 1 s watchdog: `terminate()` and respawn, and the next request succeeds.
- An uncaught exception inside the worker fires `error` on the `Worker` object; the client rejects every pending call.

## For Blurivacy

- All OpenCV work runs in one classic dedicated worker (`importScripts('vendor/opencv/4.13.0/opencv.js')`). The page sends `ImageBitmap`s or pixel `ArrayBuffer`s in the transfer list, and the worker transfers result Blobs or buffers back.
- **A running Wasm call cannot be interrupted.** `terminate()` is the only way out, so every request needs a watchdog, and the client must handle `error` and `messageerror`, or the UI spins forever (doc 05, issue D).
- `ex03/worker-client.js` is the reference pattern for `public/js/cv-client.js`.
