# Network mocking and emulation

- **Official pages:** https://playwright.dev/docs/network · https://playwright.dev/docs/mock · https://playwright.dev/docs/emulation · https://playwright.dev/docs/api/class-browsercontext#browser-context-storage-state
- **Read from:** https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/network.md · https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/emulation.md · https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/api/class-browsercontext.md · https://github.com/microsoft/playwright/blob/f589e8ce877012a91173a1278661657c973625ef/docs/src/test-use-options-js.md

## What the docs say

- "You don't have to configure anything to mock network requests. Just define a custom Route that mocks network for a browser context." Examples: `route.abort()`, `route.fulfill({ status, body })`; `page.route` limits it to one page.
- Emulation covers devices, viewport, locale and timezone, **permissions** (`context.grantPermissions([...])`), color scheme and media, and offline.
- `launchOptions`/`contextOptions`: "Any options accepted by `BrowserType.launch`, `Browser.newContext` … can be put into `launchOptions`, `contextOptions` … in the `use` section."
- `storageState()` "contains current cookies, local storage snapshot, IndexedDB snapshot, origin private file system snapshot" (with the `indexedDB` option).

## Verified in the examples

- `page.route` reproduces a 404, an SPA-fallback HTML 200, a hang and a refused connection for the Haar XML (ex02).
- Chromium flags `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream` give a fake camera (frontend-engineer ex02).
- `emulateMedia({ colorScheme, contrast, reducedMotion })`; `prefers-reduced-transparency` needs the DevTools protocol (`Emulation.setEmulatedMedia`), as in Sable's ex01.

## For Blurivacy

| Failure to reproduce | How |
|---|---|
| Model 404 / HTML / hang / offline | `page.route('**/haarcascade_*.xml', …)` |
| opencv.js never loads | `page.route('**/opencv.js', () => {})` → expect the OpenCV status error within the timeout |
| Camera denied | Serve `Permissions-Policy: camera=()`, or don't grant the permission |
| Storage full | DevTools "Simulate custom storage quota", or stub `IDBObjectStore.prototype.add` to throw `QuotaExceededError` |
