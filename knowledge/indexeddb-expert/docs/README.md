# IndexedDB expert — reference notes

From MDN (IndexedDB API, *Using IndexedDB*, the `IDB*` reference pages, Storage quotas, Cache API)
and the Chrome DevTools page *View and change IndexedDB data*. Each note gives the official URL,
then the source file it was read from (MDN: `mdn/content` @ `2d85764`; DevTools:
`GoogleChrome/developer.chrome.com` @ `51dd7dd`, archived Dec 2023).

| Note | Covers |
|---|---|
| [01-open-and-versions.md](01-open-and-versions.md) | `indexedDB.open(name, version)`, integer versions, `onupgradeneeded`, `VersionError` |
| [02-onblocked-and-versionchange.md](02-onblocked-and-versionchange.md) | Upgrades across tabs: `blocked`, `versionchange`, `close()` |
| [03-object-stores-keys-indexes.md](03-object-stores-keys-indexes.md) | `createObjectStore`, `keyPath`, `autoIncrement`, `createIndex`, `unique` |
| [04-transactions.md](04-transactions.md) | Modes, scope, lifetime (inactive), auto-commit, `complete`/`abort`, error handling, durability |
| [05-blobs.md](05-blobs.md) | Storing Blobs/Files, reading them back, object URLs |
| [06-storage-quotas-and-eviction.md](06-storage-quotas-and-eviction.md) | Best-effort vs persistent, quotas per browser, `QuotaExceededError`, LRU and Safari 7-day eviction, `estimate()`, `persist()`, private browsing |
| [07-cache-api.md](07-cache-api.md) | `caches.open`, `match`, `put`, versioned names, deleting old caches (our Haar XML store) |
| [08-chrome-devtools-indexeddb.md](08-chrome-devtools-indexeddb.md) | Viewing, refreshing, editing and deleting IndexedDB data in DevTools |
| [09-verified-pitfalls.md](09-verified-pitfalls.md) | What the examples proved in Chromium, including two traps |
