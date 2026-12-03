# OffscreenCanvas and encoding Blobs

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas · https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/convertToBlob · https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/offscreencanvas/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/offscreencanvas/converttoblob/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/htmlcanvaselement/toblob/index.md

## What the docs say

- "Rendering operations can also be run inside a worker context, allowing you to run some tasks in a separate thread and avoid heavy work on the main thread." "`OffscreenCanvas` is a transferable object."
- `convertToBlob()` "creates a Blob object representing the image contained in the canvas. The desired file format and image quality may be specified. If the file format is not specified, or if the given format is not supported, then the data will be exported as `image/png`."
- "Browsers are required to support `image/png`; many will support additional formats including `image/jpeg` and `image/webp`."
- `toBlob(callback, type, quality)`: "The default type is `image/png`; that type is also used if the given type isn't supported."

## For Blurivacy

- The worker draws the result on an `OffscreenCanvas` and calls `convertToBlob({ type: 'image/jpeg', quality: 0.9 })`. That Blob is what IndexedDB stores.
- Always pass `type`: the default is PNG (much larger).
- Check `blob.type` after encoding. A browser that can't do the requested type silently returns PNG.
- A canvas re-encode writes **no EXIF**, so location and camera data never reach the library (proved by the privacy reviewer's example).
