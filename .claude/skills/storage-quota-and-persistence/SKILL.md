---
name: storage-quota-and-persistence
description: "Handle browser storage limits and data lifetime \u2014 navigator.storage.estimate/persist, QuotaExceededError, eviction (LRU, Safari 7-day), private windows, separate origins. Use for the storage meter, \"storage full\" handling, or \"my library disappeared\" reports."
---

# Storage quota and persistence

Per-origin quota (IndexedDB, Cache API and OPFS together, from MDN):
- Chromium: up to 60 % of total disk.
- Firefox: the smaller of 10 % of disk or 10 GiB (50 % of disk if persistent).
- Safari 17+: about 60 % of disk for browsers, about 15 % for embedded WebViews.

Quota is computed from the **total** disk size, so a nearly full disk fails earlier.

Over quota:
- Writes fail with `QuotaExceededError`. In IndexedDB it arrives as a **transaction abort** (`tx.error.name`).
- Catch it, and tell the user "Storage full: delete some photos".

Eviction:
- Default storage is best-effort. Under storage pressure, browsers evict whole origins in LRU order: all data at once.
- **Safari** deletes script-created data after 7 days of browser use without interaction (with tracking prevention on).
- **Private windows** keep data in memory only, so it is gone when the window closes.
- **Netlify deploy previews are different origins**, each with its own empty library.

```js
const { usage, quota } = await navigator.storage.estimate();     // an estimate, padded
const persisted = await navigator.storage.persisted?.();
// Ask once, after the first successful save (user engagement helps Chromium auto-grant it):
if (navigator.storage?.persist && !persisted) await navigator.storage.persist();
```

UX:
- Show a storage meter (`usage/quota`, photo count) in Settings, with "Delete all photos".
- Explain in Help that private windows and Safari's 7-day rule can clear the library.
- Size guide: about 3 MB per 12 MP JPEG at q = 0.9. Consider capping the stored output at 2560 px.
