# Chrome DevTools: View and change IndexedDB data

- **Official page:** https://developer.chrome.com/docs/devtools/storage/indexeddb
- **Read from:** https://github.com/GoogleChrome/developer.chrome.com/blob/51dd7dd5d510ed85d86f5a91cb8fde50b62351c7/site/en/docs/devtools/storage/indexeddb/index.md (archived source, Dec 2023; current Chrome calls the *Clear storage* pane **Storage**)

## What the docs say

**View:** "Click the **Application** tab to open the **Application** panel. Expand the **IndexedDB** menu to see which databases are available." Each entry is a database name plus "the origin that can access the database". Click an object store to see its key-value pairs, and an index to see the store sorted by that index.
- "**Total entries** is the total number of key-value pairs in the object store."
- "**Key generator value** is the next available key. This field is only shown when using key generators."
- "**Known Limitation** Third-party databases are not visible."

**Refresh:** "IndexedDB values in the **Application** panel do not update in real-time. Click **Refresh** when viewing an object store to refresh its data, or view a database and click **Refresh database** to refresh all data."

**Edit:** "IndexedDB keys and values are not editable from the **Application** panel. Since DevTools has access to page context, however, you can run JavaScript code within DevTools that edits IndexedDB data." Snippets "are a way to store and run blocks of JavaScript code within DevTools".

**Delete:**
- A key-value pair: select it, then "Press the Delete key or click **Delete Selected**".
- All pairs in a store: "Click **Clear object store**".
- A database: select it, then "Click **Delete database**".
- Everything: "Open the **Clear storage** pane. Make sure that the **IndexedDB** checkbox is enabled. Click **Clear site data**."

## For Blurivacy

- Check the schema: Application → IndexedDB → `blurivacy` shows the version (should equal `DB_VERSION`) and the stores `photos`, `settings`, `history`. A Blob field shows as `Blob {size, type}`.
- The Haar XML is **not** here: it is under Application → **Cache storage** → `blurivacy-models-opencv-4.13.0`.
- *Delete database* waits for open connections, exactly like an upgrade (note 02). If nothing happens, close other tabs of the site.
