# Verified pitfalls (proved by the examples in Chromium)

| # | Pitfall | Proof | Rule |
|---|---|---|---|
| 1 | Fall-through migration runs steps above the target version | ex01, first draft: opening v1 also ran the v2 `createIndex`; the next real v2 upgrade then threw "An index with the specified name already exists" and aborted | Run steps `oldVersion+1 … newVersion` only |
| 2 | Old connection without `onversionchange` blocks the upgrade | ex01: `blocked` fires; `open(v2)` waits until the old connection closes | Always `db.onversionchange = () => db.close()` |
| 3 | Opening a lower version | ex01: `VersionError` | Never decrement `DB_VERSION` |
| 4 | Fractional versions | ex01: `open(name, 3.4)` on a v3 database → no `upgradeneeded` | Integers only |
| 5 | `preventDefault()` on an IDB `error` event | ex02: the abort is cancelled and the other store's write commits (orphan history row) | Let errors abort; resolve on `complete`, reject on `abort` |
| 6 | "First 300 bytes contain `<opencv_storage>`" | ex03 + opencvjs ex01: the tag is at byte 2131 | Scan 4 KiB, reject HTML |
| 7 | Caching an unvalidated response | ex03: an HTML 200 would be cached as the model | Validate, then `cache.put` |
