// Haar cascade XML in the Cache API (owner: indexeddb-expert).
// Versioned cache name, cache-first, validate before caching and after reading, delete old versions.
export const MODEL_CACHE = 'blurivacy-models-opencv-4.13.0';
export const MODEL_URL = new URL('../models/opencv-4.13.0/haarcascade_frontalface_default.xml', import.meta.url).href;

// <opencv_storage> starts at byte 2131 of the real file (after a licence comment): scan 4 KiB, reject HTML.
export function isCascade(buf) {
  const head = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(4096, buf.byteLength)));
  return head.includes('<opencv_storage>') && !/<html|<!doctype html/i.test(head);
}

const hasCaches = () => typeof caches !== 'undefined';

// Returns { buf: ArrayBuffer, from: 'cache' | 'network' }.
export async function getModel({ url = MODEL_URL, timeoutMs = 15000 } = {}) {
  let cache = null;
  if (hasCaches()) {
    try { cache = await caches.open(MODEL_CACHE); } catch { cache = null; }   // e.g. some private modes
  }
  if (cache) {
    const hit = await cache.match(url);
    if (hit) {
      const buf = await hit.arrayBuffer();
      if (isCascade(buf)) return { buf, from: 'cache' };
      await cache.delete(url);                      // corrupt entry: drop it and refetch
    }
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  let res;
  try {
    res = await fetch(url, { signal: ctrl.signal, cache: 'no-cache' });
  } catch (e) {
    throw new Error(ctrl.signal.aborted ? `face detector download timed out after ${timeoutMs} ms` : `face detector download failed: ${e.message}`);
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new Error(`face detector HTTP ${res.status}`);
  const buf = await res.clone().arrayBuffer();
  if (!isCascade(buf)) throw new Error('the face detector file is not an OpenCV cascade (HTML or truncated?)');
  if (cache) {
    try { await cache.put(url, res); } catch { /* quota: run without caching */ }
  }
  return { buf, from: 'network' };
}

// After an upgrade (e.g. opencv-4.14.0), remove caches of older model versions.
export async function deleteOldModelCaches() {
  if (!hasCaches()) return [];
  const removed = [];
  for (const k of await caches.keys()) {
    if (k.startsWith('blurivacy-models-') && k !== MODEL_CACHE) { await caches.delete(k); removed.push(k); }
  }
  return removed;
}

// Used by Reset app data: delete every Blurivacy cache.
export async function deleteAllModelCaches() {
  if (!hasCaches()) return [];
  const removed = [];
  for (const k of await caches.keys()) if (k.startsWith('blurivacy-')) { await caches.delete(k); removed.push(k); }
  return removed;
}
