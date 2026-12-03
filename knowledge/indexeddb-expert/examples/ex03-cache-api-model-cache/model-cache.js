// Cache API store for the Haar XML: versioned cache name, cache-first, validate before caching and after reading.
export const MODEL_CACHE = 'blurivacy-models-opencv-4.13.0';
// <opencv_storage> starts at byte 2131 in haarcascade_frontalface_default.xml (after a long licence comment),
// so scan the first 4 KiB, and reject HTML (an SPA fallback or error page served with 200).
export function isCascade(buf) {
  const head = new TextDecoder().decode(buf.slice(0, 4096));
  return head.includes('<opencv_storage>') && !/<html|<!doctype html/i.test(head);
}
export async function getModel(url, { fetchImpl = fetch } = {}) {
  const cache = await caches.open(MODEL_CACHE);
  const hit = await cache.match(url);
  if (hit) {
    const buf = await hit.arrayBuffer();
    if (isCascade(buf)) return { buf, from: 'cache' };
    await cache.delete(url);                                 // corrupt entry: drop it and refetch
  }
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`model HTTP ${res.status}`);
  const buf = await res.clone().arrayBuffer();
  if (!isCascade(buf)) throw new Error('model is not an OpenCV cascade (HTML or truncated?)');
  await cache.put(url, res);                                 // only a validated response is cached
  return { buf, from: 'network' };
}
export async function deleteOldModelCaches() {
  const removed = [];
  for (const k of await caches.keys())
    if (k.startsWith('blurivacy-models-') && k !== MODEL_CACHE) { await caches.delete(k); removed.push(k); }
  return removed;
}
