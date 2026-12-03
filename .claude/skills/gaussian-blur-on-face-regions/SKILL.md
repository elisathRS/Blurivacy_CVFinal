---
name: gaussian-blur-on-face-regions
description: "Blur detected face rectangles with cv.GaussianBlur on ROIs strongly enough to protect privacy. Use when implementing or reviewing the blur step, kernel sizing, padding, or blur strength."
---

# Gaussian blur on face regions

Signature: `cv.GaussianBlur(src, dst, ksize, sigmaX, sigmaY = 0, borderType = cv.BORDER_DEFAULT)`. `ksize` must be **positive and odd**.

For each face rect in full-resolution coordinates:
1. **Pad** it by 10–25 % of the face width (hairline, ears, chin).
2. **Clamp** it: `x,y ≥ 0`, `x+w ≤ cols`, `y+h ≤ rows`. Skip it if `w` or `h` ≤ 0.
3. `const roi = src.roi(new cv.Rect(x, y, w, h))`. This is a view into `src`, but it still needs `.delete()`.
4. `k = Math.max(3, Math.round(Math.min(w, h) * strength)) | 1` with `strength` 0.3–0.6.
5. `cv.GaussianBlur(roi, tmp, new cv.Size(k, k), 0, 0, cv.BORDER_DEFAULT); tmp.copyTo(roi);`
6. In `finally`, call `tmp.delete(); roi.delete();`.

Privacy rules:
- A weak blur can be partly reversed or still recognized. Default to strong. Optionally **pixelate first**: `cv.resize` down to about 8–12 px, then back up with `INTER_NEAREST`, then blur.
- Blur the **final** boxes, including boxes the user added or adjusted by hand.
- Save the parameters used (kernel, padding, strength) with the photo record.

Details: `docs/01-opencvjs-face-blur-pipeline.md` §5.
