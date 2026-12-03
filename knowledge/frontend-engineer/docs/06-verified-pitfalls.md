# Verified pitfalls (Chromium, via the examples)

| # | Pitfall | Proof | Rule |
|---|---|---|---|
| 1 | `imageOrientation: 'none'` is not reliable | ex01: still returned the EXIF-rotated 32×64 | Use the default `from-image`; never depend on `none` for raw pixels |
| 2 | Using a bitmap after transferring it | ex01: page-side bitmap is 0×0 | Transfer last; don't touch it afterwards |
| 3 | Forgetting `track.stop()` | ex02: only `stop()` sets `readyState` to `ended` | Stop every track on capture, cancel, errors and `pagehide` |
| 4 | Permissions-Policy without `self` | ex02: `camera=()` → `NotAllowedError` | Header must be `camera=(self)` |
| 5 | Leaking object URLs | ex03: URLs stay fetchable until revoked | Revoke on tile removal and grid clear |
| 6 | `innerHTML` with data | ex03: a hostile name would inject an `<img>` | `textContent` / attributes only |
