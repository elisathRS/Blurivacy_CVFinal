---
name: indexeddb-schema-and-migrations
description: "The Blurivacy IndexedDB schema (photos, settings, history) and how to open, version and migrate it safely across tabs. Use when creating or changing object stores/indexes, bumping DB_VERSION, or fixing blocked/VersionError opens."
---

# IndexedDB schema and migrations

Database `blurivacy`, `DB_VERSION = 1`. **The Haar XML is NOT in IndexedDB**: it lives in the Cache API (skill `cache-api-asset-caching`).

| Store | Key | Indexes | Value |
|---|---|---|---|
| `photos` | `keyPath:'id'` (`crypto.randomUUID()`) | `createdAt` | `{id, createdAt, name, mime, width, height, size, blob, thumb, faces:[{x,y,width,height,source}], params, source:'upload'|'webcam'}` |
| `settings` | `keyPath:'key'` | — | `{key, value}` |
| `history` | `autoIncrement` | `at`, `photoId` | `{at, action:'blur'|'delete'|'clear'|'error', photoId?, faceCount?, ms?, error?}` |

**Never store the un-blurred original** unless the user explicitly opts in.

Open with fall-through migrations:
```js
const req = indexedDB.open('blurivacy', DB_VERSION);
req.onupgradeneeded = (e) => { const db = req.result; switch (e.oldVersion) {
  case 0: { const p = db.createObjectStore('photos', { keyPath: 'id' }); p.createIndex('createdAt', 'createdAt');
            db.createObjectStore('settings', { keyPath: 'key' });
            const h = db.createObjectStore('history', { autoIncrement: true }); h.createIndex('at', 'at'); h.createIndex('photoId', 'photoId'); }
  // case 1: future v2 changes via req.transaction.objectStore(...)
}};
req.onblocked = () => /* banner: close other tabs, reject with BlockedError */;
req.onsuccess = () => { const db = req.result; db.onversionchange = () => { db.close(); /* banner: reload */ }; db.onclose = () => /* banner */; };
req.onerror = () => /* VersionError → offer reset */;
```

Rules:
- Versions are integers. **Never decrement** one. One `case` per version step.
- Changing a `keyPath` means delete and recreate the store, which loses data. Migrate by copying first.
- Use one connection per context, and reuse it.

Details: `docs/03-indexeddb-storage.md` §2–3. Ignore its `assets` store, which is superseded by the Cache API.
