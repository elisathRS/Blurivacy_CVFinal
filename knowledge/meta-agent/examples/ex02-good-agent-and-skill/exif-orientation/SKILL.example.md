---
name: exif-orientation
description: "Make photos appear upright before face detection — createImageBitmap applies EXIF orientation by default, and the canvas re-encode then drops the EXIF block. Use when photos appear sideways, boxes land in the wrong place, or EXIF handling is changed."
when_to_use: "Triggers: rotated photo, sideways image, wrong face box position, imageOrientation, EXIF."
---

# EXIF orientation

1. Decode with `createImageBitmap(file)` (default `imageOrientation: 'from-image'`), so pixels are upright.
2. Detect and blur on those pixels. Boxes then match what the user sees.
3. Encode with `OffscreenCanvas.convertToBlob({ type: 'image/jpeg' })`. The re-encode writes no EXIF,
   so the saved photo needs no Orientation tag and carries no GPS data.

Verified in `knowledge/privacy-security-reviewer/examples/ex01-exif-stripped` (fixture: Orientation 6 + GPS).
Do not rely on `imageOrientation: 'none'`: Chromium still applied EXIF in our test
(`knowledge/frontend-engineer/docs/`).
