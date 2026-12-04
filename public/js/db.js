// Blurivacy IndexedDB layer (owner: indexeddb-expert).
// Database "blurivacy": photos (blurred Blob + thumbnail, name, date; never originals), settings, history.
// Rules: integer versions, never decremented; fall-through migrations run only oldVersion+1 … DB_VERSION;
// every connection closes on versionchange; blocked opens/deletes wait (with a callback), they don't fail;
// writes resolve on transaction complete; no foreign await inside a transaction.

export const DB_NAME = 'blurivacy';
export const DB_VERSION = 1;

const MIGRATIONS = {
  1(db) {
    const photos = db.createObjectStore('photos', { keyPath: 'id' });
    photos.createIndex('createdAt', 'createdAt');
    db.createObjectStore('settings', { keyPath: 'key' });
    const history = db.createObjectStore('history', { keyPath: 'seq', autoIncrement: true });
    history.createIndex('at', 'at');
  },
  // 2(db, tx) { … }  ← next schema change goes here; bump DB_VERSION to 2.
};

let dbPromise = null;
const listeners = { blocked: new Set(), versionchange: new Set() };

// on('blocked', fn): another tab holds an old connection; on('versionchange', fn): another tab upgraded or reset.
export function on(type, fn) { listeners[type].add(fn); return () => listeners[type].delete(fn); }
const emit = (type, detail) => listeners[type].forEach((fn) => { try { fn(detail); } catch { /* listener bug */ } });

export function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    let req;
    try { req = indexedDB.open(DB_NAME, DB_VERSION); } catch (e) { reject(e); return; }
    req.onupgradeneeded = (e) => {
      const db = req.result;
      for (let v = e.oldVersion + 1; v <= DB_VERSION; v++) MIGRATIONS[v]?.(db, req.transaction);
    };
    req.onblocked = () => emit('blocked', { op: 'upgrade' });       // keep waiting: it succeeds once the other tab closes
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => { db.close(); dbPromise = null; emit('versionchange', {}); };
      db.onclose = () => { dbPromise = null; };                     // closed by the browser (e.g. storage cleared)
      resolve(db);
    };
    req.onerror = () => {
      dbPromise = null;
      const err = req.error;
      if (err && err.name === 'VersionError') err.message = 'This tab is older than the saved data. Reload the page.';
      reject(err);
    };
  });
  return dbPromise;
}

const done = (tx) => new Promise((resolve, reject) => {
  tx.oncomplete = () => resolve();
  tx.onabort = () => reject(tx.error ?? new DOMException('Transaction aborted', 'AbortError'));
});

const reqResult = (req) => new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });

export function isQuotaError(err) {
  return !!err && (err.name === 'QuotaExceededError' || (err.inner && err.inner.name === 'QuotaExceededError'));
}

// Save one blurred photo and its history row in ONE transaction (both or neither).
// Everything (Blobs, id, dates) is prepared before the transaction opens.
export async function savePhoto({ blob, thumb, name, width, height, faces, strength }) {
  const db = await openDb();
  const id = crypto.randomUUID();
  const createdAt = Date.now();
  const record = {
    id, name: String(name || 'Photo').slice(0, 200), createdAt, blob, thumb,
    mime: blob.type, size: blob.size, width, height, faceCount: faces.length, faces, params: { strength },
  };
  const tx = db.transaction(['photos', 'history'], 'readwrite');
  tx.objectStore('photos').add(record);
  tx.objectStore('history').add({ at: createdAt, action: 'save', photoId: id, name: record.name, faceCount: faces.length });
  await done(tx);
  return record;
}

// Newest first.
export async function listPhotos() {
  const db = await openDb();
  const tx = db.transaction('photos');
  const req = tx.objectStore('photos').index('createdAt').getAll();
  await done(tx);
  return req.result.reverse();
}

export async function getPhoto(id) {
  const db = await openDb();
  const tx = db.transaction('photos');
  const req = tx.objectStore('photos').get(id);
  await done(tx);
  return req.result;
}

export async function deletePhoto(id, name = '') {
  const db = await openDb();
  const tx = db.transaction(['photos', 'history'], 'readwrite');
  tx.objectStore('photos').delete(id);
  tx.objectStore('history').add({ at: Date.now(), action: 'delete', photoId: id, name });
  await done(tx);
}

export async function countPhotos() {
  const db = await openDb();
  return reqResult(db.transaction('photos').objectStore('photos').count());
}

export async function getSetting(key, fallback) {
  const db = await openDb();
  const row = await reqResult(db.transaction('settings').objectStore('settings').get(key));
  return row ? row.value : fallback;
}

export async function setSetting(key, value) {
  const db = await openDb();
  const tx = db.transaction('settings', 'readwrite');
  tx.objectStore('settings').put({ key, value });
  await done(tx);
}

export async function logHistory(action, detail = {}) {
  const db = await openDb();
  const tx = db.transaction('history', 'readwrite');
  tx.objectStore('history').add({ at: Date.now(), action, ...detail });
  await done(tx);
}

export async function listHistory(limit = 20) {
  const db = await openDb();
  const tx = db.transaction('history');
  const out = [];
  const req = tx.objectStore('history').index('at').openCursor(null, 'prev');
  req.onsuccess = () => { const c = req.result; if (c && out.length < limit) { out.push(c.value); c.continue(); } };
  await done(tx);
  return out;
}

// Delete the whole database. Our own connection is closed first; other tabs close on versionchange.
// If an old tab ignores versionchange, onBlocked is called and the delete completes once it closes.
export async function deleteDatabase({ onBlocked } = {}) {
  if (dbPromise) {
    // Close our connection if it is open; don't wait on an open that is itself blocked.
    const db = await Promise.race([dbPromise.catch(() => null), new Promise((r) => setTimeout(() => r(null), 500))]);
    db?.close();
    dbPromise = null;
  }
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => { emit('blocked', { op: 'delete' }); onBlocked?.(); };
  });
}

export async function storageEstimate() {
  if (!navigator.storage?.estimate) return null;
  try { return await navigator.storage.estimate(); } catch { return null; }
}

// Ask the browser not to evict the library under storage pressure (granted silently or not at all).
export async function requestPersistence() {
  if (!navigator.storage?.persist) return false;
  try { return (await navigator.storage.persisted()) || (await navigator.storage.persist()); } catch { return false; }
}
