# Image metadata (EXIF, GPS)

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap · https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas/convertToBlob · Exif standard (CIPA DC-008), https://www.cipa.jp/std/documents/e/DC-008-2012_E.pdf (not readable from the sandbox; the tag numbers used here, Orientation 0x0112 and GPS IFD pointer 0x8825, are the ones Pillow writes)
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/window/createimagebitmap/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/offscreencanvas/converttoblob/index.md

## What the docs say

- `createImageBitmap` `imageOrientation: 'from-image'`: "Image oriented according to EXIF orientation metadata, if present (default)."
- `convertToBlob()` "creates a Blob object representing the image contained in the canvas". A canvas holds pixels only, so the encoder writes a fresh file from pixels.

## Verified (examples/ex01)

| | Segments | GPS | Camera make |
|---|---|---|---|
| Camera file (fixture) | APP0 JFIF, **APP1 Exif**, … | yes | "ExampleCam" |
| After canvas re-encode | APP0 JFIF, APP2 (ICC colour profile), … | no | no |

Orientation is applied to the pixels first (32×64 upright), so dropping EXIF loses nothing visible.

## For Blurivacy

- Everything saved goes through the canvas encoder, so the library holds **no EXIF, GPS or camera data**. Never store or export the original `File`.
- An "export/share" feature must share the stored (re-encoded) Blob, never the original file.
