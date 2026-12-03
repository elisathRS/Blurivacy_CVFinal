# Storage quotas, eviction, estimate() and persist()

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria · https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/estimate · https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/storage_api/storage_quotas_and_eviction_criteria/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/storagemanager/estimate/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/storagemanager/persist/index.md

## What the docs say

- "Data for an origin can be stored in two ways in a browser, *persistent* and *best-effort*." Best-effort (the default) "persists as long as the origin is below its quota, the device has enough storage space, and the user doesn't choose to delete the data via their browser's settings." Persistent data "is only evicted, or deleted, if the user chooses to".
- `navigator.storage.persist()` "requests permission to use persistent storage, and returns a Promise that resolves to `true` if permission is granted". "Safari and most Chromium-based browsers … automatically approve or deny the request based on the user's history of interaction with the site and do not show any prompts"; Firefox shows a popup.
- Quotas: Chromium — "an origin can store up to 60% of the total disk size in both persistent and best-effort modes". Firefox best-effort — the smaller of "10% of the total disk size" or 10 GiB (group limit); persistent up to 50 %, max 8 TiB. Safari browser apps — "around 60% of total disk".
- "Attempting to store more than an origin's quota using IndexedDB, Cache, or OPFS, for example, fails with a `QuotaExceededError` exception."
- Check usage with `navigator.storage.estimate()`.
- Storage pressure: "Browsers use a Least Recently Used (LRU) policy … The data from the least recently used origin is deleted." This "only applies to origins that are not persistent".
- Safari: "If an origin has no user interaction, such as click or tap, in the last seven days of browser use, its data created from script will be deleted."
- "In private browsing mode (also called *Incognito* in Chrome, and *InPrivate* in Edge), browsers may apply different quotas, and stored data is usually deleted when the private browsing mode ends."

## For Blurivacy

- Storage meter: `const { usage, quota } = await navigator.storage.estimate()`. Show usage and offer "Delete all photos".
- Ask `persist()` after the user saves their first photo (a meaningful moment), not on load.
- `QuotaExceededError` arrives as the transaction's `abort` (`tx.error.name`). Show "Storage is full" with a path to delete photos; never lose the current result silently.
- Explain in help: private windows and deploy previews (separate origins) don't share the library.
