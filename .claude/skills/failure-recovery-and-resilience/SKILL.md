---
name: failure-recovery-and-resilience
description: "Make the app never hang silently \u2014 timeouts, worker respawn, blocked IndexedDB upgrades, quota errors, visible status per subsystem, and an in-app Reset. Use when handling errors, loading states, or any \"stuck\" behaviour."
---

# Failure recovery and resilience

Every async subsystem has 3 visible states: loading, ready, and error (with a message and an action). The subsystems are OpenCV, Face model, Library and Camera.

| Failure | Detect | Recover |
|---|---|---|
| opencv.js 404, CSP block or never ready | loader rejects or times out | Error state + Retry button. Retry respawns the worker. |
| Classifier load fails | `load()` false, `empty()`, or XML check fails | Delete the Cache API entry, re-fetch once, then show an error |
| Worker stuck or crashed | job timeout, `error`, `messageerror`, `fatal` | `terminate()` + respawn. Fail the pending jobs with a clear message. |
| Wasm out of memory | `Module.onAbort` | Respawn the worker. Suggest a smaller image. Check for leaks (QA). |
| DB upgrade blocked | `onblocked` | Banner: "Close other Blurivacy tabs", + Retry |
| Newer tab upgrades DB | `onversionchange` | `db.close()` + banner: "New version, please reload" |
| `VersionError` | open error | Offer "Reset library" |
| Storage full | tx abort with `QuotaExceededError` | "Storage full: delete photos". Show the storage meter. |

Reset app (the in-app version of DevTools *Clear site data*):
1. Terminate the worker and close the DB.
2. `indexedDB.deleteDatabase('blurivacy')`. Handle `onblocked`.
3. Delete the `blurivacy-*` caches.
4. Reload.

Never show a spinner without a timeout. Store errors in `history` (`action: 'error'`).

Details: `docs/05-troubleshooting-hangs-and-devtools.md`.
