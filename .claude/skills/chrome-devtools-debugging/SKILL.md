---
name: chrome-devtools-debugging
description: "Diagnose and fix Blurivacy problems in Chrome DevTools \u2014 Application panel (IndexedDB, Cache storage, Storage/Clear site data, quota simulation), worker debugging, Network, Performance/Memory. Use when debugging, writing troubleshooting help, or reproducing a hang."
---

# Chrome DevTools debugging

Open DevTools with F12, Ctrl+Shift+I or Cmd+Option+I.

Application panel:
- **IndexedDB → `blurivacy`**: click the DB to see its version (diagnoses blocked upgrades and `VersionError`). Click a store (`photos`, `settings`, `history`) to see entries. Data isn't live: click **Refresh**.
  - **Delete Selected** removes one entry, **Clear object store** empties a store, and **Delete database** removes everything. Close other tabs first, or the delete waits.
- **Cache storage → `blurivacy-models-opencv-4.13.0`**: inspect or delete the cached Haar XML (fixes a corrupt model). Reload if a new cache doesn't appear.
- **Storage** (older name: *Clear storage*): usage vs quota, **Simulate custom storage quota** to reproduce `QuotaExceededError`, and **Clear site data** for a full reset that deletes the library.
- **Service workers**: **Unregister** if a stale one exists. The app shouldn't use one.

Workers:
- In **Sources**, `cv-worker.js` appears as its own thread: pause it to see where it's stuck.
- `chrome://inspect/#workers` lists workers.
- The Console context dropdown switches to the worker's console.

Network:
- Filter by `opencv` / `haar`. The status must be 200 and the type `script` / `xml`, not `document`.
- **Disable cache** bypasses the HTTP cache. Use *Empty cache and hard reload* for stale deploys.

Performance and memory:
- The **Performance** panel shows whether work happens on Main (bad) or in the worker.
- **Memory** heap snapshots and the Chrome **Task Manager** (Shift+Esc) show worker memory growth, which means leaked Mats.

Symptom → fix map: `docs/05-troubleshooting-hangs-and-devtools.md` §1.
