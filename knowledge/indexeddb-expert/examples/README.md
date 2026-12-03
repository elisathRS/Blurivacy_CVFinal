# IndexedDB expert — worked examples

| Example | Shows | Proven by its check |
|---|---|---|
| `ex01-open-upgrade-blocked/` | `open()`, per-version migration steps, two connections ("tabs"), `blocked`, `versionchange → close()`, `VersionError`, fractional versions | Upgrade waits until the old connection closes; the polite connection doesn't block; v2 index added with data intact; lower version → `VersionError`; 3.4 → no upgrade |
| `ex02-atomic-blob-save/` | `photo-db.js`: photo Blob + history row in one `readwrite` transaction, resolve on `complete`; reload persistence; the `preventDefault()` trap | Duplicate id → `ConstraintError` → nothing written; with `preventDefault()` the history row commits anyway; after reload the Blob has the same type/size and decodes |
| `ex03-cache-api-model-cache/` | `model-cache.js`: Cache API, cache-first, 4 KiB validation, corrupt-entry recovery, old-version cleanup | network → cache (1 fetch for 2 loads); corrupt entry refetched; HTML rejected and not cached; only the 4.13.0 cache left |

Run them:

```bash
node knowledge/_shared/tools/run-all.mjs indexeddb-expert
```

`photo-db.js` and `model-cache.js` are reference patterns for `public/js/db.js` and `public/js/model-cache.js`.
