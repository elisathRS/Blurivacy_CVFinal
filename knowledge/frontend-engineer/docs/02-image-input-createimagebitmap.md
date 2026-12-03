# Image input: file picker → createImageBitmap

- **Official page:** https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/window/createimagebitmap/index.md

## What the docs say

- Options include `imageOrientation`: "`from-image` — Image oriented according to EXIF orientation metadata, if present (default)." "`flipY` — … and then flipped vertically." "`none` — Image oriented according to image encoding, ignoring any metadata about the orientation (such as EXIF metadata, that might be added to an image to indicate that the camera was turned sideways to capture the image in portrait mode)."
- `premultiplyAlpha`: "One of `none`, `premultiply`, or `default` (default)." Also `resizeWidth`, `resizeHeight`, `resizeQuality`.
- Accepts a `Blob`/`File`, so a file input's `File` can be decoded directly, without an `<img>` or an object URL.

## Verified (examples/ex01)

- A JPEG stored 64×32 with EXIF Orientation 6 decodes to **32×64**, upright (red on top), with `from-image`.
- In this Chromium, `imageOrientation: 'none'` **also** gave 32×64. Behaviour differs from MDN's description, so never rely on `none` to get raw pixels.
- The bitmap transferred to the worker is detached in the page (0×0).

## For Blurivacy

```js
const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
worker.postMessage({ type: 'process', bitmap }, [bitmap]);   // transfer, then the worker calls bitmap.close()
```

- `<input type="file" accept="image/*">` plus drag-and-drop of `File`s. Check `file.type.startsWith('image/')`. HEIC may not decode in every browser: catch the error and show Wren's "can't be opened" copy.
- Detection works on the upright image, so face boxes and the saved result match what the person saw.
