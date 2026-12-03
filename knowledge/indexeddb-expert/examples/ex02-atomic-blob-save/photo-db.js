// Minimal Blurivacy-style data layer: photos (Blob) + history written in ONE transaction.
export const DB_NAME = 'kb-ex02-blurivacy';
export function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      db.createObjectStore('photos', { keyPath: 'id' }).createIndex('createdAt', 'createdAt');
      db.createObjectStore('history', { autoIncrement: true }).createIndex('photoId', 'photoId');
    };
    req.onblocked = () => reject(new Error('blocked: close other tabs'));
    req.onsuccess = () => { req.result.onversionchange = () => req.result.close(); resolve(req.result); };
    req.onerror = () => reject(req.error);
  });
}
const done = (tx) => new Promise((resolve, reject) => {
  tx.oncomplete = resolve;                                   // resolve on complete, not on request success
  tx.onabort = () => reject(tx.error ?? new DOMException('aborted', 'AbortError'));
  // Do NOT call event.preventDefault() in an error handler here: that cancels the abort, and the
  // transaction commits the other writes (verified: it left an orphan history row).
});
// Build everything (Blobs, ids) BEFORE opening the transaction: no foreign awaits inside it.
export async function savePhoto(db, { id, blob, faces }) {
  const tx = db.transaction(['photos', 'history'], 'readwrite');
  tx.objectStore('photos').add({ id, createdAt: Date.now(), blob, size: blob.size, mime: blob.type, faces });
  tx.objectStore('history').add({ at: Date.now(), action: 'save', photoId: id, faceCount: faces.length });
  return done(tx);
}
export async function listPhotos(db) {
  const tx = db.transaction('photos');
  const req = tx.objectStore('photos').index('createdAt').getAll();
  await done(tx);
  return req.result;
}
export async function count(db, store) {
  const tx = db.transaction(store); const req = tx.objectStore(store).count(); await done(tx); return req.result;
}
