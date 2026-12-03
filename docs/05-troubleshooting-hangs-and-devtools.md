# 05 — Why the app can hang, and how a user fixes it in Chrome DevTools

> Topic (5) of the research brief. Sources: Chrome DevTools docs *View and change IndexedDB data*,
> *Cache storage*, and the *Application panel / PWA* page (read from the `GoogleChrome/developer.chrome.com`
> source repo, last updated Dec 2023). MDN *Using IndexedDB* (blocked upgrades, versionchange), *Using
> Web Workers* (errors, terminate, debugging), *Storage quotas* (QuotaExceededError, eviction). OpenCV.js
> 4.13.0 build flags (memory limits). Where current Chrome labels differ from the 2023 docs, both are given.

---

## 1. Failure map

| # | Symptom the user sees | Root cause | Prevent it in code | User fix in Chrome |
|---|---|---|---|---|
| A | "Loading OpenCV…" forever | `opencv.js` 404, or 200 with HTML (fallback redirect), or blocked by CSP; ready-signal never observed (`cv` promise not awaited / `onRuntimeInitialized` set too late); `importScripts` threw `NETWORK_ERROR` inside the worker | Loader that **rejects** on `error` and timeout (doc 01 §3, doc 02 §3); worker reports `ready`/`error` | Network tab: check the opencv.js request status/type; Console for CSP/syntax errors; hard reload (§3.5) |
| B | "Face detector failed to load" / zero faces every time | Haar XML 404 or HTML; corrupted/truncated copy cached in IndexedDB `assets`; `FS_createDataFile` threw because the file already exists; `load()` called with a URL instead of the FS path | Validate `<opencv_storage>`; check `load()` return and `.empty()`; `FS_unlink` before create; version-key the cache | Application → IndexedDB → `blurivacy` → `assets` → delete the entry, reload (§3.2) |
| C | UI frozen while processing (can't click, spinner stops) | OpenCV running on the **main thread** on a large image | Run in a Web Worker; downscale before `detectMultiScale` (doc 01, 02) | Wait, or close the tab; Performance panel shows a long task |
| D | Spinner spins forever after clicking "Blur" (UI still responsive) | **Stuck worker**: Wasm call never returns (huge image, pathological params), worker crashed or **aborted** (OOM) and never replied, message lost because `onerror` not handled | Watchdog timeout → `worker.terminate()` + respawn; handle `onerror`, `messageerror`, `Module.onAbort` (doc 02 §3) | Reload the page; inspect the worker (§3.4) |
| E | Works for a few photos, then every blur fails / tab crashes ("Aw, Snap! Out of memory") | **Leaked `cv.Mat`s** filling the Wasm heap (starts 128 MB, cap **1 GB**); after an Emscripten abort every `cv.*` call throws | `try/finally` + `.delete()` for every Mat/vector/ROI/classifier; reuse the classifier; downscale (doc 02 §2) | Reload the tab (frees the heap); Task Manager to confirm (§3.4) |
| F | App stuck on "Opening library…" after a new deploy | **Blocked DB upgrade**: another tab still has the old version open and doesn't close on `versionchange` → `onblocked`, `open()` never succeeds | `db.onversionchange = () => db.close()` + banner; `onblocked` → visible message (doc 03 §3) | Close other tabs of the site; or Application → IndexedDB → Delete database / Clear site data (§3.2–3.3) |
| G | "Library failed to open" right after rolling back a deploy | `VersionError`: code opens a **lower** version than on disk | Never decrement `DB_VERSION`; handle `VersionError` with a "reset library" option | Delete the database (§3.2) |
| H | "Save failed" / photo silently missing | `QuotaExceededError` (transaction abort); transaction auto-committed early because code `await`ed a non-IDB promise mid-transaction (`TransactionInactiveError`) | Build Blobs before the transaction; await `complete`; catch abort, show "storage full" (doc 03 §4–5) | Application → Storage: check usage; delete photos or Clear site data |
| I | Library empty after refresh | Private/Incognito window (in-memory only); Safari 7-day eviction; user cleared data; different origin (deploy preview vs production) | `navigator.storage.persist()`; explain in UI | Not a bug — use a normal window and the production URL |
| J | Old version keeps running after deploy | HTTP cache / Service Worker serving stale `index.html` or worker | `must-revalidate` for shell + worker; versioned vendor paths (doc 04) | Hard reload; Network → Disable cache; Application → Service workers → Unregister; Clear site data |
| K | Webcam button does nothing / error | No secure context, permission denied, camera in use | Catch `getUserMedia` errors and show `err.name` (`NotAllowedError`, `NotReadableError`) | Site settings → Camera → Allow; close other apps using the camera |

---

## 2. Notes on the four big hang causes

### 2.1 Stuck worker
- JavaScript **cannot interrupt** a running Wasm function. A slow `detectMultiScale` can only be
  stopped with `worker.terminate()` ("The worker thread is killed immediately" — MDN).
- A worker that threw outside your `try` fires `onerror` on the `Worker` object in the page. **If the
  page doesn't listen, nothing tells the UI**, and the pending promise never settles. That is the
  classic infinite spinner.
- Emscripten **abort** (out of memory, assertion) leaves the module dead. Later calls throw. Detect
  it with `Module.onAbort` and respawn the worker.

### 2.2 Blocked database upgrade
MDN: "all other open databases must explicitly acknowledge the request before you can start making
changes to the database (an `onblocked` event is fired until they are closed or reloaded)" and "If you
don't do this then the upgrade won't happen until the user closes the tab." Deleting a database
(also from DevTools) goes through the same `versionchange` mechanism, so it is **also delayed while
another connection stays open**. Hence the rule: always `db.close()` in `onversionchange`.

### 2.3 Memory
Wasm linear memory only grows (`Memory.grow`, 64 KiB pages) and is not garbage-collected. One leaked
12 MP RGBA Mat is 46.5 MiB, and the build's hard cap is 1 GB (`WASM_MEM_MAX=1GB`). Decoded
`ImageBitmap`s and un-revoked `blob:` URLs also hold memory: call `bitmap.close()` and
`URL.revokeObjectURL()`.

### 2.4 Failed classifier loading
The four most common causes: wrong path plus SPA fallback (HTML instead of XML), a cached corrupt
copy, a name mismatch between `FS_createDataFile('/', name, …)` and `load(name)`, and calling `load()`
before the file was written (a race with the fetch). `load()` returns `false` rather than throwing,
so **check it**.

---

## 3. Step-by-step fixes in Chrome DevTools

Open DevTools: **F12** or **Ctrl+Shift+I** (Windows/Linux), **Cmd+Option+I** (macOS), or right-click → *Inspect*.

### 3.1 View the app's data
1. Open the **Application** panel (expand `»` if it is hidden).
2. In the sidebar, expand **Storage → IndexedDB**. The database appears as **`blurivacy` – https://your-site.netlify.app**.
3. Click the database to see its **origin and version number**. This is useful for diagnosing issues F and G.
4. Click an object store (`photos`, `settings`, `history`, `assets`) to see key-value pairs. **Total
   entries** shows the count, and **Key generator value** shows the next auto-increment key (`history`).
   Click a cell in **Value** to expand it. Blob fields show as `Blob {size, type}`.
5. Click an index (e.g. `createdAt`) to view the store sorted by that index.
6. The data **does not update in real time**: click **Refresh** (or **Refresh database** on the database view).
7. Values can't be edited in the panel. To edit, use the Console or a **Snippet** (Sources → Snippets),
   since DevTools runs in the page context.

*Limitation:* "Third-party databases are not visible" (e.g. inside cross-origin iframes).

### 3.2 Delete specific data
- **One entry** (for example a corrupt cascade in `assets`): select the row, press **Delete** or click **Delete Selected**.
- **A whole object store** (for example all `history`): select the store → **Clear object store**.
- **The whole database** (fixes F, G and schema corruption): select `blurivacy` → **Delete database**.
  If it seems not to happen, **close other tabs of the site** first (§2.2), then reload.

### 3.3 Clear everything for the site (the "big reset")
1. Application panel → **Storage** pane. Older Chrome and the 2023 docs call it **Clear storage**.
2. Check the usage breakdown and quota shown at the top. This is useful for issue H.
3. Leave the checkboxes on (IndexedDB, Cache storage, Service workers / Unregister, Local and session
   storage, Cookies). Optionally tick **including third-party cookies**.
4. Click **Clear site data**, then reload the page.
   This deletes the **whole photo library**, so warn users before suggesting it.

Bonus for testers: the same pane has **Simulate custom storage quota**. Set a small quota to
reproduce `QuotaExceededError` (issue H) without filling the disk.

### 3.4 Inspect a stuck or crashed worker
- **Sources** panel: the worker appears as a separate thread with its own scripts (`cv-worker.js`).
  Pause it to see where it is stuck, or set breakpoints there. MDN: browsers let you debug workers
  "in exactly the same way as debugging the main thread".
- `chrome://inspect/#workers` lists running workers with an **inspect** link (Console of the worker).
- The **Console** context dropdown (top-left, "top") lets you switch to the worker's context and read its errors.
- **Chrome Task Manager** (Shift+Esc on Windows/Linux, or ⋮ → More tools → Task manager): the tab's
  and the dedicated worker's **memory** footprint. Memory that keeps growing per photo means leaked Mats (issue E).
- **Memory** panel → heap snapshot: the Wasm heap shows up as a large `ArrayBuffer`/`WebAssembly.Memory`.
- **Performance** panel: record a blur, and long yellow tasks on **Main** mean OpenCV is on the main thread (issue C).

### 3.5 Network and caching problems (A, B, J)
- **Network** panel: reload and filter by `opencv` / `haar`. Check that the **Status** is 200 (not 404),
  that **Type** is `script` / `xml` (not `document`), and look at the Response headers (`content-type`,
  `cache-control`).
- Tick **Disable cache** (it works while DevTools is open) and reload to bypass the HTTP cache.
- **Hard reload**: with DevTools open, right-click the reload button → *Empty cache and hard reload*.
- **Service workers** pane (Application) → **Unregister**, if a SW was ever added. **Cache storage**
  pane → right-click a cache → *Delete*. "The first time you open a cache and add a resource to it,
  DevTools might not detect the change. Reload the page."

---

## 4. Build the fixes into the app (so users rarely need DevTools)

1. **Status panel** with three states each for *OpenCV*, *Face model* and *Library*: loading, ready,
   and error with the message. Never show an indefinite spinner without a timeout.
2. **Watchdog + auto-restart** for the worker (doc 02 §3).
3. **"Close other tabs" banner** on `onblocked`, and a **"New version — reload"** banner on `versionchange`.
4. **Storage meter**: `navigator.storage.estimate()`, plus a "Delete all photos" button.
5. **"Reset app" button**, the in-app version of *Clear site data*:

```js
async function resetApp() {
  cvClient.worker.terminate();
  db?.close();                                            // our own connection must be closed first
  await new Promise((res, rej) => {
    const r = indexedDB.deleteDatabase('blurivacy');
    r.onsuccess = res; r.onerror = () => rej(r.error);
    r.onblocked = () => alert('Close other Blurivacy tabs to finish the reset.');
  });
  if ('caches' in self) for (const k of await caches.keys()) await caches.delete(k);
  location.reload();
}
```

6. **Diagnostics in the console**: log `cv.getBuildInformation()` once, the DB version, the
   `estimate()` result, and per-photo timings plus face count. Store errors in `history`
   (`action:'error'`) so they are visible in the Application panel.

---

## 5. Quick triage script (paste into the DevTools Console)

```js
(async () => {
  const dbs = indexedDB.databases ? await indexedDB.databases() : 'n/a';
  const est = await navigator.storage.estimate();
  console.table({
    secureContext: isSecureContext,
    opencvLoaded: typeof cv !== 'undefined' && !!cv.getBuildInformation,   // main-thread only; worker has its own
    persisted: await navigator.storage.persisted?.(),
    usageMB: (est.usage / 2**20).toFixed(1),
    quotaMB: (est.quota / 2**20).toFixed(0),
  });
  console.log('IndexedDB databases:', dbs);
})();
```
