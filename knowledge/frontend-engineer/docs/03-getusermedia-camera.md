# Camera: getUserMedia

- **Official page:** https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/mediadevices/getusermedia/index.md

## What the docs say

- `getUserMedia()` "prompts the user for permission to use a media input which produces a MediaStream".
- "`getUserMedia()` is a powerful feature that can only be used in secure contexts; in insecure contexts, `navigator.mediaDevices` is `undefined`."
- "If the user denies permission, or matching media is not available, then the promise is rejected with `NotAllowedError` or `NotFoundError`."
- `NotAllowedError` is also returned "if Permissions Policy is not configured to allow access to the input source(s)".
- `NotReadableError`: "although the user granted permission to use the matching devices, a hardware error occurred at the operating system, browser, or Web page level which prevented access to the device."
- `OverconstrainedError` "has a `constraint` property whose string value is the name of a constraint which was impossible to meet".
- To switch cameras, "free up the media resources by invoking the 'stop()' method on the track".

## Verified (examples/ex02)

- With Chromium's fake camera: a live track, a 1280×720 frame captured with `createImageBitmap(video)`, and `track.stop()` → `readyState === 'ended'`.
- With `Permissions-Policy: camera=()` → `NotAllowedError`, mapped to "Camera is off for this site. You can still upload a photo."

## For Blurivacy

- Call `getUserMedia` only from the **Take Photo** click (Wren's privacy rule). Map each error name to a plain message; never leave a spinner.
- Always stop every track on capture, cancel, page hide and errors. The camera light must go off.
- Our Netlify header `Permissions-Policy: camera=(self)` must keep `self`, or the camera breaks for everyone.
