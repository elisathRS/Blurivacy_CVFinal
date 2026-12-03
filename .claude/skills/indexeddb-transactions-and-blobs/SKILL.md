---
name: indexeddb-transactions-and-blobs
description: "Read and write Blurivacy data correctly \u2014 Blob storage, atomic multi-store writes, awaiting complete, no foreign awaits inside transactions, cursor paging, object URLs. Use for any IndexedDB read/write code."
---

# IndexedDB transactions and Blobs

Rules:
1. **Build everything first** (blurred Blob, thumbnail, metadata), **then** open the transaction. Never `await` `fetch`, `convertToBlob`, the worker or `crypto.subtle` inside a transaction: it auto-commits when no requests are pending, and you get `TransactionInactiveError`.
2. Put related writes in **one** `readwrite` transaction: photo + history entry, or delete + history entry, or clear + history entry.
3. Report "Saved" only after `tx.oncomplete`. `tx.onabort` gives `tx.error`, for example `QuotaExceededError`.
4. Name only the stores you need. Use `readonly` unless you write.
5. Store **Blobs** (structured-clone supported), never base64 or data URLs.

```js
const txDone = (tx) => new Promise((res, rej) => {
  tx.oncomplete = () => res();
  tx.onabort = () => rej(tx.error ?? new DOMException('aborted', 'AbortError'));
});
const tx = db.transaction(['photos', 'history'], 'readwrite');
tx.objectStore('photos').add(record);
tx.objectStore('history').add({ at: record.createdAt, action: 'blur', photoId: record.id, faceCount: record.faces.length });
await txDone(tx);
```

Library listing:
- Use a cursor on index `createdAt` with direction `'prev'` (newest first), and page about 30 at a time.
- Return the `thumb` only. Load the full `blob` on open.

Display:
- `URL.createObjectURL(blob)`, and **revoke** it when the image is removed or replaced.

Details: `docs/03-indexeddb-storage.md` §4.
