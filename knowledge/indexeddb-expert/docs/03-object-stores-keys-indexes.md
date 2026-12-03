# Object stores, keys and indexes

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB#structuring_the_database · https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/createObjectStore · https://developer.mozilla.org/en-US/docs/Web/API/IDBObjectStore/createIndex
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/indexeddb_api/using_indexeddb/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/idbdatabase/createobjectstore/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/idbobjectstore/createindex/index.md

## What the docs say

- "Object stores are created with a single call to `createObjectStore()`. The method takes a name of the store, and a parameter object. Even though the parameter object is optional, it is very important, because it lets you define important optional properties and refine the type of object store you want to create."
- Key options: a key path (`keyPath`) uses a property of the value as the key; a key generator (`autoIncrement`) generates keys. "Setting up an `autoIncrement` flag when creating the object store would enable the key generator for that object store. By default this flag is not set." "The current number of a key generator is always set to 1 when the object store for that key generator is first created."
- Indexes: "By setting the unique flag when creating the index, the index ensures that no two objects are stored with both having the same value for the index's key path."
- MDN's example: `objectStore.createIndex("name", "name", { unique: false })`, `createIndex("email", "email", { unique: true })`.
- "The 'name' index isn't unique, so there could be more than one entry with the `name` set to 'Donna'. In that case you always get the one with the lowest key value."
- Compound index: "pass an array of property names as the key path", e.g. `createIndex("name_email", ["name", "email"])`.
- Object store keys are always unique: a second `add()` with an existing key fails with `ConstraintError` (`put()` overwrites).

## For Blurivacy (schema v1)

| Store | Key | Indexes |
|---|---|---|
| `photos` | `keyPath: 'id'` (`crypto.randomUUID()`) | `createdAt` |
| `settings` | `keyPath: 'key'` | — |
| `history` | `autoIncrement` | `at`, `photoId` |

- Use `add()` for new photos (a duplicate id is a bug, so let it fail) and `put()` for settings.
- The library grid reads `photos` through the `createdAt` index (`openCursor(null, 'prev')` for newest first).
