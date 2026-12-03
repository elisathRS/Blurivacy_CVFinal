# onblocked and versionchange (upgrades with several tabs open)

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB#version_changes_while_a_web_app_is_open_in_another_tab · https://developer.mozilla.org/en-US/docs/Web/API/IDBOpenDBRequest/blocked_event · https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/versionchange_event
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/indexeddb_api/using_indexeddb/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/idbopendbrequest/blocked_event/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/idbdatabase/versionchange_event/index.md

## What the docs say

- "When you call `open()` with a greater version than the actual version of the database, all other open databases must explicitly acknowledge the request before you can start making changes to the database (an `onblocked` event is fired until they are closed or reloaded)."
- `blocked`: "The `blocked` handler is executed when an open connection to a database is blocking a `versionchange` transaction on the same database."
- `versionchange`: "fired when a database structure change (`upgradeneeded` event send on an `IDBOpenDBRequest` or `IDBFactory.deleteDatabase`) was requested elsewhere".
- MDN's example:

```js
db.onversionchange = (event) => {
  db.close();
  console.log("A new version of this page is ready. Please reload or close this tab!");
};
```

"If you don't do this then the upgrade won't happen until the user closes the tab."

## Verified (examples/ex01)

- An old connection that ignores `versionchange` → `blocked` fires and `open(v2)` stays pending (303 ms in the test) until it closes; only then does `upgradeneeded 1→2` run.
- A connection that calls `close()` in `onversionchange` → the next upgrade is not blocked at all.

## For Blurivacy

- Every connection sets `db.onversionchange = () => { db.close(); showReloadBanner(); }`.
- `onblocked` shows "Close other Blurivacy tabs to finish updating." **Do not reject on `blocked`**: the open still succeeds once the other tab closes. Show a message and keep waiting, with a timeout that offers Reset.
- `indexedDB.deleteDatabase()` (our Reset, and DevTools' *Delete database*) goes through the same mechanism and is delayed by open connections too.
