# Transactions

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB#adding_retrieving_and_removing_data · https://developer.mozilla.org/en-US/docs/Web/API/IDBDatabase/transaction · https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/commit · https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Basic_Terminology
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/indexeddb_api/using_indexeddb/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/idbdatabase/transaction/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/idbtransaction/commit/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/api/indexeddb_api/basic_terminology/index.md

## What the docs say

- Modes: "To read the records of an existing object store, the transaction can either be in `readonly` or `readwrite` mode. To make changes to an existing object store, the transaction must be in `readwrite` mode." Schema changes need `versionchange` mode, opened by `open()` with a higher version.
- "Only specify a `readwrite` transaction mode when necessary. You can concurrently run multiple `readonly` transactions with overlapping scopes, but you can have only one `readwrite` transaction for an object store."
- Lifetime: "Transactions are tied very closely to the event loop. If you make a transaction and return to the event loop without using it then the transaction will become inactive. The only way to keep the transaction active is to make a request on it. … If you start seeing `TRANSACTION_INACTIVE_ERR` error codes then you've messed something up."
- Errors: "the default behavior of an error is to abort the transaction in which it occurred. Unless you handle the error by first calling `stopPropagation()` on the error event then doing something else, the entire transaction is rolled back." "If you don't handle an error event or if you call `abort()` on the transaction, then the transaction is rolled back and an `abort` event is fired on the transaction. Otherwise, after all pending requests have completed, you'll get a `complete` event."
- "Error events are targeted at the request that generated the error, then the event bubbles to the transaction, and then finally to the database object."
- `commit()` "doesn't normally *have* to be called — a transaction will automatically commit when all outstanding requests have been satisfied and no new requests have been made."
- `db.transaction(storeNames, mode, { durability })`: `"strict"` means "the transaction has successfully committed only after verifying that all outstanding changes have been successfully written to a persistent storage medium"; `"relaxed"` "as soon as all outstanding changes have been written to the operating system".

## Verified (examples/ex02)

- One `readwrite` transaction over `['photos', 'history']`: if `photos.add` fails (`ConstraintError`), the `history` row is rolled back too.
- **Calling `event.preventDefault()` on the failed request's `error` event cancels the abort**: the transaction commits the other write, leaving an orphan history row. Only do that when you really mean to recover.

## For Blurivacy

- Encode the JPEG and thumbnail **before** opening the transaction. `await`ing anything that isn't an IDB request inside it lets it auto-commit.
- Resolve "saved" on `tx.oncomplete`, not on a request's `onsuccess`. Reject on `tx.onabort` with `tx.error` (`QuotaExceededError`, `ConstraintError`).
