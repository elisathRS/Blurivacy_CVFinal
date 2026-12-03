---
name: image-input-and-camera
description: "Get photos into the app \u2014 file upload, drag and drop, createImageBitmap, EXIF orientation, webcam capture with getUserMedia, and stopping the camera. Use for any input UI or camera code."
---

# Image input and camera

Upload:
- `<input type="file" accept="image/*">`, plus drag and drop.
- Decode with `createImageBitmap(file)`. It runs off the main thread, honours EXIF orientation by default in current browsers, and is **transferable** to the worker: `postMessage(msg, [bitmap])`.
- Reject non-images, and warn above about 50 MP.

Webcam:
```js
const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
video.srcObject = stream; await video.play();               // wait for 'canplay' before capturing
const bitmap = await createImageBitmap(video);              // one still frame
stream.getVideoTracks().forEach((t) => t.stop());           // always stop when done or on page hide
```
- Needs a **secure context** (HTTPS on Netlify, or localhost).
- Handle these errors: `NotAllowedError` (permission denied), `NotFoundError` (no camera), `NotReadableError` (camera in use). Show `err.name` with a fix-it hint.
- Only ask for the camera when the user taps the camera button. Never on page load.

Privacy:
- Images never leave the device. No `fetch` or upload of image data anywhere.
- Re-encoding through a canvas (`convertToBlob` or `toBlob`) produces a JPEG **without EXIF metadata** (GPS, device). Keep it that way.

Release memory: call `bitmap.close()` after drawing, and `URL.revokeObjectURL()` for every object URL.
