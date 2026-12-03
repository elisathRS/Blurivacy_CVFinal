# Permissions-Policy, Referrer-Policy, X-Content-Type-Options

- **Official pages:** https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy · https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy/camera · https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy · https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Content-Type-Options · https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
- **Read from:** https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/http/reference/headers/permissions-policy/camera/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/http/reference/headers/referrer-policy/index.md · https://github.com/mdn/content/blob/2d857648b2a6a457446df4e018abfd5f8034dcca/files/en-us/web/http/reference/headers/x-content-type-options/index.md · https://github.com/OWASP/CheatSheetSeries/blob/a35ce33e406f6e7fe9053ea95c9de56b2a7fbdbe/cheatsheets/HTTP_Headers_Cheat_Sheet.md

## What the docs say

- MDN camera directive: "The default allowlist for `camera` is `self`."
- OWASP: Permissions-Policy "allows you to control which origins can use which browser features". Recommendation: "Set it and disable all the features that your site does not need or allow them only to the authorized domains", e.g. `Permissions-Policy: geolocation=(), camera=(), microphone=()`.
- MDN Referrer-Policy `no-referrer`: "The Referer header will be omitted: sent requests do not include any referrer information." OWASP: "Modern browsers default to `strict-origin-when-cross-origin`", and recommends `Referrer-Policy: strict-origin-when-cross-origin`.
- MDN `nosniff`: "Blocks a request if the request destination is of type `style` and the MIME type is not `text/css`, or of type `script` and the MIME type is not a JavaScript MIME type." OWASP recommends `X-Content-Type-Options: nosniff`.

## For Blurivacy

| Header | Value | Why |
|---|---|---|
| `Permissions-Policy` | `camera=(self), microphone=(), geolocation=()` | We need the camera on our own origin only. **Not** OWASP's `camera=()`: that breaks Take Photo (frontend-engineer ex02 proves `camera=()` → `NotAllowedError`) |
| `Referrer-Policy` | `no-referrer` | The app makes no cross-origin requests; send nothing anyway |
| `X-Content-Type-Options` | `nosniff` | With it, a mis-typed opencv.js (e.g. `text/plain`) is refused, so the deploy engineer must keep `.js` as `text/javascript` |
