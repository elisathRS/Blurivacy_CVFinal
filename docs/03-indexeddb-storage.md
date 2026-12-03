# 03 — IndexedDB: blurred photo library, settings, history, cascade cache, versions, transactions, limits

> Topic (3) of the research brief. Sources: MDN *IndexedDB API*, *Using IndexedDB*,
> `IDBDatabase.transaction()`, `IDBTransaction.commit()`, *Storage quotas and eviction criteria*,
> `StorageManager.persist()/estimate()` (read from the `mdn/content` repository). Schema and code are
> design proposals for this app built on those docs.

---

## 1. Why IndexedDB

MDN: "IndexedDB is a low-level API for client-side storage of significant amounts of structured
data, **including files/blobs**." "Any objects supported by the structured clone algorithm can be
stored." Basic terminology: "Blobs and files can be stored."

`localStorage` is not an option: MDN says Web Storage is "limited to 10 MiB of data maximum on all
browsers" (5 MiB local + 5 MiB session), it stores strings only, and it is synchronous. One blurred
12 MP JPEG is 2–5 MB.

Other key facts:
- **Asynchronous**: "Operations performed using IndexedDB are done asynchronously, so as not to block applications."
- **Same-origin**: data belongs to the origin (`https://<site>.netlify.app`). A Netlify **deploy preview URL is a different origin** and has its own, empty library.
- **Available in workers** (`WorkerGlobalScope.indexedDB`).
- **Private / Incognito**: "IndexedDB storage in browsers' privacy modes only lasts in-memory until the incognito session is closed." The library will be gone after the window closes. That is expected behaviour, not a bug.

---

## 2. Proposed schema (`blurivacy`, version 1)

| Object store | Key | Indexes | Value shape |
|---|---|---|---|
| `photos` | `keyPath: 'id'` (`crypto.randomUUID()`) | `createdAt` | `{ id, createdAt, name, mime, width, height, size, blob: Blob /* blurred */, thumb: Blob, faces: [{x,y,width,height,source:'auto'|'manual'}], params: {scaleFactor,minNeighbors,kernel,padding}, source: 'upload'|'webcam' }` |
| `settings` | `keyPath: 'key'` | — | `{ key: 'detection', value: {...} }`, `{ key: 'ui', value: {...} }` |
| `history` | `autoIncrement: true` | `at`, `photoId` | `{ at, action: 'blur'|'delete'|'clear'|'error', photoId?, faceCount?, ms?, error? }` |
| `assets` | `keyPath: 'name'` | — | `{ name: 'haarcascade_frontalface_default.xml', version: '4.13.0', bytes: ArrayBuffer, size, savedAt }` |

Design decisions:
- **Do not store the un-blurred original by default.** This is a privacy app, and keeping originals
  defeats its purpose. If an "edit later" feature needs them, make it opt-in and visible.
- Store a small **thumbnail Blob** (for example 320 px JPEG) for the library grid, so listing the
  library doesn't decode 20 full-size photos.
- Store **Blobs**, not data-URLs or base64. Base64 is 33 % larger and costs CPU. Use `URL.createObjectURL(blob)`
  to display a Blob, and `URL.revokeObjectURL` when the `<img>` goes away.
- Store detection rectangles and parameters. This makes the history meaningful and lets a "re-blur
  with stronger kernel" feature work (if originals are kept).
- **Cascade XML cache in `assets`** (≈908 KiB as an ArrayBuffer), keyed by name and versioned. A new
  OpenCV version means a new `version` field, so a stale file is re-fetched (doc 01 §4).

---

## 3. Opening the database: versions, upgrades, blocking

Facts from *Using IndexedDB*:
- `indexedDB.open(name, version)` returns an `IDBOpenDBRequest`. "If the database doesn't already exist,
  it is created by the open operation, then an `onupgradeneeded` event is triggered and you create
  the database schema in the handler."
- "Version numbers are integers [...] values of 2.1 and 2.4 are both rounded to 2."
- **Only** a `versionchange` transaction (inside `onupgradeneeded`) can create or delete object stores
  and indexes. "If you need to change an existing object store (e.g., to change the keyPath), then
  you must delete the old object store and create it again [...] this will delete the information
  in the object store!"
- Opening with a **lower** version than on disk fails with `VersionError` ("VER_ERR [...] must always be
  handled"). This happens when a user has a newer tab or deploy cached and then loads an old one.
- **Multi-tab upgrades**: "When you call `open()` with a greater version than the actual version of
  the database, all other open databases must explicitly acknowledge the request before you can
  start making changes [...] (an `onblocked` event is fired until they are closed or reloaded)."
  Old tabs must listen to `versionchange` and `db.close()`. "If you don't do this then the upgrade
  won't happen until the user closes the tab."
- On browser shutdown or disk loss, transactions abort and the connection gets a `close` event
  (`db.onclose`).

### Reference `openDb()`

```js
const DB_NAME = 'blurivacy';
const DB_VERSION = 1;

export function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = (e) => {
      const db = req.result;
      const tx = req.transaction;                  // the versionchange transaction
      // Fall-through migrations: each step runs once, in order.
      switch (e.oldVersion) {
        case 0: {
          const photos = db.createObjectStore('photos', { keyPath: 'id' });
          photos.createIndex('createdAt', 'createdAt');
          db.createObjectStore('settings', { keyPath: 'key' });
          const history = db.createObjectStore('history', { autoIncrement: true });
          history.createIndex('at', 'at');
          history.createIndex('photoId', 'photoId');
          db.createObjectStore('assets', { keyPath: 'name' });
        }
        // case 1: tx.objectStore('photos').createIndex('faceCount', 'faceCount');   // future v2
        // case 2: ...
      }
    };

    req.onblocked = () => {
      // Another tab still has an older version open and did not close it.
      reject(Object.assign(new Error('Database upgrade blocked: close other Blurivacy tabs and reload.'), { name: 'BlockedError' }));
    };

    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {                 // a NEWER tab wants to upgrade (or delete): let it
        db.close();
        showBanner('A new version of Blurivacy is available — please reload this tab.');
      };
      db.onclose = () => showBanner('Storage connection closed unexpectedly — reload the page.');
      resolve(db);
    };

    req.onerror = () => {
      const err = req.error;                       // VersionError, UnknownError, InvalidStateError…
      reject(err);
    };
  });
}
```

Rules for the team:
1. **Never** decrement `DB_VERSION`. Every schema change: bump it by 1 and add a `case` to the switch.
2. Always install `onversionchange → db.close()`, so one stale tab can't block everyone (doc 05).
3. Treat `onblocked` as a UI state ("close other tabs") with a retry button, not a silent wait.
4. Open **one connection per context** (page or worker) and reuse it.

---

## 4. Transactions: the rules that bite

From *Using IndexedDB* and the `IDBDatabase.transaction()` / `IDBTransaction.commit()` references:

- Modes: `readonly` (default), `readwrite`, `versionchange`. "You can concurrently run multiple
  readonly transactions with overlapping scopes, but you can have only one readwrite transaction
  for an object store."
- Scope: list only the stores you need. "Passing an empty array will throw an exception."
- **Auto-commit / lifetime**: "Transactions are tied very closely to the event loop. If you make a
  transaction and return to the event loop without using it then the transaction will become
  inactive. [...] As long as there are pending requests the transaction remains active." The error
  you get otherwise is `TransactionInactiveError`.
  → **Never `await` a non-IndexedDB promise** (`fetch`, `canvas.convertToBlob`, `crypto.subtle`, the worker)
  in the middle of a transaction. **Prepare the Blob and thumbnail first, then open the transaction.**
- "a transaction will automatically commit when all outstanding requests have been satisfied";
  `tx.commit()` can start the commit early.
- Errors: "the default behavior of an error is to abort the transaction in which it occurred" and the
  whole transaction is rolled back. Events: `complete`, `error`, `abort`.
- **Wait for `complete`**, not the request's `success`, before telling the user "Saved". The data
  is only committed at `complete`.
- `durability`: `'strict'` | `'relaxed'` | `'default'` (option of `db.transaction`). The default is fine here.
- Atomicity: do related writes (photo + history entry) in **one** transaction. MDN's shutdown section
  warns about splitting clear and write across two transactions.
- Do not rely on `unload`/`beforeunload` to save. "There is no way to guarantee that IndexedDB
  transactions will complete" at shutdown.

### Helpers

```js
const reqP = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const txDone = (tx) => new Promise((res, rej) => {
  tx.oncomplete = () => res();
  tx.onabort = () => rej(tx.error ?? new DOMException('Transaction aborted', 'AbortError'));
  tx.onerror = () => {};             // let it bubble to abort; tx.error holds the cause
});

// Save one blurred photo + a history entry atomically
export async function savePhoto(db, { blob, thumb, width, height, faces, params, name, source }) {
  const record = { id: crypto.randomUUID(), createdAt: Date.now(), name, mime: blob.type,
                   width, height, size: blob.size, blob, thumb, faces, params, source };
  const tx = db.transaction(['photos', 'history'], 'readwrite');
  tx.objectStore('photos').add(record);
  tx.objectStore('history').add({ at: record.createdAt, action: 'blur', photoId: record.id, faceCount: faces.length });
  await txDone(tx);                  // throws QuotaExceededError here if storage is full
  return record.id;
}

// Newest-first page of the library (thumbnails only, via cursor on the index)
export async function listPhotos(db, { limit = 30 } = {}) {
  const tx = db.transaction('photos');
  const out = [];
  await new Promise((res, rej) => {
    const cur = tx.objectStore('photos').index('createdAt').openCursor(null, 'prev');
    cur.onsuccess = () => {
      const c = cur.result;
      if (!c || out.length >= limit) return res();
      const { id, createdAt, name, thumb, faces, width, height } = c.value;
      out.push({ id, createdAt, name, thumb, faceCount: faces.length, width, height });
      c.continue();
    };
    cur.onerror = () => rej(cur.error);
  });
  return out;
}

export const getPhoto    = (db, id) => reqP(db.transaction('photos').objectStore('photos').get(id));
export async function deletePhoto(db, id) {
  const tx = db.transaction(['photos', 'history'], 'readwrite');
  tx.objectStore('photos').delete(id);
  tx.objectStore('history').add({ at: Date.now(), action: 'delete', photoId: id });
  await txDone(tx);
}
export const getSetting  = async (db, key, fallback) => (await reqP(db.transaction('settings').objectStore('settings').get(key)))?.value ?? fallback;
export async function setSetting(db, key, value) {
  const tx = db.transaction('settings', 'readwrite');
  tx.objectStore('settings').put({ key, value });
  await txDone(tx);
}
```

Libraries: the small promise wrapper **`idb`** (by Jake Archibald, linked from MDN's "Libraries" list) gives
the same result with less code. It is optional, and the raw API above is fine for a course project.

### Persistence check (the requirement "still there after a page refresh")

On startup: `openDb()` → `listPhotos()` → render the grid. Because the records are in IndexedDB, a
refresh, closing the tab, or a browser restart keeps them. They are removed only if the user clears
site data, the browser evicts the origin (§5), or the window is private.

---

## 5. Storage limits, quota errors and eviction

From MDN *Storage quotas and eviction criteria*:

**Quota per origin (IndexedDB + Cache API + OPFS together):**

| Browser | Best-effort (default) | Persistent |
|---|---|---|
| Chrome / Edge (Chromium) | up to **60 % of total disk** | same 60 % |
| Firefox | smaller of **10 % of disk** or **10 GiB** (group limit per site) | up to 50 % of disk, max 8 TiB |
| Safari (macOS 14 / iOS 17+) | ~**60 % of disk** for browser apps; ~15 % for embedded WebViews | — |
| Older Safari | 1 GiB, then a prompt | — |

"It might not actually be possible for the origin to reach its quota because it is calculated based
on the hard drive **total** size, not the currently available disk space."

**When full:** "Attempting to store more than an origin's quota using IndexedDB [...] fails with a
`QuotaExceededError` exception. Web developers should wrap JavaScript that writes to browser storage
within try...catch blocks. Freeing up space by deleting data before storing new data is also
recommended." In IndexedDB the error arrives as the transaction's **abort** with
`tx.error.name === 'QuotaExceededError'`. Show "Library full — delete some photos" instead of failing
silently.

**Eviction:**
- Default storage is **best-effort**: it "persists as long as the origin is below its quota, the device
  has enough storage space, and the user doesn't choose to delete the data".
- Under storage pressure, browsers evict whole origins in **LRU** order. "All of its data, not parts of
  it, is deleted at the same time."
- **Safari** proactively deletes script-created data (IndexedDB included) when "an origin has no user
  interaction [...] in the last **seven days** of browser use" (with tracking prevention on). For a
  Safari demo the library can vanish after a week of non-use.
- **Persistent storage** opts out of automatic eviction: `navigator.storage.persist()`. "Firefox [...] the
  user is notified with a UI popup"; "Safari and most Chromium-based browsers [...] automatically
  approve or deny the request based on the user's history of interaction with the site".

```js
async function storageStatus() {
  const { usage, quota } = await navigator.storage.estimate();        // estimates only (padded)
  const persisted = await navigator.storage.persisted?.();
  return { usageMB: usage / 2**20, quotaMB: quota / 2**20, persisted };
}
// Ask once, after the user saved their first photo (user engagement raises approval odds in Chromium):
if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist();
```

Show `usage / quota` in a settings panel, plus a **"Delete all photos"** button (one `readwrite`
transaction: `photos.clear()` + `history.add({action:'clear'})`) and a **"Reset app"** button
(doc 05 §4).

Sizing: ~3 MB per blurred 12 MP JPEG at quality 0.9, plus a ~30 KB thumbnail. 1,000 photos ≈ 3 GB,
which fits the quota on any modern desktop. Downscaling stored output to, for example, ≤ 2560 px cuts this by about 4×.

---

## 6. Checklist

- [ ] `openDb()` with integer `DB_VERSION`, fall-through `switch(oldVersion)` migrations, `onblocked`, `onversionchange → close()`, `VersionError` handling.
- [ ] Stores: `photos` (Blob + thumb + faces + params), `settings`, `history`, `assets` (cascade XML, versioned).
- [ ] No un-blurred originals stored by default.
- [ ] Build Blobs **before** opening a transaction. Await `complete`. Photo + history in one transaction.
- [ ] Handle `QuotaExceededError` (transaction abort). Show `navigator.storage.estimate()`. Request `persist()`.
- [ ] Revoke object URLs. Paginate the library with a cursor on `createdAt`.
