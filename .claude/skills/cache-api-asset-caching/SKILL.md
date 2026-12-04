---
name: cache-api-asset-caching
description: "Cache the Haar Cascade XML in the Cache API (versioned cache name, cache-first with validation, cleanup of old versions). Use when loading or caching the face model, upgrading OpenCV/model versions, or debugging a stale or corrupt cached model."
---

# Cache API for the Haar Cascade XML

Project decision: the Haar XML is cached with the **Cache API**, not IndexedDB. The Cache API is available on `window` and in workers as `self.caches`, and needs a secure context.

```js
const MODEL_CACHE = 'blurivacy-models-opencv-4.13.0';            // version in the name
const CASCADE_URL = '/models/opencv-4.13.0/haarcascade_frontalface_default.xml';

async function getCascadeBytes() {
  const cache = await caches.open(MODEL_CACHE);
  const hit = await cache.match(CASCADE_URL);
  if (hit) {
    const buf = await hit.arrayBuffer();
    if (isCascade(buf)) return new Uint8Array(buf);
    await cache.delete(CASCADE_URL);                               // corrupt entry: drop it and re-fetch
  }
  const res = await fetch(CASCADE_URL);
  if (!res.ok) throw new Error(`Cascade HTTP ${res.status}`);
  const buf = await res.arrayBuffer();
  if (!isCascade(buf)) throw new Error('Cascade response is not OpenCV XML (HTML fallback?)');
  await cache.put(CASCADE_URL, new Response(buf, { headers: { 'Content-Type': 'application/xml' } }));
  return new Uint8Array(buf);
}
// <opencv_storage> sits at byte 2131 of haarcascade_frontalface_default.xml (after a long licence comment),
// so scan 4096 bytes, and reject an HTML fallback page served with 200 (verified).
const isCascade = (buf) => {
  const head = new TextDecoder().decode(buf.slice(0, 4096));
  return head.includes('<opencv_storage>') && !/<html|<!doctype html/i.test(head);
};

async function pruneOldModelCaches() {
  for (const k of await caches.keys())
    if (k.startsWith('blurivacy-models-') && k !== MODEL_CACHE) await caches.delete(k);
}
```

Rules:
- **Only cache after validation**, so a 404 page or an HTML fallback is never cached.
- Upgrading OpenCV or the model means a new path **and** a new cache name, then `pruneOldModelCaches()`.
- `put` can throw `QuotaExceededError`. Catch it and continue with the network copy.
- The Cache API is separate from the HTTP cache. Netlify headers (`immutable`) still speed up the first fetch, but they don't replace this cache.
- DevTools: Application → **Cache storage** → `blurivacy-models-…` → inspect or delete the entry.
- Don't put `opencv.js` in the Cache API without a service worker plan: the HTTP cache already holds it.
