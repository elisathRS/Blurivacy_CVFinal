---
name: performance-profiling
description: "Measure and improve processing speed and responsiveness \u2014 downscaled detection, per-stage timings, DevTools Performance/Memory panels, Task Manager. Use when the app is slow, the UI janks, or to set performance budgets."
---

# Performance profiling

Budgets (mid-range laptop, 12 MP photo):
- Detect + blur + encode in < 1.5 s.
- The main thread never has a long task over 50 ms during processing.
- First load to "ready": < 5 s on cable. Repeat visit: < 1.5 s (opencv.js from the disk cache).

Main levers:
1. **Detect on a downscaled gray image** (longest side ≤ 1024). Detection cost grows with pixel count.
2. `minSize` skips tiny windows. Don't use a `scaleFactor` below 1.05.
3. Keep everything in the worker. Transfer bitmaps and blobs instead of cloning them.
4. Reuse the classifier and its Mats.
5. Make thumbnails in the worker so the library grid never decodes full images.

Measure:
- Time each stage with `performance.now()` (decode, toMat, gray, detect, blur, encode). Post them back in `done.ms` and save them in `history`.
- DevTools **Performance**: record one blur. The Main track must stay idle, and the work shows in the worker track.
- DevTools **Memory** / Chrome **Task Manager** (Shift+Esc): the worker's memory must plateau over 30 runs.
- Network: on a repeat load, opencv.js must come from `(disk cache)`.
