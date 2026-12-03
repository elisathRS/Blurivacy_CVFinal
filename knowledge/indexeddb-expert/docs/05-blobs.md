# Storing Blobs

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API · https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Basic_Terminology · https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL_static
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/indexeddb_api/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/indexeddb_api/basic_terminology/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/url/createobjecturl_static/index.md

## What the docs say

- "IndexedDB is a low-level API for client-side storage of significant amounts of structured data, including files/blobs."
- Basic terminology, values: "Blobs and files can be stored, cf. specification." Values are copied with the structured clone algorithm.
- `URL.createObjectURL()` "creates a string containing a blob URL pointing to the object given in the parameter." "To release an object URL, call `revokeObjectURL()`."

## Verified (examples/ex02)

- A JPEG `Blob` from `OffscreenCanvas.convertToBlob` stored as a field of the photo record is still a `Blob` after a page reload, with the same `type` and `size`, and decodes with `createImageBitmap`.

## For Blurivacy

- Store the **blurred** JPEG Blob and a small thumbnail Blob directly in the record. No base64 (+33 %) and no ArrayBuffer conversion. **Never store the original.**
- Grid: `img.src = URL.createObjectURL(record.thumb)`; revoke when the tile is removed or replaced.
