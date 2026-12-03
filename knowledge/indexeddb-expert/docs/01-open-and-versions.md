# open(), versions and onupgradeneeded

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB#opening_a_database · https://developer.mozilla.org/en-US/docs/Web/API/IDBFactory/open · https://developer.mozilla.org/en-US/docs/Web/API/IDBOpenDBRequest/upgradeneeded_event
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/indexeddb_api/using_indexeddb/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/idbopendbrequest/upgradeneeded_event/index.md

## What the docs say

- "The second parameter to the open method is the version of the database. The version of the database determines the database schema — the object stores in the database and their structure. If the database doesn't already exist, it is created by the `open` operation, then an `onupgradeneeded` event is triggered and you create the database schema in the handler for this event."
- "Version numbers are integers, so the values passed are subject to rounding—for example, values of 2.1 and 2.4 are both rounded to 2. Attempting to upgrade between numbers that round to the same integer will not fire an `onupgradeneeded` event."
- "When you create a new database or increase the version number of an existing database … the `onupgradeneeded` event will be triggered." In the new version "the database will already have the object stores from the previous version of the database, so you do not have to create these object stores again."
- "`onupgradeneeded` is the only place where you can alter the structure of the database. In it, you can create and delete object stores and build and remove indices."
- "If the `onupgradeneeded` event exits successfully, the `onsuccess` handler of the open database request will then be triggered."
- "You should also listen for `VersionError` errors to handle the situation where already opened apps may initiate code leading to a new attempt to open the database, but using an outdated version."

## Pattern (verified in examples/ex01)

```js
const STEPS = {                       // one step per version; run oldVersion+1 … newVersion in order
  1: (db) => { /* create photos, settings, history */ },
  2: (db, tx) => tx.objectStore('photos').createIndex('faceCount', 'faceCount'),
};
req.onupgradeneeded = (e) => {
  for (let v = e.oldVersion + 1; v <= e.newVersion; v++) STEPS[v](req.result, req.transaction);
};
```

Existing stores are reached through `req.transaction` (the `versionchange` transaction), not `db.transaction()`.

## For Blurivacy

- `DB_VERSION` is an integer constant; **never decrement it**. A rollback deploy would get `VersionError` on every device that already ran the newer version.
- A step must never run for a version above the target. A plain `switch` with fall-through that always runs every later case is only correct when the code's target equals the newest case (ex01 hit this: an "old tab" at v1 must not run the v2 step).
