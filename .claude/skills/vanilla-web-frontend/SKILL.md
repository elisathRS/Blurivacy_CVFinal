---
name: vanilla-web-frontend
description: "Build the Blurivacy front end in plain HTML, CSS and ES modules with no framework and no build step, deployable as static files. Use for app structure, components, DOM code, and project file layout."
---

# Vanilla web front end (no build step)

Layout (Netlify publish directory `public/`):
```
public/index.html            single page, <script type="module" src="/js/app.js">
public/css/tokens.css app.css
public/js/app.js             bootstrap + routing between views (hash or simple state)
public/js/cv-client.js       worker client (watchdog, queue)
public/js/db.js              IndexedDB helpers (photos/settings/history)
public/js/ui/*.js            small view modules: upload, camera, review, library, settings
public/cv-worker.js          CLASSIC worker (importScripts opencv.js)
public/vendor/opencv/4.13.0/opencv.js
public/models/opencv-4.13.0/haarcascade_frontalface_default.xml
```

Rules:
- ES modules on the main thread. The worker is classic. No bundler, no npm runtime dependencies, no CDN scripts.
- Use `<template>` and small render functions. Keep state in one plain object, and re-render views from it.
- Revoke object URLs and close bitmaps. Remove listeners when views unmount.
- Responsive from 360 px to desktop with CSS grid and container queries, plus a `viewport` meta tag.
- No third-party analytics, fonts or trackers: the privacy promise.
- Use `addEventListener('pagehide')` to stop the camera. Never save on `unload`.
- JSDoc types on public functions. Use `const`/`let`, `async`/`await`, and early returns.
